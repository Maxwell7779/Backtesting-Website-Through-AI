export default function RulesChatPanel({
  prompt,
  onPromptChange,
  onSubmit,
  loading,
}) {
  return (
    <section className="rules-panel">
      <div>
        <div className="panel-title">
          <h2>Your strategy input</h2>
          <p>
            Describe the plan you want the system to turn into a real trading
            strategy.
          </p>
        </div>
      </div>

      <form className="form-group" onSubmit={onSubmit}>
        <label htmlFor="strategyPrompt">Strategy description</label>
        <textarea
          id="strategyPrompt"
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder="Example: 'I want a breakout strategy for tech stocks that buys after a daily pullback and targets 2% gains.'"
        />
        <button type="submit" disabled={loading || prompt.trim().length === 0}>
          {loading ? "Refining strategy…" : "Refine and backtest"}
        </button>
      </form>
    </section>
  );
}
