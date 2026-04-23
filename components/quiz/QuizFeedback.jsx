/**
 * components/quiz/QuizFeedback.jsx
 * Per-answer feedback bar + Next / Skip / Previous buttons.
 * Used by: pages/quiz/session.js
 *
 * Props:
 *   answered    — boolean
 *   result      — { isCorrect, correctDisplay, explanation }
 *   timedOut    — boolean
 *   currentQ    — the question object (needs .points)
 *   streakRef   — ref to current streak count
 *   hintVisible — boolean (for point penalty display)
 *   currentIdx  — number
 *   total       — number
 *   onNext      — () => void
 *   onSkip      — () => void
 *   onPrevious  — () => void
 */
import styles from './quizpage.module.css'

export default function QuizFeedback({
  answered, result, timedOut, currentQ, streakRef,
  hintVisible, currentIdx, total, onNext, onSkip, onPrevious,
}) {
  const points   = currentQ?.points ?? currentQ?.marks ?? 4
  const streak   = streakRef?.current ?? 0
  const penalty  = hintVisible ? Math.floor(points * 0.5) : 0
  const bonus    = streak > 1 ? (streak - 1) * 10 : 0
  const earned   = Math.max(0, points - penalty + bonus)

  return (
    <>
      {/* Feedback bar — shown after answering */}
      {answered && result && (
        <div
          className={`${styles.feedback} ${result.isCorrect ? styles.feedOk : styles.feedBad}`}
          style={{ animation: 'fadeUp .3s ease' }}
        >
          <div className={styles.feedLine}>
            {timedOut
              ? `⏰ Time's up! Correct: ${result.correctDisplay}`
              : result.isCorrect
              ? `✅ Correct! ${streak > 1 ? `🔥 ${streak}x streak!` : ''} +${earned} pts${hintVisible ? ' (hint penalty)' : ''}`
              : `❌ Incorrect. Correct: ${result.correctDisplay}`
            }
          </div>

          {result.explanation && (
            <div className={styles.explanationBox}>
              <span className={styles.explanationLabel}>💡 Explanation</span>
              <span className={styles.explanationText}>{result.explanation}</span>
            </div>
          )}
        </div>
      )}

      {/* Next button — shown after answering */}
      {answered && (
  <button
    className={styles.nextBtn}
    onClick={onNext}
    style={{
      animation: 'fadeUp .3s ease',
      display: 'block',
      width: '100%',
      padding: '14px',
      marginTop: '16px',
      background: 'var(--accent)',
      color: '#fff',
      border: 'none',
      borderRadius: '14px',
      fontSize: '15px',
      fontWeight: '700',
      cursor: 'pointer',
      zIndex: 10,
    }}
  >
          {currentIdx >= total - 1 ? '🏆 See Results' : 'Next Question →'}
        </button>
      )}

      {/* Skip / Previous — shown before answering */}
      {!answered && (
        <div style={{ display: 'flex', gap: 10 }}>
          {currentIdx > 0 && (
            <button className={styles.skipBtn} onClick={onPrevious}>← Previous</button>
          )}
          <button className={styles.skipBtn} onClick={onSkip}>Skip →</button>
        </div>
      )}
    </>
  )
}
