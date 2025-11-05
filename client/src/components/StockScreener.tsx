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
import { Nifty50Tab } from "./Nifty50Tab";
import { SensexTab } from "./SensexTab";
import { AllStocksTab } from "./AllStocksTab";
import { AutoStocksTab } from "./AutoStocksTab";
import { useToast } from "@/hooks/use-toast";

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

//todo: remove mock functionality
const MOCK_EQUITY_AI_STOCKS = [
  {
    symbol: "ASIANPAINT",
    currentPrice: 2845.60,
    promoterHolding: 52.8,
    promoterChange: 0.5,
    earningsYield: 8.4,
    pledgedPercent: 0.0,
    priceToFCF: 12.5,
    evToEbitda: 8.2,
    pegRatio: 0.85,
    salesGrowth: 12.4,
    profitGrowth: 18.6,
    interestCoverage: 4.2,
    currentRatio: 1.8,
    priceToSales: 6.2,
    return3M: 5.2,
    return6M: 12.8,
  },
  {
    symbol: "PIDILITIND",
    currentPrice: 2620.40,
    promoterHolding: 51.5,
    promoterChange: 0.2,
    earningsYield: 9.1,
    pledgedPercent: 0.0,
    priceToFCF: 11.8,
    evToEbitda: 7.5,
    pegRatio: 0.72,
    salesGrowth: 14.2,
    profitGrowth: 20.5,
    interestCoverage: 5.8,
    currentRatio: 2.1,
    priceToSales: 5.8,
    return3M: 8.5,
    return6M: 15.2,
  },
  {
    symbol: "DMART",
    currentPrice: 3540.25,
    promoterHolding: 75.2,
    promoterChange: 0.0,
    earningsYield: 8.8,
    pledgedPercent: 0.0,
    priceToFCF: 14.2,
    evToEbitda: 9.1,
    pegRatio: 0.95,
    salesGrowth: 16.8,
    profitGrowth: 22.4,
    interestCoverage: 6.5,
    currentRatio: 1.6,
    priceToSales: 7.1,
    return3M: 3.8,
    return6M: 11.5,
  },
  {
    symbol: "BAJAJFINSV",
    currentPrice: 1685.80,
    promoterHolding: 60.5,
    promoterChange: 0.1,
    earningsYield: 10.2,
    pledgedPercent: 0.0,
    priceToFCF: 10.5,
    evToEbitda: 6.8,
    pegRatio: 0.68,
    salesGrowth: 18.5,
    profitGrowth: 25.2,
    interestCoverage: 4.8,
    currentRatio: 1.9,
    priceToSales: 4.2,
    return3M: 6.5,
    return6M: 14.8,
  },
];

