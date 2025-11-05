import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const STOCK_API_BASE = "https://nse-api-khaki.vercel.app";
const API_TIMEOUT = 10000;

async function fetchWithTimeout(url: string, timeout = API_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Stock Market API Routes
  
  //Simple test route
  app.get("/api/test", (req, res) => {
    res.json({ message: "Routes are working!" });
  });
  
  // Search for stocks by company name
  app.get("/api/stocks/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }

      const response = await fetchWithTimeout(`${STOCK_API_BASE}/search?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        return res.status(response.status).json({ 
          error: "Upstream API error", 
          status: response.status 
        });
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Stock search error:", error);
      if (error instanceof Error && error.name === 'AbortError') {
        return res.status(504).json({ error: "Request timeout" });
      }
      res.status(500).json({ error: "Failed to search stocks" });
    }
  });

  // Debug endpoint to test URL construction (must be before :symbol route)
  app.get("/api/stocks/batch-debug", (req, res) => {
    const symbols = req.query.symbols as string;
    const responseFormat = req.query.res || "num";
    const url = `${STOCK_API_BASE}/stock/list?symbols=${encodeURIComponent(symbols)}&res=${responseFormat}`;
    res.json({ url, symbols, base: STOCK_API_BASE });
  });

  // Get multiple stocks at once (must be before :symbol route)
  app.get("/api/stocks/batch", async (req, res) => {
    try {
      const symbols = req.query.symbols as string;
      if (!symbols) {
        return res.status(400).json({ error: "Query parameter 'symbols' is required" });
      }

      const responseFormat = req.query.res || "num";
      
      // Split symbols into chunks of 10 to avoid timeout
      const symbolArray = symbols.split(',').map(s => s.trim()).filter(s => s);
      const CHUNK_SIZE = 10;
      const chunks: string[][] = [];
      
      for (let i = 0; i < symbolArray.length; i += CHUNK_SIZE) {
        chunks.push(symbolArray.slice(i, i + CHUNK_SIZE));
      }
      
      console.log(`Fetching ${symbolArray.length} stocks in ${chunks.length} batches of ${CHUNK_SIZE}`);
      
      // Fetch all chunks in parallel
      const chunkPromises = chunks.map(async (chunk) => {
        const chunkSymbols = chunk.join(',');
        const url = `${STOCK_API_BASE}/stock/list?symbols=${encodeURIComponent(chunkSymbols)}&res=${responseFormat}`;
        
        try {
          const response = await fetchWithTimeout(url);
          if (!response.ok) {
            console.error(`Chunk fetch failed for ${chunk.join(',')}: ${response.status}`);
            return null;
          }
          return await response.json();
        } catch (error) {
          console.error(`Chunk fetch error for ${chunk.join(',')}:`, error);
          return null;
        }
      });
      
      const results = await Promise.all(chunkPromises);
      
      // Combine all successful results
      const allStocks: any[] = [];
      results.forEach(result => {
        if (result && result.stocks && Array.isArray(result.stocks)) {
          allStocks.push(...result.stocks);
        }
      });
      
      // Return combined response
      res.json({
        count: allStocks.length,
        response_format: responseFormat === "num" ? "numeric_only" : "full",
        status: "success",
        stocks: allStocks,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
      });
      
    } catch (error) {
      console.error("Batch stock fetch error:", error);
      if (error instanceof Error && error.name === 'AbortError') {
        return res.status(504).json({ error: "Request timeout" });
      }
      res.status(500).json({ error: "Failed to fetch stocks data" });
    }
  });

  // Get single stock details (must be AFTER batch routes to avoid conflicts)
  app.get("/api/stocks/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const responseFormat = req.query.res || "num";
      
      const response = await fetchWithTimeout(`${STOCK_API_BASE}/stock?symbol=${symbol}&res=${responseFormat}`);
      
      if (!response.ok) {
        return res.status(response.status).json({ 
          error: "Upstream API error", 
          status: response.status 
        });
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Stock fetch error:", error);
      if (error instanceof Error && error.name === 'AbortError') {
        return res.status(504).json({ error: "Request timeout" });
      }
      res.status(500).json({ error: "Failed to fetch stock data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
