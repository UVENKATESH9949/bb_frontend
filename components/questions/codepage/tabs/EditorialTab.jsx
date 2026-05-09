export function EditorialTab({ submitted, explanation }) {
  if (!submitted) {
    return (
      <div style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7 }}>
        🔒 Editorial unlocks after you submit your solution.
      </div>
    )
  }
  if (!explanation) {
    return <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No editorial available.</div>
  }
  return (
    <>
      {explanation.whatIsAsked && (
        <>
          <div className="cp-section-label">What is asked</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14 }}>{explanation.whatIsAsked}</div>
        </>
      )}
      {explanation.whatIsGiven && (
        <>
          <div className="cp-section-label">What is given</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14 }}>{explanation.whatIsGiven}</div>
        </>
      )}
      {explanation.whatApproach && (
        <>
          <div className="cp-section-label">Approach</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14 }}>{explanation.whatApproach}</div>
        </>
      )}
      {explanation.howToSolve && (
        <>
          <div className="cp-section-label">Solution</div>
          <pre style={{ fontFamily: 'var(--font-code)', fontSize: 12.5, color: 'var(--text-secondary)', background: 'var(--bg-elevated)', borderRadius: 8, padding: '12px 14px', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
            {explanation.howToSolve}
          </pre>
        </>
      )}
      {explanation.methods?.length > 0 && (
        <>
          <div className="cp-section-label">Methods</div>
          {explanation.methods.map((m, i) => (
            <div key={i} style={{ marginBottom: 16, background: 'var(--bg-elevated)', borderRadius: 8, padding: '12px 14px', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', marginBottom: 6 }}>Method {i + 1}: {m.title}</div>
              <pre style={{ fontFamily: 'var(--font-code)', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: 0 }}>{m.description}</pre>
            </div>
          ))}
        </>
      )}
    </>
  )
}