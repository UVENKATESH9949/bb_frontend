/**
 * components/quiz/QuizHeader.jsx
 * Top strip: progress bar, question counter, score, streak.
 * Used by: pages/quiz/session.js
 */
export default function QuizHeader({ progress, currentIdx, total, sessionScore, streak }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', marginBottom: 4 }}>
      {/* Progress bar */}
      <div style={{ flex: 1, height: 6, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, var(--accent), #34d399)',
          borderRadius: 99,
          transition: 'width .4s ease',
        }} />
      </div>

      {/* Counter */}
      <div style={{ fontSize: '.82rem', color: 'var(--muted)', whiteSpace: 'nowrap', fontWeight: 600 }}>
        {currentIdx + 1} / {total}
      </div>

      {/* Score */}
      <div style={{ fontSize: '.82rem', fontWeight: 800, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
        ⚡ {sessionScore}
      </div>

      {/* Streak — only show when > 1 */}
      {streak > 1 && (
        <div style={{ fontSize: '.82rem', fontWeight: 800, color: '#f5a623', whiteSpace: 'nowrap' }}>
          🔥 {streak}x
        </div>
      )}
    </div>
  )
}
