/**
 * components/quiz/QuizTimer.jsx
 * Per-question countdown bar shown in practice/quick mode.
 * Used by: pages/quiz/session.js  (only when mode !== 'topic')
 *
 * Props:
 *   timeLimit  — total seconds per question (0 = no timer)
 *   timeLeft   — remaining seconds
 *   timerPct   — percentage remaining (0–100)
 *   timerColor — CSS color string based on urgency
 *   timedOut   — boolean: time ran out
 *   answered   — boolean: question already answered (stops transition)
 */
export default function QuizTimer({ timeLimit, timeLeft, timerPct, timerColor, timedOut, answered }) {
  if (!timeLimit || timeLimit === 0) return null

  return (
    <div style={{
      marginBottom: 16,
      borderRadius: 10,
      padding: timedOut ? '8px 12px' : '6px 0',
      background: timedOut ? 'rgba(255,71,87,.07)' : 'transparent',
      border: timedOut ? '1px solid rgba(255,71,87,.2)' : 'none',
      transition: 'background .3s',
      animation: timedOut ? 'timerPulse 1s ease infinite' : 'none',
    }}>
      {/* Bar */}
      <div style={{
        height: 8,
        background: 'var(--surface)',
        borderRadius: 99,
        overflow: 'hidden',
        marginBottom: 6,
      }}>
        <div style={{
          height: '100%',
          width: `${timerPct}%`,
          background: timerColor,
          borderRadius: 99,
          transition: answered ? 'none' : 'width 1s linear, background .3s',
        }} />
      </div>

      {/* Label */}
      <div style={{
        fontSize: '.78rem',
        fontWeight: 700,
        textAlign: 'right',
        color: timerColor,
        fontVariantNumeric: 'tabular-nums',
        transition: 'color .3s',
      }}>
        {timedOut ? "⏰ Time's up!" : `⏱ ${timeLeft}s`}
      </div>
    </div>
  )
}
