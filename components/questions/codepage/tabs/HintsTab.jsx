export function HintsTab({ hints, hintLevel, onRevealHint, hintLoading }) {
  // hints = array of 3 strings from codingQuestion.hintsJson
  // hintLevel = 0 (none shown), 1, 2, 3
  // onRevealHint = () => setHintLevel(prev => Math.min(3, prev+1))
  const hasHints = hints && hints.length > 0

  return (
    <>
      <div className="cp-section-label">Progressive Hints</div>
      {!hasHints ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No hints available for this problem.</div>
      ) : (
        <>
          {hints.slice(0, hintLevel || 0).map((h, i) => (
            <div key={i} className="cp-hint-box" style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 700, marginBottom: 6 }}>
                HINT {i + 1} {i === 0 ? '(Gentle nudge)' : i === 1 ? '(Stronger hint)' : '(Almost solution)'}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{h}</div>
            </div>
          ))}
          {(hintLevel || 0) < hints.length && (
            <button
              onClick={onRevealHint}
              disabled={hintLoading}
              className="cp-btn cp-btn-hint"
              style={{ marginTop: 6 }}
            >
              {hintLoading ? 'Loading…' : `Reveal Hint ${(hintLevel || 0) + 1} of ${hints.length}`}
            </button>
          )}
          {(hintLevel || 0) >= hints.length && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              All hints revealed. Try submitting now!
            </div>
          )}
        </>
      )}
    </>
  )
}