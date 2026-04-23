import { DIFFICULTY_STYLE } from '../constants'

export default function TopBar({
  question,
  timeLeft,
  formatTime,
  running,
  submitting,
  submitted,
  hintLoading,
  fullscreen,
  onBack,
  onRun,
  onSubmit,
  onHint,
  onToggleFullscreen,
  onShowShortcuts,
}) {
  const diff      = question?.difficulty || 'Medium'
  const diffStyle = DIFFICULTY_STYLE[diff] || DIFFICULTY_STYLE.Medium
  const isWarn    = timeLeft < 300 && timeLeft > 0

  return (
    <div className="cp-topbar">
      {/* Back */}
      <button onClick={onBack} className="cp-btn cp-btn-ghost" style={{ padding: '5px 10px' }}>
        ← Back
      </button>

      <div className="cp-sep" />

      {/* Problem title */}
      <div style={{
        fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)',
        flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {question?.question
          ? question.question.substring(0, 55) + (question.question.length > 55 ? '…' : '')
          : 'Code Challenge'}
      </div>

      {/* Difficulty badge */}
      <span
        className="cp-badge"
        style={{ background: diffStyle.bg, color: diffStyle.color, border: `1px solid ${diffStyle.border}` }}
      >
        {diff}
      </span>

      {/* Debug badge */}
      {question?.type === 'code_debug' && (
        <span className="cp-pill" style={{ color: 'var(--red)', borderColor: '#ff4d6a30', background: '#ff4d6a10' }}>
          🐛 Debug
        </span>
      )}

      <div className="cp-sep" />

      {/* Timer */}
      <div className={`cp-timer ${isWarn ? 'warn' : ''}`}>
        ⏱ {formatTime(timeLeft)}
      </div>

      <div className="cp-sep" />

      {/* Hint */}
      <button
        onClick={onHint}
        disabled={hintLoading}
        className="cp-btn cp-btn-hint"
        data-tooltip="Get AI hint"
      >
        {hintLoading
          ? <><div className="cp-spinner" style={{ borderTopColor: 'var(--accent)' }} /> Thinking…</>
          : '✦ Hint'}
      </button>

      {/* Run */}
      <button
        onClick={onRun}
        disabled={running || submitting}
        className={`cp-btn cp-btn-run ${running ? 'running' : ''}`}
        data-tooltip="Ctrl + Enter"
      >
        {running
          ? <><div className="cp-spinner" /> Running…</>
          : '▶ Run'}
      </button>

      {/* Submit */}
      <button
        onClick={onSubmit}
        disabled={running || submitting || submitted}
        className="cp-btn cp-btn-submit"
        data-tooltip="Ctrl + Shift + Enter"
      >
        {submitting ? 'Submitting…' : submitted ? '✓ Submitted' : 'Submit'}
      </button>

      <div className="cp-sep" />

      {/* Shortcuts */}
      <button
        onClick={onShowShortcuts}
        className="cp-btn cp-btn-ghost"
        style={{ padding: '5px 10px', fontSize: 15 }}
        data-tooltip="Keyboard shortcuts"
      >
        ⌨️
      </button>

      {/* Fullscreen */}
      <button
        onClick={onToggleFullscreen}
        className="cp-btn cp-btn-ghost"
        style={{ padding: '5px 10px', fontSize: 14 }}
        data-tooltip={fullscreen ? 'Exit fullscreen (F11)' : 'Fullscreen (F11)'}
      >
        {fullscreen ? '⊡' : '⛶'}
      </button>
    </div>
  )
}