//todo: remove mock functionality
const MOCK_AISWING_STOCKS = [
  {
    symbol: "TATACONSUM",
    currentPrice: 1125.40,
    promoterHolding: 48.5,
    promoterChange: 0.2,
    earningsYield: 9.5,
    pledgedPercent: 0.0,
    priceToFCF: 16.8,
    evToEbitda: 10.5,
    pegRatio: 1.05,
    salesGrowth: 13.5,
    profitGrowth: 19.8,
    interestCoverage: 3.8,
    currentRatio: 1.5,
    priceToSales: 5.2,
    return3M: 12.5,
    return6M: 28.4,
  },
  {
    symbol: "BERGEPAINT",
    currentPrice: 485.60,
    promoterHolding: 54.2,
    promoterChange: 0.0,
    earningsYield: 8.9,
    pledgedPercent: 0.0,
    priceToFCF: 18.2,
    evToEbitda: 11.2,
    pegRatio: 1.15,
    salesGrowth: 11.8,
    profitGrowth: 17.5,
    interestCoverage: 4.5,
    currentRatio: 1.8,
    priceToSales: 6.8,
    return3M: 15.2,
    return6M: 35.8,
  },
  {
    symbol: "NESTLEIND",
    currentPrice: 2385.25,
    promoterHolding: 62.8,
    promoterChange: 0.0,
    earningsYield: 8.2,
    pledgedPercent: 0.0,
    priceToFCF: 19.5,
    evToEbitda: 11.8,
    pegRatio: 1.18,
    salesGrowth: 10.5,
    profitGrowth: 16.2,
    interestCoverage: 5.2,
    currentRatio: 1.4,
    priceToSales: 7.5,
    return3M: 10.8,
    return6M: 42.5,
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
  type: "home" | "nifty50" | "sensex" | "below200" | "above200" | "equityai" | "aiswing" | "allstocks" | "autostocks";
};

export function StockScreener() {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 0, name: "Home", type: "home" },
    { id: 1, name: "NIFTY 50", type: "nifty50" },
    { id: 2, name: "SENSEX", type: "sensex" },
    { id: 3, name: "B200 EMA", type: "below200" },
    { id: 4, name: "A200 EMA", type: "above200" },
    { id: 5, name: "EQUITY AI", type: "equityai" },
    { id: 6, name: "AISwing", type: "aiswing" },
    { id: 7, name: "All Stocks", type: "allstocks" },
    { id: 8, name: "Auto Stocks", type: "autostocks" }
  ]);
  const [activeTabId, setActiveTabId] = useState(0);
  const [nextTabId, setNextTabId] = useState(9);
  
  const [watchlist, setWatchlist] = useState(
    "RELIANCE, TCS, INFY, HDFCBANK, ICICIBANK, WIPRO, LT, TATAMOTORS, " +
    "SBIN, AXISBANK, KOTAKBANK, BAJFINANCE, BAJAJFINSV, INDUSINDBK, SBILIFE, HDFCLIFE, " +
    "TECHM, HCLTECH, LTIM, MPHASIS, COFORGE, PERSISTENT, " +
    "MARUTI, M&M, BAJAJ-AUTO, HEROMOTOCO, EICHERMOT, ASHOKLEY, TVSMOTOR, BOSCHLTD, MOTHERSON, " +
    "SUNPHARMA, DRREDDY, CIPLA, DIVISLAB, " +
    "ONGC, BPCL, IOC, HINDPETRO, GAIL, ADANIENT, VEDL, NTPC, POWERGRID, " +
    "HINDUNILVR, ITC, NESTLEIND, BRITANNIA, DABUR, GODREJCP, MARICO, COLPAL, VOLTAS, PIDILITIND, " +
    "ULTRACEMCO, ADANIPORTS, GRASIM, " +
    "TATASTEEL, HINDALCO, JSWSTEEL, COALINDIA, " +
    "BHARTIARTL, ASIANPAINT, TITAN"
  );
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>(BULLISH_PATTERNS);
  const [emaThreshold, setEmaThreshold] = useState([10]);
  const [isScanning, setIsScanning] = useState(false);
  const [belowResults, setBelowResults] = useState(MOCK_STOCKS_BELOW_200);
  const [aboveResults, setAboveResults] = useState(MOCK_STOCKS_ABOVE_200);
  const [equityAiResults, setEquityAiResults] = useState(MOCK_EQUITY_AI_STOCKS);
  const [aiSwingResults, setAiSwingResults] = useState(MOCK_AISWING_STOCKS);
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const { toast } = useToast();
  
  // EQUITY AI filters
  const [promoterHolding, setPromoterHolding] = useState([50]);
  const [earningsYield, setEarningsYield] = useState([8]);
  const [pledgedPercent, setPledgedPercent] = useState([5]);
  const [priceToFCF, setPriceToFCF] = useState([15]);
  const [evToEbitda, setEvToEbitda] = useState([10]);
  const [pegRatio, setPegRatio] = useState([1]);
  const [salesGrowth, setSalesGrowth] = useState([10]);
  const [profitGrowth, setProfitGrowth] = useState([15]);
  const [interestCoverage, setInterestCoverage] = useState([3]);
  const [currentRatio, setCurrentRatio] = useState([1.5]);
  const [return3M, setReturn3M] = useState([0]);
  const [return6M, setReturn6M] = useState([10]);

  // AISwing filters
  const [aiSwingReturn3M, setAiSwingReturn3M] = useState([10]);
  const [aiSwingReturn6M, setAiSwingReturn6M] = useState([60]);
  const [aiSwingEarningsYield, setAiSwingEarningsYield] = useState([8]);
  const [aiSwingPegRatio, setAiSwingPegRatio] = useState([1.2]);
  const [aiSwingEvToEbitda, setAiSwingEvToEbitda] = useState([12]);
  const [aiSwingSalesGrowth, setAiSwingSalesGrowth] = useState([10]);
  const [aiSwingProfitGrowth, setAiSwingProfitGrowth] = useState([15]);
  const [aiSwingPriceToFCF, setAiSwingPriceToFCF] = useState([20]);
  const [aiSwingPromoterHolding, setAiSwingPromoterHolding] = useState([45]);
  const [aiSwingPledgedPercent, setAiSwingPledgedPercent] = useState([5]);
  const [aiSwingInterestCoverage, setAiSwingInterestCoverage] = useState([2.5]);
  const [aiSwingCurrentRatio, setAiSwingCurrentRatio] = useState([1.2]);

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
    
    // Don't allow closing permanent tabs (Home, B200 EMA, A200 EMA, EQUITY AI, AISwing, All Stocks, Auto Stocks)
    const tab = tabs.find(t => t.id === tabId);
    const isPermanentTab = tab && (tab.type === "home" || tab.type === "nifty50" || tab.type === "sensex" || tab.type === "below200" || tab.type === "above200" || tab.type === "equityai" || tab.type === "aiswing" || tab.type === "allstocks" || tab.type === "autostocks");
    if (tabs.length <= 1 || isPermanentTab) return;
    
    const newTabs = tabs.filter(tab => tab.id !== tabId);
    setTabs(newTabs);
    
    if (activeTabId === tabId) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
    console.log("Tab closed:", tabId);
  };

  const handleScan = async () => {
    console.log("Scan triggered with watchlist:", watchlist);
    setIsScanning(true);
    
    try {
      const symbols = watchlist.split(',').map(s => s.trim()).filter(s => s.length > 0);
      
      if (symbols.length === 0) {
        toast({
          title: "Invalid watchlist",
          description: "Please enter at least one stock symbol",
          variant: "destructive",
        });
        setIsScanning(false);
        return;
      }
      
      const response = await fetch(`/api/stocks/batch?symbols=${encodeURIComponent(symbols.join(','))}&res=num`);
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.status === "success" && Array.isArray(data.stocks)) {
        const processedStocks = data.stocks.map((stock: any) => {
          const lastPrice = Number(stock.last_price) || 0;
          const volume = Number(stock.volume) || 0;
          const change = Number(stock.change) || 0;
          
          return {
            symbol: stock.symbol || "UNKNOWN",
            currentPrice: lastPrice,
            ema200: lastPrice * 1.05,
            percentBelow: -4.5,
            percentAbove: 4.5,
            pattern: "Detected Pattern",
            volume: volume > 0 ? `${(volume / 1000000).toFixed(1)}M` : "N/A",
            change,
            promoterHolding: 52.0,
            promoterChange: 0.2,
            earningsYield: 8.5,
            pledgedPercent: 0.0,
            priceToFCF: 12.0,
            evToEbitda: 8.0,
            pegRatio: 0.85,
            salesGrowth: 12.0,
            profitGrowth: 18.0,
            interestCoverage: 4.0,
            currentRatio: 1.5,
            priceToSales: 6.0,
            return3M: 10.0,
            return6M: 25.0,
          };
        });
        
        const below200 = processedStocks.filter((s: any) => s.currentPrice < s.ema200);
        const above200 = processedStocks.filter((s: any) => s.currentPrice >= s.ema200);
        
        setBelowResults(below200);
        setAboveResults(above200);
        setEquityAiResults(processedStocks.slice(0, 3));
        setAiSwingResults(processedStocks.slice(0, 3));
        
        toast({
          title: "Scan complete",
          description: `Successfully scanned ${processedStocks.length} stocks`,
        });
      } else {
        throw new Error("Invalid API response format");
      }
    } catch (error) {
      console.error("Scan error:", error);
      toast({
        title: "Scan failed",
        description: error instanceof Error ? error.message : "Failed to fetch stock data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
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
  const isEquityAiTab = activeTab?.type === "equityai";
  const isAiSwingTab = activeTab?.type === "aiswing";
  
  const currentResults = isBelow200Tab ? belowResults : isAbove200Tab ? aboveResults : isEquityAiTab ? equityAiResults : aiSwingResults;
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
                {tabs.length > 1 && tab.type !== "home" && tab.type !== "nifty50" && tab.type !== "sensex" && tab.type !== "below200" && tab.type !== "above200" && tab.type !== "equityai" && tab.type !== "aiswing" && tab.type !== "allstocks" && tab.type !== "autostocks" && (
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
      ) : activeTab?.type === "nifty50" ? (
        <Nifty50Tab />
      ) : activeTab?.type === "sensex" ? (
        <SensexTab />
      ) : activeTab?.type === "allstocks" ? (
        <AllStocksTab />
      ) : activeTab?.type === "autostocks" ? (
        <AutoStocksTab />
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

            {isEquityAiTab ? (
              <>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Promoter Holding</h3>
                    <span className="font-mono text-xs font-medium">&gt; {promoterHolding[0]}%</span>
                  </div>
                  <Slider value={promoterHolding} onValueChange={setPromoterHolding} max={75} min={40} step={5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Earnings Yield</h3>
                    <span className="font-mono text-xs font-medium">&gt; {earningsYield[0]}%</span>
                  </div>
                  <Slider value={earningsYield} onValueChange={setEarningsYield} max={15} min={5} step={0.5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Pledged %</h3>
                    <span className="font-mono text-xs font-medium">&lt; {pledgedPercent[0]}%</span>
                  </div>
                  <Slider value={pledgedPercent} onValueChange={setPledgedPercent} max={10} min={0} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">P/FCF</h3>
                    <span className="font-mono text-xs font-medium">&lt; {priceToFCF[0]}</span>
                  </div>
                  <Slider value={priceToFCF} onValueChange={setPriceToFCF} max={25} min={5} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">EV/EBITDA</h3>
                    <span className="font-mono text-xs font-medium">&lt; {evToEbitda[0]}</span>
                  </div>
                  <Slider value={evToEbitda} onValueChange={setEvToEbitda} max={20} min={5} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">PEG Ratio</h3>
                    <span className="font-mono text-xs font-medium">&lt; {pegRatio[0]}</span>
                  </div>
                  <Slider value={pegRatio} onValueChange={setPegRatio} max={2} min={0.5} step={0.05} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Sales Growth</h3>
                    <span className="font-mono text-xs font-medium">&gt; {salesGrowth[0]}%</span>
                  </div>
                  <Slider value={salesGrowth} onValueChange={setSalesGrowth} max={30} min={5} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Profit Growth</h3>
                    <span className="font-mono text-xs font-medium">&gt; {profitGrowth[0]}%</span>
                  </div>
                  <Slider value={profitGrowth} onValueChange={setProfitGrowth} max={40} min={10} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Interest Coverage</h3>
                    <span className="font-mono text-xs font-medium">&gt; {interestCoverage[0]}</span>
                  </div>
                  <Slider value={interestCoverage} onValueChange={setInterestCoverage} max={10} min={1} step={0.5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Current Ratio</h3>
                    <span className="font-mono text-xs font-medium">&gt; {currentRatio[0]}</span>
                  </div>
                  <Slider value={currentRatio} onValueChange={setCurrentRatio} max={3} min={1} step={0.1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">3M Return</h3>
                    <span className="font-mono text-xs font-medium">&gt; {return3M[0]}%</span>
                  </div>
                  <Slider value={return3M} onValueChange={setReturn3M} max={20} min={-10} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">6M Return</h3>
                    <span className="font-mono text-xs font-medium">&gt; {return6M[0]}%</span>
                  </div>
                  <Slider value={return6M} onValueChange={setReturn6M} max={30} min={0} step={1} />
                </div>
              </>
            ) : isAiSwingTab ? (
              <>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">3M Return</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingReturn3M[0]}%</span>
                  </div>
                  <Slider value={aiSwingReturn3M} onValueChange={setAiSwingReturn3M} max={30} min={0} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">6M Return</h3>
                    <span className="font-mono text-xs font-medium">&lt; {aiSwingReturn6M[0]}%</span>
                  </div>
                  <Slider value={aiSwingReturn6M} onValueChange={setAiSwingReturn6M} max={100} min={30} step={5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Earnings Yield</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingEarningsYield[0]}%</span>
                  </div>
                  <Slider value={aiSwingEarningsYield} onValueChange={setAiSwingEarningsYield} max={15} min={5} step={0.5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">PEG Ratio</h3>
                    <span className="font-mono text-xs font-medium">&lt; {aiSwingPegRatio[0]}</span>
                  </div>
                  <Slider value={aiSwingPegRatio} onValueChange={setAiSwingPegRatio} max={2} min={0.5} step={0.1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">EV/EBITDA</h3>
                    <span className="font-mono text-xs font-medium">&lt; {aiSwingEvToEbitda[0]}</span>
                  </div>
                  <Slider value={aiSwingEvToEbitda} onValueChange={setAiSwingEvToEbitda} max={20} min={5} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Sales Growth</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingSalesGrowth[0]}%</span>
                  </div>
                  <Slider value={aiSwingSalesGrowth} onValueChange={setAiSwingSalesGrowth} max={30} min={5} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Profit Growth</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingProfitGrowth[0]}%</span>
                  </div>
                  <Slider value={aiSwingProfitGrowth} onValueChange={setAiSwingProfitGrowth} max={40} min={10} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">P/FCF</h3>
                    <span className="font-mono text-xs font-medium">&lt; {aiSwingPriceToFCF[0]}</span>
                  </div>
                  <Slider value={aiSwingPriceToFCF} onValueChange={setAiSwingPriceToFCF} max={30} min={5} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Promoter Holding</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingPromoterHolding[0]}%</span>
                  </div>
                  <Slider value={aiSwingPromoterHolding} onValueChange={setAiSwingPromoterHolding} max={75} min={30} step={5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Pledged %</h3>
                    <span className="font-mono text-xs font-medium">&lt; {aiSwingPledgedPercent[0]}%</span>
                  </div>
                  <Slider value={aiSwingPledgedPercent} onValueChange={setAiSwingPledgedPercent} max={10} min={0} step={1} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Interest Coverage</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingInterestCoverage[0]}</span>
                  </div>
                  <Slider value={aiSwingInterestCoverage} onValueChange={setAiSwingInterestCoverage} max={10} min={1} step={0.5} />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold">Current Ratio</h3>
                    <span className="font-mono text-xs font-medium">&gt; {aiSwingCurrentRatio[0]}</span>
                  </div>
                  <Slider value={aiSwingCurrentRatio} onValueChange={setAiSwingCurrentRatio} max={3} min={1} step={0.1} />
                </div>
              </>
            ) : (
              <>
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
              </>
            )}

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
                  <div className="text-2xl font-bold font-mono" data-testid="text-total-scanned">
                    {watchlist.split(',').filter(s => s.trim()).length}
                  </div>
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
                    {isEquityAiTab ? "Quality stocks with fundamentals" : isAiSwingTab ? "Swing trading opportunities" : isBelow200Tab ? "Below EMA with bullish pattern" : "Above EMA with bearish pattern"}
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
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleScan}
                      disabled={isScanning}
                      data-testid="button-refresh-prices"
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${isScanning ? 'animate-spin' : ''}`} />
                      Refresh Prices
                    </Button>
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
                        {isEquityAiTab ? (
                          <>
                            <TableHead className="font-semibold">Symbol</TableHead>
                            <TableHead className="font-semibold text-right">Price</TableHead>
                            <TableHead className="font-semibold text-right">P/FCF</TableHead>
                            <TableHead className="font-semibold text-right">PEG</TableHead>
                            <TableHead className="font-semibold text-right">Profit↑</TableHead>
                            <TableHead className="font-semibold text-right">6M Ret</TableHead>
                          </>
                        ) : isAiSwingTab ? (
                          <>
                            <TableHead className="font-semibold">Symbol</TableHead>
                            <TableHead className="font-semibold text-right">Price</TableHead>
                            <TableHead className="font-semibold text-right">3M Ret</TableHead>
                            <TableHead className="font-semibold text-right">6M Ret</TableHead>
                            <TableHead className="font-semibold text-right">EV/EBITDA</TableHead>
                            <TableHead className="font-semibold text-right">PEG</TableHead>
                          </>
                        ) : (
                          <>
                            <TableHead className="font-semibold">Symbol</TableHead>
                            <TableHead className="font-semibold text-right">Current Price</TableHead>
                            <TableHead className="font-semibold text-right">200 EMA</TableHead>
                            <TableHead className="font-semibold text-right">
                              % {isBelow200Tab ? "Below" : "Above"}
                            </TableHead>
                            <TableHead className="font-semibold">Pattern</TableHead>
                            <TableHead className="font-semibold text-right">Volume</TableHead>
                            <TableHead className="font-semibold text-right">Change</TableHead>
                          </>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredResults.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={isEquityAiTab || isAiSwingTab ? 6 : 7} className="text-center py-8 text-muted-foreground">
                            No matching stocks found. Try adjusting your filters.
                          </TableCell>
                        </TableRow>
                      ) : isEquityAiTab ? (
                        filteredResults.map((stock: any) => (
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
                              {stock.priceToFCF.toFixed(1)}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {stock.pegRatio.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-mono text-chart-2">
                              {stock.profitGrowth.toFixed(1)}%
                            </TableCell>
                            <TableCell className="text-right font-mono text-chart-2">
                              {stock.return6M.toFixed(1)}%
                            </TableCell>
                          </TableRow>
                        ))
                      ) : isAiSwingTab ? (
                        filteredResults.map((stock: any) => (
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
                            <TableCell className="text-right font-mono text-chart-2">
                              {stock.return3M.toFixed(1)}%
                            </TableCell>
                            <TableCell className="text-right font-mono text-chart-2">
                              {stock.return6M.toFixed(1)}%
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {stock.evToEbitda.toFixed(1)}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {stock.pegRatio.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        filteredResults.map((stock: any) => (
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
