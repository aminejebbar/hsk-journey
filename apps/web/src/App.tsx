const TONE_LEGEND = [
  { tone: 1, sample: "ā", label: "high, flat" },
  { tone: 2, sample: "á", label: "rising" },
  { tone: 3, sample: "ǎ", label: "low" },
  { tone: 4, sample: "à", label: "falling" },
  { tone: 5, sample: "a", label: "neutral" },
] as const;

export function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">HSK Journey</h1>
        <p className="app-subtitle">Chapter 1 · Beijing, first sounds</p>
      </header>
      <section className="card">
        <p className="muted">Tone colours (the tone mark always stays visible):</p>
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "var(--space-3) 0 0",
            display: "flex",
            gap: "var(--space-4)",
            flexWrap: "wrap",
          }}
        >
          {TONE_LEGEND.map((entry) => (
            <li
              key={entry.tone}
              style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
            >
              <span
                style={{ fontSize: "var(--font-size-pinyin)", color: `var(--tone-${entry.tone})` }}
              >
                {entry.sample}
              </span>
              <span className="muted">{entry.label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
