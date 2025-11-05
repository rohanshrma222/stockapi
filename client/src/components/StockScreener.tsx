import { useState } from "react";
import { Search, RefreshCw, Settings, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ThemeToggle } from "./ThemeToggle";

//todo: remove mock functionality
const MOCK_STOCKS = [
  {
    symbol: "AAPL",
    currentPrice: 178.45,
    ema200: 185.20,
    percentBelow: -3.64,
    pattern: "Bullish Engulfing",
    volume: "52.3M",
    change: 2.35,
  },
  {
    symbol: "TSLA",
    currentPrice: 245.80,
    ema200: 260.15,
    percentBelow: -5.52,
    pattern: "Hammer",
    volume: "98.7M",
    change: 4.12,
  },
  {
    symbol: "NVDA",
    currentPrice: 485.20,
    ema200: 510.90,
    percentBelow: -5.03,
    pattern: "Morning Star",
    volume: "42.1M",
    change: 3.87,
  },
  {
    symbol: "AMD",
    currentPrice: 142.35,
    ema200: 148.75,
    percentBelow: -4.30,
    pattern: "Bullish Harami",
    volume: "35.8M",
    change: 1.92,
  },
  {
    symbol: "MSFT",
    currentPrice: 395.60,
    ema200: 408.20,
    percentBelow: -3.09,
    pattern: "Piercing Pattern",
    volume: "28.4M",
    change: 2.76,
  },
];

const PATTERNS = [
  "Bullish Engulfing",
  "Hammer",
  "Morning Star",
  "Bullish Harami",
  "Piercing Pattern",
  "Doji",
];

