const items = [
  "AI strategy refinement",
  "Backtest win rate first",
  "Profit with discipline",
  "Trend + risk management",
  "Refine entries and exits",
  "Synthetic test data",
];

export default function TickerTape() {
  return (
    <div className="ticker-container">
      <div className="ticker-track">
        {items.concat(items).map((item, index) => (
          <div key={index} className="ticker-pill">
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
