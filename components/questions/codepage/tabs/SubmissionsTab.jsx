export function SubmissionsTab({ hintText, hintLoading }) {
  return (
    <>
      <div className="cp-section-label">AI Hint</div>
      {hintLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', color: 'var(--text-secondary)', fontSize: 13 }}>
          <div className="cp-ai-dots"><span /><span /><span /></div>
          Generating hint…
        </div>
      )}
      {hintText && !hintLoading && (
        <div className="cp-hint-box">
          <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, marginBottom: 8 }}>
            ✦ AI HINT
          </div>
          {hintText}
        </div>
      )}
      {!hintText && !hintLoading && (
        <div style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7 }}>
          Click <strong style={{ color: 'var(--accent)' }}>✦ Hint</strong> in the toolbar to get an AI-generated hint.
        </div>
      )}
    </>
  )
}