export function StockScreener() {
  const [watchlist, setWatchlist] = useState("AAPL, TSLA, NVDA, MSFT, AMD, GOOGL, META, AMZN");
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>(PATTERNS);
  const [emaThreshold, setEmaThreshold] = useState([10]);
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState(MOCK_STOCKS);
  const [selectedStock, setSelectedStock] = useState<typeof MOCK_STOCKS[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  const handleScan = () => {
    console.log("Scan triggered with watchlist:", watchlist);
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setResults(MOCK_STOCKS);
    }, 1500);
  };

  const togglePattern = (pattern: string) => {
    setSelectedPatterns(prev =>
      prev.includes(pattern)
        ? prev.filter(p => p !== pattern)
        : [...prev, pattern]
    );
  };

  const filteredResults = results.filter(stock =>
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center gap-4 px-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h1 className="font-mono text-lg font-semibold">Stock Screener</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettings(true)}
              data-testid="button-settings"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="sticky top-14 h-[calc(100vh-3.5rem)] w-64 border-r bg-card p-4 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold">Watchlist</h3>
              <Textarea
                placeholder="Enter symbols (comma-separated)"
                value={watchlist}
                onChange={(e) => setWatchlist(e.target.value)}
                className="min-h-24 font-mono text-sm"
                data-testid="input-watchlist"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Comma-separated stock symbols
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold">Bullish Patterns</h3>
              <div className="space-y-2">
                {PATTERNS.map((pattern) => (
                  <div key={pattern} className="flex items-center space-x-2">
                    <Checkbox
                      id={pattern}
                      checked={selectedPatterns.includes(pattern)}
                      onCheckedChange={() => togglePattern(pattern)}
                      data-testid={`checkbox-pattern-${pattern.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <Label
                      htmlFor={pattern}
                      className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {pattern}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">EMA Threshold</h3>
                <span className="font-mono text-sm font-medium">{emaThreshold[0]}%</span>
              </div>
              <Slider
                value={emaThreshold}
                onValueChange={setEmaThreshold}
                max={20}
                min={1}
                step={1}
                data-testid="slider-ema-threshold"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Max % below 200 EMA
              </p>
            </div>

            <Button
              className="w-full"
              onClick={handleScan}
              disabled={isScanning}
              data-testid="button-scan"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Scan Stocks
                </>
              )}
            </Button>
          </div>
        </aside>

        <main className="flex-1">
          <div className="p-6 space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Scanned</CardTitle>
                  <Search className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono" data-testid="text-total-scanned">8</div>
                  <p className="text-xs text-muted-foreground">Stocks in watchlist</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Matches Found</CardTitle>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-primary" data-testid="text-matches-found">
                    {results.length}
                  </div>
                  <p className="text-xs text-muted-foreground">Below EMA with bullish pattern</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Market Status</CardTitle>
                  <div className="h-2 w-2 rounded-full bg-status-online" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-market-status">Open</div>
                  <p className="text-xs text-muted-foreground">NYSE 9:30 AM - 4:00 PM ET</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle>Filtered Results</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search symbols..."
                        className="pl-8 w-64"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        data-testid="input-search-symbols"
                      />
                    </div>
                    <Button variant="outline" size="icon" onClick={handleScan} data-testid="button-refresh">
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-semibold">Symbol</TableHead>
                        <TableHead className="font-semibold text-right">Current Price</TableHead>
                        <TableHead className="font-semibold text-right">200 EMA</TableHead>
                        <TableHead className="font-semibold text-right">% Below</TableHead>
                        <TableHead className="font-semibold">Pattern</TableHead>
                        <TableHead className="font-semibold text-right">Volume</TableHead>
                        <TableHead className="font-semibold text-right">Change</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredResults.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No matching stocks found. Try adjusting your filters.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredResults.map((stock) => (
                          <TableRow
                            key={stock.symbol}
                            className="cursor-pointer hover-elevate"
                            onClick={() => setSelectedStock(stock)}
                            data-testid={`row-stock-${stock.symbol}`}
                          >
                            <TableCell className="font-mono font-semibold">
                              {stock.symbol}
                            </TableCell>
                            <TableCell className="text-right font-mono font-medium">
                              ${stock.currentPrice.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              ${stock.ema200.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              <span className="font-mono font-medium text-destructive">
                                {stock.percentBelow.toFixed(2)}%
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="font-normal">
                                {stock.pattern}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {stock.volume}
                            </TableCell>
                            <TableCell className="text-right">
                              <span className={`flex items-center justify-end gap-1 font-mono font-medium ${stock.change > 0 ? 'text-chart-2' : 'text-destructive'}`}>
                                {stock.change > 0 ? (
                                  <TrendingUp className="h-3 w-3" />
                                ) : (
                                  <TrendingDown className="h-3 w-3" />
                                )}
                                {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}%
                              </span>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <Dialog open={!!selectedStock} onOpenChange={(open) => !open && setSelectedStock(null)}>
        <DialogContent className="max-w-2xl" data-testid="dialog-stock-detail">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="font-mono text-2xl">{selectedStock?.symbol}</span>
              <Badge variant="secondary">{selectedStock?.pattern}</Badge>
            </DialogTitle>
            <DialogDescription>
              Technical analysis details and 4-hour chart data
            </DialogDescription>
          </DialogHeader>
          {selectedStock && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Current Price
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold font-mono">
                      ${selectedStock.currentPrice.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      200 EMA
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold font-mono">
                      ${selectedStock.ema200.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Below EMA
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold font-mono text-destructive">
                      {selectedStock.percentBelow.toFixed(2)}%
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Volume
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold font-mono">
                      {selectedStock.volume}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="rounded-md border p-8 bg-muted/30">
                <div className="text-center text-muted-foreground">
                  <div className="mb-2 text-sm font-medium">4-Hour Chart Visualization</div>
                  <div className="text-xs">Chart component will be integrated here</div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent data-testid="dialog-settings">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Configure API keys and screening preferences
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="api-key">API Key</Label>
              <Input
                id="api-key"
                type="password"
                placeholder="Enter your stock data API key"
                className="mt-2"
                data-testid="input-api-key"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Get your free API key from Alpha Vantage or similar provider
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-refresh</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically scan every 5 minutes
                </p>
              </div>
              <Checkbox data-testid="checkbox-auto-refresh" />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
