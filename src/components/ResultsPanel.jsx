export default function ResultsPanel({ strategy, backtest }) {
  if (!strategy || !backtest) {
    return (
      <section className="results-panel">
        <div className="panel-title">
          <h2>Backtest results</h2>
          <p>
            The AI-refined strategy metrics will appear here after you submit
            your idea.
          </p>
        </div>
      </section>
    );
  }

  const equityPoints = backtest.equitySeries.slice(-20);
  const maxEquity = Math.max(...equityPoints);

  return (
    <section className="results-panel">
      <div className="panel-title">
        <h2>Strategy results</h2>
        <p>
          Win rate and profit are the top priorities. Review the refined rules
          and the backtest summary below.
        </p>
      </div>

      <div className="result-summary">
        <h3>{strategy.name}</h3>
        <p>{strategy.summary}</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <strong>{backtest.winrate}%</strong>
          <span>Win rate</span>
        </div>
        <div className="stat-card">
          <strong>{backtest.profitPct}%</strong>
          <span>Total profit</span>
        </div>
        <div className="stat-card">
          <strong>${backtest.netProfit.toLocaleString()}</strong>
          <span>Net profit</span>
        </div>
        <div className="stat-card">
          <strong>{backtest.drawdown}%</strong>
          <span>Max drawdown</span>
        </div>
      </div>

      <div className="result-block">
        <h3>Key rules</h3>
        <ul className="rule-list">
          <li>
            <span className="rule-badge" />
            <div>
              <strong>Entry</strong>
              <p>{strategy.entry}</p>
            </div>
          </li>
          <li>
            <span className="rule-badge" />
            <div>
              <strong>Exit</strong>
              <p>{strategy.exit}</p>
            </div>
          </li>
          <li>
            <span className="rule-badge" />
            <div>
              <strong>Risk per trade</strong>
              <p>
                {strategy.risk} / target {strategy.reward}
              </p>
            </div>
          </li>
        </ul>
      </div>

      <div className="result-block chart-frame">
        <h3>Performance curve</h3>
        <div className="chart-line">
          {equityPoints.map((value, index) => {
            const height = Math.max(10, ((value / maxEquity) * 100).toFixed(0));
            return (
              <div
                key={index}
                className="chart-bar"
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
      </div>

      <div className="result-block">
        <h3>Outcome</h3>
        <p>{backtest.message}</p>
      </div>
    </section>
  );
}
