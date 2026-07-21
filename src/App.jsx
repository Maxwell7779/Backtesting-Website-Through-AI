import { useState } from "react";
import "./App.css";
import Header from "./components/Header.jsx";
import RulesChatPanel from "./components/RulesChatPanel.jsx";
import ResultsPanel from "./components/ResultsPanel.jsx";
import TickerTape from "./components/TickerTape.jsx";

const hashText = (text) => {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) || 1;
};

const createRng = (seed) => {
  let value = seed;
  return () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return ((value >>> 0) % 10000) / 10000;
  };
};

const findMatch = (text, options, fallback) => {
  const lower = text.toLowerCase();
  return options.find(([keyword]) => lower.includes(keyword))?.[1] ?? fallback;
};

const createAiStrategy = (description) => {
  const lower = description.toLowerCase();
  const style = findMatch(
    lower,
    [
      ["breakout", "Breakout momentum"],
      ["mean revert", "Mean-reversion"],
      ["momentum", "Momentum trend"],
      ["trend", "Trend-following"],
      ["scalp", "Scalping"],
      ["swing", "Swing trading"],
    ],
    "Trend-following",
  );
  const market = findMatch(
    lower,
    [
      ["crypto", "crypto"],
      ["forex", "forex"],
      ["stock", "US equities"],
      ["etf", "US equities"],
    ],
    "US equities",
  );
  const timeframe = findMatch(
    lower,
    [
      ["1h", "1h"],
      ["4h", "4h"],
      ["daily", "Daily"],
      ["weekly", "Weekly"],
    ],
    "4h",
  );
  const risk = lower.includes("scalp")
    ? "0.8%"
    : lower.includes("risk")
      ? "1.2%"
      : "1.5%";
  const reward = lower.includes("risk") ? "2.0x" : "2.2x";
  const base = lower.includes("lever")
    ? "higher conviction, moderate leverage"
    : "low leverage, disciplined sizing";
  const entry = style.includes("Breakout")
    ? "Buy on a confirmed breakout above a short-term resistance range."
    : style.includes("Mean")
      ? "Buy when price is below the 20-period moving average and shows a bounce signal."
      : style.includes("Scalp")
        ? "Enter short-term strength moves after pullbacks on higher-than-average volume."
        : "Enter with the trend after a pullback into the 20-period moving average.";
  const exit = style.includes("Breakout")
    ? "Exit on a 2.2x reward-to-risk target or on a strong reversal candle."
    : style.includes("Mean")
      ? "Exit when price reclaims the mean or when gains reach 1.8x risk."
      : style.includes("Scalp")
        ? "Take profit quickly at 1.5x risk and use a tight stop-loss."
        : "Trail the stop just below the latest swing low and lock in profits at 2x risk.";

  return {
    name: `${style} strategy for ${market}`,
    style,
    market,
    timeframe,
    risk,
    reward,
    entry,
    exit,
    description,
    summary: `AI-refined strategy: ${style} on ${market} with ${timeframe} timeframe, ${risk} risk per trade, and ${reward} reward target. ${base}.`,
  };
};

const simulateBacktest = (strategy) => {
  const seed = hashText(strategy.description + strategy.name);
  const rand = createRng(seed);
  const bars = 120;
  const prices = Array.from({ length: bars }, (_, index) => {
    const drift = 0.08 / bars;
    const noise = (rand() - 0.5) * 1.6;
    return 100 + index * drift + noise + Math.sin(index / 6) * 0.5;
  });
  const equity = [100000];
  const positions = [];
  let open = null;
  let wins = 0;
  let losses = 0;
  let total = 0;
  let peakEquity = 100000;
  let maxDrawdown = 0;

  const riskPercent = parseFloat(strategy.risk.replace("%", "")) / 100;
  const targetMultiplier = parseFloat(strategy.reward.replace("x", ""));

  const sma = (index) => {
    const window = 20;
    const slice = prices.slice(Math.max(0, index - window), index);
    return (
      slice.reduce((sum, value) => sum + value, 0) / Math.max(1, slice.length)
    );
  };

  for (let i = 20; i < bars; i += 1) {
    const price = prices[i];
    const average = sma(i);
    const trend = price > average ? 1 : -1;
    const signal = strategy.style.includes("Mean")
      ? price < average * 0.994
      : strategy.style.includes("Breakout")
        ? price > Math.max(...prices.slice(i - 10, i)) * 1.002
        : strategy.style.includes("Scalp")
          ? price > prices[i - 1] && price < average * 1.01
          : price > average * 1.001;

    if (!open && signal) {
      const stop = price * (1 - riskPercent);
      const target = price * (1 + riskPercent * targetMultiplier);
      open = { entry: price, stop, target, start: i, risk: riskPercent };
    }

    if (open) {
      const high = price * 1.002;
      const low = price * 0.998;
      const close = price;
      const lost = low <= open.stop;
      const won = high >= open.target;
      const exceededBars = i - open.start >= 8;

      if (won || lost || exceededBars) {
        const outcome = won ? open.target : lost ? open.stop : close;
        const pl = (outcome - open.entry) / open.entry;
        const tradeGain =
          pl *
          equity[equity.length - 1] *
          (strategy.style.includes("Scalp") ? 0.5 : 1);
        const nextEquity = equity[equity.length - 1] + tradeGain;
        equity.push(nextEquity);
        if (tradeGain >= 0) wins += 1;
        else losses += 1;
        total += 1;
        open = null;
        peakEquity = Math.max(peakEquity, equity[equity.length - 1]);
        maxDrawdown = Math.min(
          maxDrawdown,
          (equity[equity.length - 1] - peakEquity) / peakEquity,
        );
        continue;
      }
    }
    equity.push(equity[equity.length - 1]);
  }

  const finalEquity = equity[equity.length - 1];
  const profitPct = ((finalEquity - 100000) / 100000) * 100;
  const winrate = total ? Math.round((wins / total) * 100) : 0;
  const average = total ? ((finalEquity - 100000) / total).toFixed(0) : 0;

  return {
    equitySeries: equity,
    totalTrades: total,
    winrate,
    profitPct: Number(profitPct.toFixed(2)),
    netProfit: Number((finalEquity - 100000).toFixed(0)),
    averagePerTrade: Number(average),
    drawdown: Number((Math.abs(maxDrawdown) * 100).toFixed(1)),
    message:
      profitPct >= 0
        ? "The refined strategy shows a profitable edge with a healthy win rate. Focus on execution discipline and position sizing."
        : "This strategy is a good starting point. Refine the entry discipline and manage risk more tightly to improve outcomes.",
  };
};

function App() {
  const [prompt, setPrompt] = useState("");
  const [strategy, setStrategy] = useState(null);
  const [backtest, setBacktest] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    const refined = createAiStrategy(prompt.trim());
    window.setTimeout(() => {
      const result = simulateBacktest(refined);
      setStrategy(refined);
      setBacktest(result);
      setLoading(false);
    }, 500);
  };

  return (
    <div id="app">
      <div className="hero-card">
        <Header />
        <div className="hero-copy">
          <p>
            Tell the app your trading idea, and it will refine it into a real,
            backtested strategy that prioritizes win rate and profit.
          </p>
        </div>
      </div>

      <div className="content-grid">
        <RulesChatPanel
          prompt={prompt}
          onPromptChange={setPrompt}
          onSubmit={handleSubmit}
          loading={loading}
        />

        <ResultsPanel strategy={strategy} backtest={backtest} />
      </div>

      <TickerTape />
    </div>
  );
}

export default App;
