import React, { useState, useEffect, useCallback } from 'react';
import { Settings, Play, Pause, RefreshCw, AlertCircle, Newspaper } from 'lucide-react';
import { INITIAL_STATE, SimulationState } from './types';
import { getGeminiMove, getFeatherlessMove, getMarketCriticScore, getNewsUpdate } from './lib/ai-agents';
import VillageSquare from './components/VillageSquare';
import MerchantCard from './components/MerchantCard';
import Analytics from './components/Analytics';
import { cn } from './lib/utils';

export default function App() {
  const [state, setState] = useState<SimulationState>(INITIAL_STATE);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isProcessingTurn, setIsProcessingTurn] = useState(false);
  const [featherlessKey, setFeatherlessKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Handle sales from the visual simulation
  const handleSale = useCallback((shop: 'A' | 'B') => {
    setState(prev => {
      const shopKey = shop === 'A' ? 'shopA' : 'shopB';
      const costPerCup = 0.5;
      const profit = prev[shopKey].price - costPerCup;
      
      return {
        ...prev,
        [shopKey]: {
          ...prev[shopKey],
          balance: prev[shopKey].balance + profit,
          sales: prev[shopKey].sales + 1
        }
      };
    });
  }, []);

  const runTurn = async () => {
    if (isProcessingTurn) return;
    setIsProcessingTurn(true);
    setError(null);

    try {
      // 1. Get moves from both agents
      const [moveA, moveB] = await Promise.all([
        getGeminiMove({
          competitor_price: state.shopB.price,
          market_sentiment: state.marketSentiment,
          your_balance: state.shopA.balance,
          previous_sales: state.shopA.sales,
          your_reputation: state.shopA.reputation
        }, geminiKey),
        getFeatherlessMove({
          competitor_price: state.shopA.price,
          market_sentiment: state.marketSentiment,
          your_balance: state.shopB.balance,
          previous_sales: state.shopB.sales,
          your_reputation: state.shopB.reputation
        }, featherlessKey)
      ]);

      // 2. Evaluate slogans with Market Critic
      const [hypeA, hypeB] = await Promise.all([
        getMarketCriticScore(moveA.ad_slogan),
        getMarketCriticScore(moveB.ad_slogan)
      ]);

      // 4. Update Market Sentiment
      const qualityKeywords = ["quality", "premium", "luxury", "finest", "best", "fresh"];
      const aggressiveKeywords = ["toxic", "cheap", "scam", "low quality", "fake", "bad"];
      
      let newSentiment = state.marketSentiment;
      const isAggressiveA = aggressiveKeywords.some(k => moveA.ad_slogan.toLowerCase().includes(k));
      const isAggressiveB = aggressiveKeywords.some(k => moveB.ad_slogan.toLowerCase().includes(k));
      const isQualityA = qualityKeywords.some(k => moveA.ad_slogan.toLowerCase().includes(k));
      const isQualityB = qualityKeywords.some(k => moveB.ad_slogan.toLowerCase().includes(k));

      if (isAggressiveA && isAggressiveB) {
        newSentiment = "The market is tense. A ruthless price war has erupted!";
      } else if (isAggressiveA || isAggressiveB) {
        newSentiment = "Tensions are rising as one merchant turns to aggressive tactics.";
      } else if (isQualityA && isQualityB) {
        newSentiment = "The village is optimistic. Both shops are competing on excellence!";
      } else if (isQualityA || isQualityB) {
        newSentiment = "Customers are noticing a shift towards higher quality goods.";
      } else {
        newSentiment = "The market remains steady, but the competition is heating up.";
      }

      // 5. Update state
      const nextTurn = state.turn + 1;
      let newsUpdate = state.newsUpdate;
      if (nextTurn % 5 === 0) {
        newsUpdate = await getNewsUpdate({ ...state, marketSentiment: newSentiment });
      }

      setState(prev => {
        let repA = prev.shopA.reputation;
        let repB = prev.shopB.reputation;

        if (isAggressiveA) repB -= 5;
        if (isAggressiveB) repA -= 5;

        return {
          ...prev,
          turn: nextTurn,
          marketSentiment: newSentiment,
          shopA: {
            ...prev.shopA,
            price: moveA.price,
            slogan: moveA.ad_slogan,
            reasoning: moveA.strategy_reasoning,
            reputation: Math.max(0, Math.min(100, repA)),
            hypeScore: hypeA,
            history: [...prev.shopA.history, { turn: nextTurn, balance: prev.shopA.balance, sales: prev.shopA.sales }]
          },
          shopB: {
            ...prev.shopB,
            price: moveB.price,
            slogan: moveB.ad_slogan,
            reasoning: moveB.strategy_reasoning,
            reputation: Math.max(0, Math.min(100, repB)),
            hypeScore: hypeB,
            history: [...prev.shopB.history, { turn: nextTurn, balance: prev.shopB.balance, sales: prev.shopB.sales }]
          },
          newsUpdate
        };
      });

    } catch (err: any) {
      let msg = "Failed to process turn.";
      const errStr = String(err);
      
      if (errStr.includes("API_KEY_INVALID") || errStr.includes("invalid api key")) {
        msg = "Gemini API key is invalid.";
      } else if (errStr.includes("403") || errStr.includes("overdue payments")) {
        msg = "Featherless.ai subscription issue (403).";
      } else if (errStr.includes("rate limit") || errStr.includes("429")) {
        msg = "AI rate limit exceeded. Please wait.";
      } else if (errStr.includes("fetch")) {
        msg = "Network error. Check your connection.";
      } else if (err?.message) {
        msg = `Error: ${err.message}`;
      }
      
      setError(msg);
      console.error(err);
    } finally {
      setIsProcessingTurn(false);
    }
  };

  // Auto-run turns every 10 seconds if simulating
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating && !isProcessingTurn) {
      interval = setInterval(runTurn, 10000);
    }
    return () => clearInterval(interval);
  }, [isSimulating, isProcessingTurn, state.turn]);

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans selection:bg-blue-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-80 bg-white border-r border-gray-200 p-8 overflow-y-auto z-20">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <TrendingUp size={24} />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase leading-none">
            AI Price<br/><span className="text-blue-600">War</span>
          </h1>
        </div>

        <div className="space-y-8">
          <section>
            <div className="flex items-center gap-2 text-gray-400 mb-4">
              <Settings size={16} />
              <h2 className="text-[10px] font-bold uppercase tracking-widest">Configuration</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 ml-1">Gemini API Key</label>
                <input 
                  type="password" 
                  placeholder="Optional (uses env by default)"
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 ml-1">Featherless API Key</label>
                <input 
                  type="password" 
                  placeholder="Enter key for Qwen 2.5"
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                  value={featherlessKey}
                  onChange={(e) => setFeatherlessKey(e.target.value)}
                />
                {!featherlessKey && (
                  <p className="text-[10px] text-amber-600 mt-1 ml-1 flex items-center gap-1">
                    <AlertCircle size={10} /> Required for Shop B
                  </p>
                )}
              </div>
            </div>
          </section>

          <section>
            <button 
              onClick={() => setIsSimulating(!isSimulating)}
              disabled={!featherlessKey && isSimulating}
              className={cn(
                "w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg",
                isSimulating 
                  ? "bg-gray-100 text-gray-600 shadow-gray-100" 
                  : "bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700"
              )}
            >
              {isSimulating ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              {isSimulating ? "Pause Simulation" : "Start Simulation"}
            </button>
            
            <button 
              onClick={() => setState(INITIAL_STATE)}
              className="w-full mt-4 py-3 rounded-2xl font-bold text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw size={14} />
              Reset Market
            </button>
          </section>

          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex gap-3">
              <AlertCircle className="text-red-500 shrink-0" size={18} />
              <p className="text-xs text-red-600 leading-relaxed">{error}</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-80 p-12 max-w-7xl mx-auto">
        {/* Top: Simulation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-2">
            <VillageSquare 
              shopAPrice={state.shopA.price}
              shopBPrice={state.shopB.price}
              shopAHype={state.shopA.hypeScore}
              shopBHype={state.shopB.hypeScore}
              onSale={handleSale}
              isSimulating={isSimulating}
            />
          </div>
          
          {/* News Update */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-center gap-2 text-gray-400 mb-6">
              <Newspaper size={16} />
              <h2 className="text-[10px] font-bold uppercase tracking-widest">Market Narrator</h2>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <p className="text-lg font-serif italic text-gray-600 leading-relaxed text-center">
                {state.newsUpdate}
              </p>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-50 flex justify-between items-center">
              <span className="text-[10px] font-bold text-gray-300 uppercase">Turn {state.turn}</span>
              {isProcessingTurn && (
                <div className="flex items-center gap-2 text-blue-500 text-[10px] font-bold uppercase animate-pulse">
                  <RefreshCw size={10} className="animate-spin" />
                  AI Thinking...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Middle: Merchant Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <MerchantCard 
            name="Shop A (Gemini)"
            color="blue"
            price={state.shopA.price}
            slogan={state.shopA.slogan}
            reasoning={state.shopA.reasoning}
            balance={state.shopA.balance}
            reputation={state.shopA.reputation}
            sales={state.shopA.sales}
          />
          <MerchantCard 
            name="Shop B (Qwen 2.5)"
            color="red"
            price={state.shopB.price}
            slogan={state.shopB.slogan}
            reasoning={state.shopB.reasoning}
            balance={state.shopB.balance}
            reputation={state.shopB.reputation}
            sales={state.shopB.sales}
          />
        </div>

        {/* Bottom: Analytics */}
        <Analytics 
          historyA={state.shopA.history}
          historyB={state.shopB.history}
        />
      </main>
    </div>
  );
}

// Simple icon for the sidebar
function TrendingUp({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
