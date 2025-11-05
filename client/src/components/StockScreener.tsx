import { useState } from "react";
import { Search, RefreshCw, Settings, TrendingUp, TrendingDown, Plus, X } from "lucide-react";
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
import { HomeTab } from "./HomeTab";

//todo: remove mock functionality
const MOCK_STOCKS_BELOW_200 = [
  {
    symbol: "RELIANCE",
    currentPrice: 2456.75,
    ema200: 2580.20,
    percentBelow: -4.78,
    pattern: "Bullish Engulfing",
    volume: "8.2M",
    change: 2.35,
  },
  {
    symbol: "TCS",
    currentPrice: 3845.60,
    ema200: 4015.30,
    percentBelow: -4.23,
    pattern: "Hammer",
    volume: "3.4M",
    change: 1.87,
  },
  {
    symbol: "INFY",
    currentPrice: 1678.40,
    ema200: 1755.90,
    percentBelow: -4.41,
    pattern: "Morning Star",
    volume: "6.7M",
    change: 3.12,
  },
  {
    symbol: "HDFCBANK",
    currentPrice: 1542.80,
    ema200: 1615.45,
    percentBelow: -4.50,
    pattern: "Bullish Harami",
    volume: "12.5M",
    change: 1.65,
  },
  {
    symbol: "ICICIBANK",
    currentPrice: 1098.25,
    ema200: 1145.60,
    percentBelow: -4.13,
    pattern: "Piercing Pattern",
    volume: "15.8M",
    change: 2.43,
  },
  {
    symbol: "WIPRO",
    currentPrice: 456.30,
    ema200: 475.80,
    percentBelow: -4.10,
    pattern: "Doji",
    volume: "4.9M",
    change: 1.92,
  },
];

//todo: remove mock functionality
const MOCK_STOCKS_ABOVE_200 = [
  {
    symbol: "TATAMOTORS",
    currentPrice: 985.40,
    ema200: 920.15,
    percentAbove: 7.09,
    pattern: "Bearish Engulfing",
    volume: "18.5M",
    change: -1.85,
  },
  {
    symbol: "LT",
    currentPrice: 3542.80,
    ema200: 3380.50,
    percentAbove: 4.80,
    pattern: "Shooting Star",
    volume: "5.2M",
    change: -2.12,
  },
  {
    symbol: "AXISBANK",
    currentPrice: 1125.60,
    ema200: 1050.30,
    percentAbove: 7.17,
    pattern: "Evening Star",
    volume: "9.8M",
    change: -1.45,
  },
  {
    symbol: "SUNPHARMA",
    currentPrice: 1685.25,
    ema200: 1620.80,
    percentAbove: 3.98,
    pattern: "Bearish Harami",
    volume: "4.7M",
    change: -0.95,
  },
  {
    symbol: "MARUTI",
    currentPrice: 12450.30,
    ema200: 11850.60,
    percentAbove: 5.06,
    pattern: "Dark Cloud Cover",
    volume: "2.1M",
    change: -1.35,
  },
];

const BULLISH_PATTERNS = [
  "Bullish Engulfing",
  "Hammer",
  "Morning Star",
  "Bullish Harami",
  "Piercing Pattern",
  "Doji",
];

const BEARISH_PATTERNS = [
  "Bearish Engulfing",
  "Shooting Star",
  "Evening Star",
  "Bearish Harami",
  "Dark Cloud Cover",
  "Hanging Man",
];

type Tab = {
  id: number;
  name: string;
  type: "home" | "below200" | "above200";
};

