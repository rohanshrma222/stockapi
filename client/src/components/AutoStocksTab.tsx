import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AUTO_SECTOR_SYMBOLS = [
  "AETHER",
  "AMARAJABAT",
  "APOLLOTYRE",
  "ASHOKLEY",
  "BALKRISIND",
  "BAJAJ-AUTO",
  "BHARATFORG",
  "BOSCHLTD",
  "CEATLTD",
  "CIEINDIA",
  "CUMMINSIND",
  "EICHERMOT",
  "ENDURANCE",
  "ESCORTS",
  "EXIDEIND",
  "FORCEMOT",
  "GREAVESCOT",
  "HEROMOTOCO",
  "JBMA",
  "JAMNAUTO",
  "JKTYRE",
  "M&M",
  "MARUTI",
  "MOTHERSON",
  "MRF",
  "UNOMINDA",
  "SCHAEFFLER",
  "SKFINDIA",
  "SONACOMS",
  "SUNDRMFAST",
  "TATAMOTORS",
  "TVSMOTOR",
  "VSTIND",
  "WHEELS",
].sort();

interface StockData {
  symbol: string;
  company_name: string;
  last_price: number;
  change: number;
  percent_change: number;
  market_cap: number;
  volume: number;
  pe_ratio: number | string;
  sector: string;
}

export function AutoStocksTab() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [filteredStocks, setFilteredStocks] = useState<StockData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchAutoStocks = async () => {
    setIsLoading(true);
    try {
      const symbolsParam = encodeURIComponent(AUTO_SECTOR_SYMBOLS.join(','));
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
        setFilteredStocks(sortedStocks);
        
        toast({
          title: "Success",
          description: `Loaded ${data.stocks.length} automobile sector stocks`,
        });
      }
    } catch (error) {
      console.error("Failed to fetch auto stocks:", error);
      toast({
        title: "Error",
        description: "Failed to load automobile sector data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAutoStocks();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredStocks(stocks);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = stocks.filter(
        (stock) =>
          (stock.symbol && stock.symbol.toLowerCase().includes(query)) ||
          (stock.company_name && stock.company_name.toLowerCase().includes(query)) ||
          (stock.sector && stock.sector.toLowerCase().includes(query))
      );
      setFilteredStocks(filtered);
    }
  }, [searchQuery, stocks]);

  const formatNumber = (value: number | undefined | null): string => {
    if (value === undefined || value === null) return "N/A";
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(2)}K`;
    return `₹${value.toFixed(2)}`;
  };

  const formatMarketCap = (value: number | undefined | null): string => {
    if (value === undefined || value === null) return "N/A";
    if (value >= 1000000000000) return `₹${(value / 1000000000000).toFixed(2)}T`;
    if (value >= 10000000000) return `₹${(value / 10000000000).toFixed(2)}KCr`;
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
    return `₹${(value / 100000).toFixed(2)}L`;
  };

  const formatVolume = (value: number | undefined | null): string => {
    if (value === undefined || value === null) return "N/A";
    if (value >= 10000000) return `${(value / 10000000).toFixed(2)}Cr`;
    if (value >= 100000) return `${(value / 100000).toFixed(2)}L`;
    if (value >= 1000) return `${(value / 1000).toFixed(2)}K`;
    return value.toString();
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex-1">
          <h2 className="text-2xl font-bold">Automobile & Auto-ancillary ({filteredStocks.length})</h2>
          <p className="text-sm text-muted-foreground">OEMs and component manufacturers in the automotive sector</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by symbol, company, or sector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-autostocks"
            />
          </div>
          <Button 
            onClick={fetchAutoStocks} 
            disabled={isLoading}
            variant="outline"
            data-testid="button-refresh-autostocks"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold">Symbol</th>
                <th className="p-3 text-left text-sm font-semibold">Company Name</th>
                <th className="p-3 text-right text-sm font-semibold">Price</th>
                <th className="p-3 text-right text-sm font-semibold">Change</th>
                <th className="p-3 text-right text-sm font-semibold">% Change</th>
                <th className="p-3 text-right text-sm font-semibold">Market Cap</th>
                <th className="p-3 text-right text-sm font-semibold">Volume</th>
                <th className="p-3 text-right text-sm font-semibold">P/E Ratio</th>
                <th className="p-3 text-left text-sm font-semibold">Sector</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
                    <RefreshCw className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">Loading automobile sector stocks...</p>
                  </td>
                </tr>
              ) : filteredStocks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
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
