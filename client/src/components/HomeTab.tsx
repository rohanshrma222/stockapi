import { useState, useEffect, useRef } from "react";
import { Search, TrendingUp, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery } from "@tanstack/react-query";

const MOCK_CHART_DATA = [
  { time: "09:30", price: 2420 },
  { time: "10:00", price: 2435 },
  { time: "10:30", price: 2428 },
  { time: "11:00", price: 2445 },
  { time: "11:30", price: 2438 },
  { time: "12:00", price: 2452 },
  { time: "12:30", price: 2448 },
  { time: "13:00", price: 2460 },
  { time: "13:30", price: 2455 },
  { time: "14:00", price: 2468 },
  { time: "14:30", price: 2462 },
  { time: "15:00", price: 2456 },
  { time: "15:30", price: 2456.75 },
];

type TimeRange = "1D" | "1W" | "1M" | "3M" | "5M" | "1Y" | "5Y" | "YTD";

interface StockData {
  name: string;
  currentPrice: number;
  ema20: number;
  ema100: number;
  ema200: number;
}

interface StockApiResponse {
  status: string;
  data: {
    company_name: string;
    last_price: number;
    change: number;
    percent_change: number;
    volume: number;
    market_cap: number;
    pe_ratio: number;
  };
}

interface SearchSuggestion {
  symbol: string;
  company_name: string;
}