export function StockScreener() {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 0, name: "Home", type: "home" },
    { id: 1, name: "B200 EMA", type: "below200" },
    { id: 2, name: "A200 EMA", type: "above200" }
  ]);
  const [activeTabId, setActiveTabId] = useState(0);
  const [nextTabId, setNextTabId] = useState(3);
  
  const [watchlist, setWatchlist] = useState("RELIANCE, TCS, INFY, HDFCBANK, ICICIBANK, WIPRO, LT, TATAMOTORS");
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>(BULLISH_PATTERNS);
  const [emaThreshold, setEmaThreshold] = useState([10]);
  const [isScanning, setIsScanning] = useState(false);
  const [belowResults, setBelowResults] = useState(MOCK_STOCKS_BELOW_200);
  const [aboveResults, setAboveResults] = useState(MOCK_STOCKS_ABOVE_200);
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  const addTab = (tabType: "below200" | "above200") => {
    const isBelow = tabType === "below200";
    const newTab = { 
      id: nextTabId, 
      name: isBelow ? `B200 EMA` : `A200 EMA`, 
      type: tabType 
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(nextTabId);
    setNextTabId(nextTabId + 1);
    console.log("New tab added:", newTab.name);
  };

  const closeTab = (tabId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Don't allow closing permanent tabs (Home, B200 EMA, A200 EMA)
    const tab = tabs.find(t => t.id === tabId);
    const isPermanentTab = tab && (tab.type === "home" || tab.type === "below200" || tab.type === "above200");
    if (tabs.length <= 1 || isPermanentTab) return;
    
    const newTabs = tabs.filter(tab => tab.id !== tabId);
    setTabs(newTabs);
    
    if (activeTabId === tabId) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
    console.log("Tab closed:", tabId);
  };

  const handleScan = () => {
    console.log("Scan triggered with watchlist:", watchlist);
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setBelowResults(MOCK_STOCKS_BELOW_200);
      setAboveResults(MOCK_STOCKS_ABOVE_200);
    }, 1500);
  };

  const togglePattern = (pattern: string) => {
    setSelectedPatterns(prev =>
      prev.includes(pattern)
        ? prev.filter(p => p !== pattern)
        : [...prev, pattern]
    );
  };

  const activeTab = tabs.find(tab => tab.id === activeTabId);
  const isBelow200Tab = activeTab?.type === "below200";
  const isAbove200Tab = activeTab?.type === "above200";
  
  const currentResults = isBelow200Tab ? belowResults : aboveResults;
  const currentPatterns = isBelow200Tab ? BULLISH_PATTERNS : BEARISH_PATTERNS;
  
  const filteredResults = currentResults.filter(stock =>
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center px-4">
          <div className="flex items-center gap-2 mr-4">
            <TrendingUp className="h-5 w-5 text-primary" />
            <Badge variant="secondary" className="text-xs font-normal">NSE/BSE</Badge>
          </div>
          
          <div className="flex items-center gap-1 flex-1 overflow-x-auto">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`
                  group relative flex items-center gap-2 px-4 h-9 rounded-t-md cursor-pointer
                  hover-elevate transition-colors
                  ${activeTabId === tab.id 
                    ? 'bg-card border border-b-0 border-card-border' 
                    : 'bg-muted/40'
                  }
                `}
                data-testid={`tab-${tab.id}`}
              >
                <span className="text-sm font-medium whitespace-nowrap">{tab.name}</span>
                {tabs.length > 1 && tab.type !== "home" && tab.type !== "below200" && tab.type !== "above200" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity -mr-2"
                    onClick={(e) => closeTab(tab.id, e)}
                    data-testid={`button-close-tab-${tab.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-4">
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

      {activeTab?.type === "home" ? (
        <HomeTab />
      ) : (
      <div className="flex">
        <aside className="sticky top-14 h-[calc(100vh-3.5rem)] w-64 border-r bg-card p-4 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold">Watchlist</h3>
              <Textarea
                placeholder="Enter NSE/BSE symbols (comma-separated)"
                value={watchlist}
                onChange={(e) => setWatchlist(e.target.value)}
                className="min-h-24 font-mono text-sm"
                data-testid="input-watchlist"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                NSE/BSE symbols (e.g., RELIANCE, TCS, INFY)
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold">
                {isBelow200Tab ? "Bullish Patterns" : "Bearish Patterns"}
              </h3>
              <div className="space-y-2">
                {currentPatterns.map((pattern) => (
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
                Max % {isBelow200Tab ? "below" : "above"} 200 EMA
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
                  <p className="text-xs text-muted-foreground">NSE/BSE stocks in watchlist</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Matches Found</CardTitle>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-primary" data-testid="text-matches-found">
                    {currentResults.length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {isBelow200Tab ? "Below EMA with bullish pattern" : "Above EMA with bearish pattern"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Market Status</CardTitle>
                  <div className="h-2 w-2 rounded-full bg-status-online" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-market-status">Open</div>
                  <p className="text-xs text-muted-foreground">NSE 9:15 AM - 3:30 PM IST</p>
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
                        <TableHead className="font-semibold text-right">
                          % {isBelow200Tab ? "Below" : "Above"}
                        </TableHead>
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
                              ₹{stock.currentPrice.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              ₹{stock.ema200.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              <span className={`font-mono font-medium ${isBelow200Tab ? 'text-destructive' : 'text-chart-2'}`}>
                                {('percentBelow' in stock ? stock.percentBelow : stock.percentAbove).toFixed(2)}%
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
      )}

      {(activeTab?.type === "below200" || activeTab?.type === "above200") && (
        <>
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
                      ₹{selectedStock.currentPrice.toFixed(2)}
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
                      ₹{selectedStock.ema200.toFixed(2)}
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
                placeholder="Enter your NSE/BSE data API key"
                className="mt-2"
                data-testid="input-api-key"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Free: Indian-Stock-Market-API (GitHub) | Paid: Global Datafeeds, TrueData, Upstox, DhanHQ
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
        </>
      )}
    </div>
  );
}
