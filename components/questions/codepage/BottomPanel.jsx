import { BOTTOM_TABS } from './constants'

export default function BottomPanel({
  height,
  activeTab,
  onTabChange,
  testCases,
  testResults,
  running,
  allPassed,
  consoleOutput,
}) {
  const passedCount = testResults.filter(r => r.passed).length

  return (
    <div className="cp-bottom" style={{ height }}>

      {/* Tab bar */}
      <div className="cp-tabbar">
        {BOTTOM_TABS.map(t => {
          let label = t.label
          if (t.id === 'testcases') label += ` (${testCases?.length || 0})`
          if (t.id === 'results' && testResults.length > 0) label += ` (${passedCount}/${testResults.length})`
          return (
            <button
              key={t.id}
              className={`cp-bottom-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => onTabChange(t.id)}
            >
              {label}
            </button>
          )
        })}

        <div style={{ flex: 1 }} />

        {/* Pass/fail summary */}
        {testResults.length > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center',
            padding: '0 14px', fontSize: 12, fontWeight: 600,
            color: allPassed ? 'var(--green)' : 'var(--red)',
          }}>
            {allPassed ? '✓ All passed' : `✗ ${testResults.length - passedCount} failed`}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="cp-bottom-content">

        {/* ── Test Cases ── */}
        {activeTab === 'testcases' && (
          <div>
            {!testCases?.length ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No test cases defined.</div>
            ) : (
              testCases.map((tc, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <div style={{
                    fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 5,
                    fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em',
                  }}>
                    Case {i + 1}{tc.label && tc.label !== `Test ${i + 1}` ? ` · ${tc.label}` : ''}
                  </div>
                  <div style={{
                    background: 'var(--bg-elevated)', borderRadius: 8,
                    padding: '10px 14px', border: '1px solid var(--border)',
                  }}>
                    {tc.input !== undefined && tc.input !== '' && (
                      <div className="cp-mono">
                        <span style={{ color: 'var(--text-muted)' }}>Input = </span>
                        <span style={{ color: 'var(--text-primary)' }}>{tc.input}</span>
                      </div>
                    )}
                    <div className="cp-mono">
                      <span style={{ color: 'var(--text-muted)' }}>Expected = </span>
                      <span style={{ color: 'var(--green)' }}>[hidden]</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Results ── */}
        {activeTab === 'results' && (
          <div>
            {running && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 13, padding: '14px 0' }}>
                <div className="cp-spinner" /> Running test cases…
              </div>
            )}
            {!running && testResults.length === 0 && (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '14px 0' }}>
                Press <span className="cp-kbd">Ctrl + Enter</span> or click Run to execute.
              </div>
            )}
            {!running && testResults.length > 0 && (
              <>
                <div className={`cp-verdict ${allPassed ? 'cp-verdict-pass' : 'cp-verdict-fail'}`}>
                  <span style={{ fontSize: 18 }}>{allPassed ? '🎉' : '💡'}</span>
                  {allPassed
                    ? `All ${testResults.length} test cases passed!`
                    : `${passedCount} / ${testResults.length} test cases passed`}
                </div>
                {testResults.map((tc, i) => (
                  <div key={i} className={`tc-card ${tc.passed ? 'tc-pass' : 'tc-fail'}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: tc.passed ? 0 : 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: tc.passed ? 'var(--green)' : 'var(--red)' }}>
                        {tc.passed ? '✓ Passed' : '✗ Failed'}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tc.label}</span>
                    </div>
                    {!tc.passed && (
                      <div className="cp-mono" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {tc.input !== undefined && tc.input !== '' && (
                          <div><span style={{ color: 'var(--text-muted)' }}>Input:    </span>{tc.input}</div>
                        )}
                        <div><span style={{ color: 'var(--text-muted)' }}>Expected: </span><span style={{ color: 'var(--green)' }}>{tc.expected}</span></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Got:      </span><span style={{ color: 'var(--red)' }}>{tc.actual || tc.error || '(no output)'}</span></div>
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ── Console ── */}
        {activeTab === 'console' && (
          <div>
            {!consoleOutput ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                Console output appears here after running.
              </div>
            ) : (
              <pre className="cp-mono" style={{ color: 'var(--text-secondary)', margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                {consoleOutput}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
