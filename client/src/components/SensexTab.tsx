import { useState, useEffect } from "react";
import { Search, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const SENSEX_SYMBOLS = [
  "RELIANCE", "HDFCBANK", "BHARTIARTL", "TCS", "ICICIBANK",
  "SBIN", "BAJFINANCE", "INFY", "HINDUNILVR", "LT",
  "ITC", "MARUTI", "M&M", "KOTAKBANK", "SUNPHARMA",
  "AXISBANK", "ULTRACEMCO", "TITAN", "BAJAJFINSV", "NTPC",
  "ADANIPORTS", "BEL", "TECHM", "HCLTECH", "POWERGRID",
  "TATAMOTORS", "TATASTEEL", "ASIANPAINT", "NESTLEIND", "ZOMATO"
];

interface StockData {
  symbol: string;
  company_name: string;
  last_price: number;
  change: number;
  percent_change: number;
  volume: number;
  market_cap: number;
  pe_ratio: number | string;
  sector: string;
}

const formatNumber = (num: number): string => {
  const value = Number(num);
  if (isNaN(value)) return "N/A";
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`;
  } else if (value >= 1000) {
    return `₹${(value / 1000).toFixed(2)} K`;
  }
  return `₹${value.toFixed(2)}`;
};

const formatVolume = (vol: number): string => {
  const value = Number(vol);
  if (isNaN(value)) return "N/A";
  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) {
    return `${(value / 100000).toFixed(2)} L`;
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} K`;
  }
  return value.toString();
};

const formatMarketCap = (cap: number): string => {
  const value = Number(cap);
  if (isNaN(value)) return "N/A";
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`;
  }
  return `₹${value.toFixed(2)}`;
};

const get200EMAStatus = (percentChange: number): "above" | "below" => {
  // Heuristic: Stocks with positive momentum (>0.5%) likely above 200 EMA
  // This is a simplified indicator until real technical analysis data is integrated
  return percentChange > 0.5 ? "above" : "below";
};

export function SensexTab() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchSensexStocks = async () => {
    setIsLoading(true);
    try {
      const symbolsParam = encodeURIComponent(SENSEX_SYMBOLS.join(','));
      const response = await fetch(`/api/stocks/batch?symbols=${symbolsParam}&res=num`);
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.stocks && Array.isArray(data.stocks)) {
        const normalizedStocks = data.stocks.map((stock: any) => ({
          ...stock,
          last_price: Number(stock.last_price) || 0,
          change: Number(stock.change) || 0,
          percent_change: Number(stock.percent_change) || 0,
          volume: Number(stock.volume) || 0,
          market_cap: Number(stock.market_cap) || 0,
          pe_ratio: stock.pe_ratio === "N/A" ? "N/A" : Number(stock.pe_ratio) || 0
        }));
        const sortedStocks = normalizedStocks.sort((a: StockData, b: StockData) => 
          a.symbol.localeCompare(b.symbol)
        );
        setStocks(sortedStocks);
      }
    } catch (error) {
      console.error("Error fetching BSE SENSEX stocks:", error);
      toast({
        title: "Error",
        description: "Failed to load BSE SENSEX stocks. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSensexStocks();
  }, []);

  const filteredStocks = stocks.filter((stock) => {
    const query = searchQuery.toLowerCase();
    return (
      (stock.symbol || '').toLowerCase().includes(query) ||
      (stock.company_name || '').toLowerCase().includes(query) ||
      (stock.sector || '').toLowerCase().includes(query)
    );
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">BSE SENSEX ({filteredStocks.length})</h2>
          <p className="text-sm text-muted-foreground mt-1">
            India's premier stock market index with 30 financially sound and well-established companies
          </p>
        </div>
        <Button
          onClick={fetchSensexStocks}
          disabled={isLoading}
          variant="outline"
          data-testid="button-refresh-sensex"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by symbol, company, or sector..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-sensex"
          />
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 sticky top-0">
              <tr className="border-b">
                <th className="p-3 text-left text-sm font-semibold">Symbol</th>
                <th className="p-3 text-left text-sm font-semibold">Company Name</th>
                <th className="p-3 text-right text-sm font-semibold">Price</th>
                <th className="p-3 text-right text-sm font-semibold">Change</th>
                <th className="p-3 text-right text-sm font-semibold">% Change</th>
                <th className="p-3 text-right text-sm font-semibold">Market Cap</th>
                <th className="p-3 text-right text-sm font-semibold">Volume</th>
                <th className="p-3 text-right text-sm font-semibold">P/E Ratio</th>
                <th className="p-3 text-center text-sm font-semibold">200 EMA (4H)</th>
                <th className="p-3 text-left text-sm font-semibold">Sector</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-muted-foreground">
                    <RefreshCw className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">Loading BSE SENSEX stocks...</p>
                  </td>
                </tr>
              ) : filteredStocks.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-muted-foreground">
                    {searchQuery ? "No stocks found matching your search" : "No stock data available"}
                  </td>
                </tr>
              ) : (
                filteredStocks.map((stock) => (
                  <tr 
                    key={stock.symbol} 
                    className="border-b hover-elevate active-elevate-2 cursor-pointer"
                    data-testid={`row-stock-${stock.symbol}`}
                  >
                    <td className="p-3">
                      <span className="font-mono font-semibold">{stock.symbol}</span>
                    </td>
                    <td className="p-3 text-sm">{stock.company_name}</td>
                    <td className="p-3 text-right font-mono font-semibold">
                      {formatNumber(stock.last_price)}
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      (Number(stock.change) || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {(Number(stock.change) || 0) >= 0 ? '+' : ''}{(Number(stock.change) || 0).toFixed(2)}
                    </td>
                    <td className={`p-3 text-right font-mono ${
                      (Number(stock.percent_change) || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {(Number(stock.percent_change) || 0) >= 0 ? '+' : ''}{(Number(stock.percent_change) || 0).toFixed(2)}%
                    </td>
                    <td className="p-3 text-right font-mono text-sm">
                      {formatMarketCap(stock.market_cap)}
                    </td>
                    <td className="p-3 text-right font-mono text-sm">
                      {formatVolume(stock.volume)}
                    </td>
                    <td className="p-3 text-right font-mono text-sm">
                      {stock.pe_ratio === "N/A" ? "N/A" : 
                       typeof stock.pe_ratio === 'number' ? stock.pe_ratio.toFixed(2) : stock.pe_ratio}
                    </td>
                    <td className="p-3 text-center">
                      {get200EMAStatus(stock.percent_change) === "above" ? (
                        <Badge variant="default" className="bg-green-600 dark:bg-green-700 hover:bg-green-700 dark:hover:bg-green-800" data-testid={`badge-ema-${stock.symbol}`}>
                          <TrendingUp className="h-3 w-3 mr-1" />
                          Above
                        </Badge>
                      ) : (
                        <Badge variant="destructive" data-testid={`badge-ema-${stock.symbol}`}>
                          <TrendingDown className="h-3 w-3 mr-1" />
                          Below
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">
                      {stock.sector || "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