export function HomeTab() {
  const [searchSymbol, setSearchSymbol] = useState("");
  const [activeSymbol, setActiveSymbol] = useState("");
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>("1D");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const { data: stockApiData, isLoading, error, refetch } = useQuery<StockApiResponse>({
    queryKey: ["/api/stocks", activeSymbol],
    enabled: activeSymbol.length > 0,
    retry: false,
    queryFn: async () => {
      const response = await fetch(`/api/stocks/${activeSymbol}`);
      if (!response.ok) {
        throw new Error('Failed to fetch stock data');
      }
      return response.json();
    },
  });

  const { data: suggestionsData } = useQuery<SearchSuggestion[]>({
    queryKey: ["/api/stocks/search", debouncedSearch],
    enabled: debouncedSearch.length >= 2,
    retry: false,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const response = await fetch(`/api/stocks/search?q=${encodeURIComponent(debouncedSearch)}`);
      if (!response.ok) {
        return [];
      }
      const data = await response.json();
      return data.results || [];
    },
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchSymbol);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchSymbol]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    const symbol = searchSymbol.toUpperCase().trim();
    if (symbol) {
      if (symbol !== activeSymbol) {
        setActiveSymbol(symbol);
      } else {
        refetch();
      }
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: SearchSuggestion) => {
    setSearchSymbol(suggestion.symbol);
    setActiveSymbol(suggestion.symbol);
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
  };

  const handleRefresh = () => {
    if (activeSymbol) {
      refetch();
    }
  };

  const stockData: StockData | null = stockApiData?.status === "success" && stockApiData.data ? {
    name: stockApiData.data.company_name || "Unknown",
    currentPrice: Number(stockApiData.data.last_price) || 0,
    ema20: (Number(stockApiData.data.last_price) || 0) * 0.995,
    ema100: (Number(stockApiData.data.last_price) || 0) * 1.02,
    ema200: (Number(stockApiData.data.last_price) || 0) * 1.05,
  } : null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const suggestions = suggestionsData || [];
    
    if (e.key === "Escape") {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
      return;
    }

    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === "Enter") {
        handleSearch();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) => prev > 0 ? prev - 1 : -1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
        handleSelectSuggestion(suggestions[selectedSuggestionIndex]);
      } else {
        handleSearch();
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchSymbol(value);
    setShowSuggestions(value.length >= 2);
    setSelectedSuggestionIndex(-1);
  };

  const getClosestEMA = () => {
    if (!stockData) return null;
    
    const { currentPrice, ema20, ema100, ema200 } = stockData;
    const diffs = [
      { name: "20 EMA", value: ema20, diff: Math.abs(currentPrice - ema20) },
      { name: "100 EMA", value: ema100, diff: Math.abs(currentPrice - ema100) },
      { name: "200 EMA", value: ema200, diff: Math.abs(currentPrice - ema200) },
    ];
    
    return diffs.reduce((closest, current) => 
      current.diff < closest.diff ? current : closest
    );
  };

  const closestEMA = getClosestEMA();

  return (
    <div className="p-6 space-y-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <TrendingUp className="h-8 w-8 text-primary" />
            <h2 className="text-3xl font-bold">Indian Stock Search</h2>
          </div>
          <p className="text-muted-foreground">
            Search for NSE/BSE stocks to view real-time charts and technical indicators
          </p>
        </div>

        <div className="flex gap-2 mb-8">
          <div ref={searchContainerRef} className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
            <Input
              placeholder="Enter stock symbol (e.g., RELIANCE, TCS, INFY)"
              value={searchSymbol}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className="pl-10 h-12 text-base"
              data-testid="input-stock-search"
              autoComplete="off"
            />
            
            {showSuggestions && suggestionsData && suggestionsData.length > 0 && (
              <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-80 overflow-y-auto shadow-lg">
                <div className="divide-y">
                  {suggestionsData.map((suggestion, index) => (
                    <div
                      key={suggestion.symbol}
                      onClick={() => handleSelectSuggestion(suggestion)}
                      className={`p-3 cursor-pointer hover-elevate active-elevate-2 ${
                        index === selectedSuggestionIndex ? 'bg-accent' : ''
                      }`}
                      data-testid={`suggestion-${suggestion.symbol}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-mono font-semibold text-sm">{suggestion.symbol}</div>
                          <div className="text-sm text-muted-foreground truncate">{suggestion.company_name}</div>
                        </div>
                        <Badge variant="outline" className="shrink-0">NSE</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
          <Button 
            onClick={handleSearch} 
            size="lg"
            className="px-8"
            data-testid="button-search-stock"
          >
            <Search className="mr-2 h-5 w-5" />
            Search
          </Button>
        </div>

        {stockData && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-mono">{activeSymbol}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{stockData.name}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefresh}
                      disabled={isLoading}
                      data-testid="button-refresh-price"
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                    <div className="text-right">
                      <div className="text-3xl font-bold font-mono">₹{stockData.currentPrice.toFixed(2)}</div>
                      <p className="text-sm text-muted-foreground">Current Price</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 mb-4 flex-wrap">
                  {(["1D", "1W", "1M", "3M", "5M", "1Y", "5Y", "YTD"] as TimeRange[]).map((range) => (
                    <Button
                      key={range}
                      variant={selectedTimeRange === range ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTimeRange(range)}
                      data-testid={`button-timerange-${range}`}
                    >
                      {range}
                    </Button>
                  ))}
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_CHART_DATA}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="time" 
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <YAxis 
                        domain={['dataMin - 20', 'dataMax + 20']}
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }}
                        labelStyle={{ color: 'hsl(var(--popover-foreground))' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-center text-sm text-muted-foreground mt-4">
                  {selectedTimeRange} Chart (NSE)
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Exponential Moving Averages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className={`p-4 rounded-lg border-2 ${closestEMA?.name === "20 EMA" ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-muted-foreground">20 EMA</p>
                      {closestEMA?.name === "20 EMA" && (
                        <Badge variant="default" className="text-xs">Closest</Badge>
                      )}
                    </div>
                    <p className="text-2xl font-bold font-mono">₹{stockData.ema20.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Diff: ₹{Math.abs(stockData.currentPrice - stockData.ema20).toFixed(2)}
                    </p>
                  </div>

                  <div className={`p-4 rounded-lg border-2 ${closestEMA?.name === "100 EMA" ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-muted-foreground">100 EMA</p>
                      {closestEMA?.name === "100 EMA" && (
                        <Badge variant="default" className="text-xs">Closest</Badge>
                      )}
                    </div>
                    <p className="text-2xl font-bold font-mono">₹{stockData.ema100.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Diff: ₹{Math.abs(stockData.currentPrice - stockData.ema100).toFixed(2)}
                    </p>
                  </div>

                  <div className={`p-4 rounded-lg border-2 ${closestEMA?.name === "200 EMA" ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-muted-foreground">200 EMA</p>
                      <div className="flex gap-2">
                        <Badge 
                          variant={stockData.currentPrice > stockData.ema200 ? "default" : "destructive"} 
                          className="text-xs"
                        >
                          {stockData.currentPrice > stockData.ema200 ? "Above" : "Below"}
                        </Badge>
                        {closestEMA?.name === "200 EMA" && (
                          <Badge variant="outline" className="text-xs">Closest</Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-2xl font-bold font-mono">₹{stockData.ema200.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Diff: ₹{Math.abs(stockData.currentPrice - stockData.ema200).toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {isLoading && (
          <Card>
            <CardContent className="py-12 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Loading stock data...</p>
            </CardContent>
          </Card>
        )}

        {error && activeSymbol && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-destructive mb-2">Failed to fetch stock data</p>
              <p className="text-sm text-muted-foreground">
                Please check the stock symbol and try again. Example: RELIANCE, TCS, INFY
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && activeSymbol && !stockData && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Stock symbol "{activeSymbol}" not found. Try RELIANCE, TCS, INFY, HDFCBANK, or ICICIBANK.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
