export function SubmissionsTab({ submissions }) {
  if (!submissions || submissions.length === 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7, padding: '8px 0' }}>
        No submissions yet. Run your code and submit to see results here.
      </div>
    )
  }
  return (
    <>
      <div className="cp-section-label">Your Submissions ({submissions.length})</div>
      {submissions.map((s, i) => (
        <div key={i} style={{
          background: 'var(--bg-elevated)', borderRadius: 8, padding: '12px 14px',
          border: `1px solid ${s.allPassed ? 'var(--green)' : 'var(--red)'}30`,
          marginBottom: 10,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: s.allPassed ? 'var(--green)' : 'var(--red)' }}>
              {s.allPassed ? '✓ Accepted' : '✗ Wrong Answer'}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {s.language} · {new Date(s.submittedAt || Date.now()).toLocaleTimeString()}
            </span>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {s.passed}/{s.total} test cases passed
          </div>
        </div>
      ))}
    </>
  )
}