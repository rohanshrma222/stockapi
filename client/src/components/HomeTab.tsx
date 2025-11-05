import { useState } from "react";
import { Search, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

//todo: remove mock functionality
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

//todo: remove mock functionality
const MOCK_STOCK_DATA: Record<string, { name: string; currentPrice: number; ema20: number; ema100: number; ema200: number }> = {
  RELIANCE: { name: "Reliance Industries Ltd", currentPrice: 2456.75, ema20: 2445.30, ema100: 2510.80, ema200: 2580.20 },
  TCS: { name: "Tata Consultancy Services", currentPrice: 3845.60, ema20: 3832.40, ema100: 3920.50, ema200: 4015.30 },
  INFY: { name: "Infosys Limited", currentPrice: 1678.40, ema20: 1685.20, ema100: 1720.30, ema200: 1755.90 },
  HDFCBANK: { name: "HDFC Bank Limited", currentPrice: 1542.80, ema20: 1538.90, ema100: 1580.20, ema200: 1615.45 },
  ICICIBANK: { name: "ICICI Bank Limited", currentPrice: 1098.25, ema20: 1095.40, ema100: 1125.80, ema200: 1145.60 },
};

type TimeRange = "1D" | "1W" | "1M" | "3M" | "5M" | "1Y" | "5Y" | "YTD";

export function HomeTab() {
  const [searchSymbol, setSearchSymbol] = useState("");
  const [stockData, setStockData] = useState<typeof MOCK_STOCK_DATA[string] | null>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>("1D");

  const handleSearch = () => {
    const symbol = searchSymbol.toUpperCase().trim();
    const data = MOCK_STOCK_DATA[symbol];
    
    if (data) {
      setStockData(data);
      console.log("Stock searched:", symbol);
    } else {
      setStockData(null);
      console.log("Stock not found:", symbol);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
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
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Enter stock symbol (e.g., RELIANCE, TCS, INFY)"
              value={searchSymbol}
              onChange={(e) => setSearchSymbol(e.target.value)}
              onKeyPress={handleKeyPress}
              className="pl-10 h-12 text-base"
              data-testid="input-stock-search"
            />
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
                    <CardTitle className="text-2xl font-mono">{searchSymbol.toUpperCase()}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{stockData.name}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold font-mono">₹{stockData.currentPrice.toFixed(2)}</div>
                    <p className="text-sm text-muted-foreground">Current Price</p>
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

        {searchSymbol && !stockData && searchSymbol.trim() !== "" && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Stock symbol "{searchSymbol.toUpperCase()}" not found. Try RELIANCE, TCS, INFY, HDFCBANK, or ICICIBANK.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
