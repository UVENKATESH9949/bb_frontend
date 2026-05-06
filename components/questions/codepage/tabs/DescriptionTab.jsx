import { DIFFICULTY_STYLE } from '../constants'

export default function DescriptionTab({ question, testResults, submissions }) {
  const diff      = question?.difficulty || 'Medium'
  const diffStyle = DIFFICULTY_STYLE[diff] || DIFFICULTY_STYLE.Medium
  const passedCount = testResults.filter(r => r.passed).length

  return (
    <>
      <div className="cp-problem-title">{question?.question}</div>

      {/* Tags */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <span className="cp-badge" style={{ background: diffStyle.bg, color: diffStyle.color, border: `1px solid ${diffStyle.border}` }}>
          {diff}
        </span>
        {question?.codeLanguage && <span className="cp-pill">{question.codeLanguage}</span>}
        {question?.testCases?.length > 0 && (
          <span className="cp-pill">📋 {question.testCases.length} test cases</span>
        )}
        {question?.points && (
          <span className="cp-pill" style={{ color: '#bf5af2', borderColor: '#bf5af230', background: '#bf5af210' }}>
            ⚡ {question.points} pts
          </span>
        )}
        {question?.type === 'code_debug' && (
          <span className="cp-pill" style={{ color: 'var(--red)', borderColor: '#ff4d6a30', background: '#ff4d6a10' }}>
            🐛 Debug
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="cp-stats">
        <div className="cp-stat-card">
          <div className="cp-stat-val" style={{ color: 'var(--green)' }}>
            {testResults.length > 0 ? `${passedCount}/${testResults.length}` : '--'}
          </div>
          <div className="cp-stat-lbl">Passed</div>
        </div>
        <div className="cp-stat-card">
          <div className="cp-stat-val">10s</div>
          <div className="cp-stat-lbl">Time limit</div>
        </div>
        <div className="cp-stat-card">
          <div className="cp-stat-val">{submissions.length}</div>
          <div className="cp-stat-lbl">Attempts</div>
        </div>
      </div>

      {/* Body */}
      <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.85, marginBottom: 18 }}>
        Write a correct solution for the problem. Your code must pass all test cases.
      </div>

      {/* Debug snippet */}
      {question?.type === 'code_debug' && question?.codeSnippet && (
        <>
          <div className="cp-section-label">Buggy code to fix</div>
          <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, overflow: 'auto', maxHeight: 200, border: '1px solid #ff4d6a30', marginBottom: 18 }}>
            <pre style={{ margin: 0, padding: '14px 16px', fontFamily: 'var(--font-code)', fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {question.codeSnippet}
            </pre>
          </div>
        </>
      )}

      {/* Examples */}
      {question?.testCases?.length > 0 && (
        <>
          <div className="cp-section-label">Examples</div>
          {question.testCases.slice(0, 3).map((tc, i) => (
            <div key={i} className="cp-example">
              <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.08em' }}>
                Example {i + 1}
              </div>
              {tc.input !== undefined && tc.input !== '' && (
                <div style={{ marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Input</span>
                  <span style={{ color: 'var(--text-primary)', marginLeft: 10 }}>{tc.input}</span>
                </div>
              )}
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Output</span>
                <span style={{ color: 'var(--green)', marginLeft: 10 }}>[run to reveal]</span>
              </div>
              {tc.label && tc.label !== `Test ${i + 1}` && (
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent)', opacity: .8 }}>
                  📝 {tc.label}
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {/* Constraints */}
      <div className="cp-section-label">Constraints</div>
      <div className="cp-constraint">Solution must pass all test cases</div>
      <div className="cp-constraint">Time limit: 10 seconds per test case</div>
      {question?.codeLanguage && (
        <div className="cp-constraint">Default language: {question.codeLanguage}</div>
      )}
      {question?.explanation && (
        <>
          <div className="cp-section-label">Notes</div>
          <div className="cp-constraint" style={{ color: 'var(--text-secondary)' }}>{question.explanation}</div>
        </>
      )}
    </>
  )
}