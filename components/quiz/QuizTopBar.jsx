import styles from './quiz.module.css'

/**
 * QuizTopBar
 * Sticky top bar: mock title, Q counter, progress bar, timer, mark button.
 * Used by: pages/mock/[sessionId].js
 */
export default function QuizTopBar({
  currentIdx,
  total,
  timer,
  isWarning,
  isDanger,
  isMarked,
  onMark,
  mockTitle = 'Mock Quiz',
}) {
  const progress = total > 0 ? ((currentIdx + 1) / total) * 100 : 0

  return (
    <div className={styles.topBar}>
      <div className={styles.topLeft}>
        <div className={styles.mockTitle}>{mockTitle}</div>
        <div className={styles.qCounter}>
          Q {currentIdx + 1} <span style={{ fontWeight: 400, color: 'var(--muted)' }}>/ {total}</span>
        </div>
      </div>

      <div className={styles.progressWrap}>
        <div className={styles.progressBg}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className={styles.topRight}>
        <div
          className={`${styles.timerBox} ${isDanger ? styles.timerDanger : isWarning ? styles.timerWarn : ''}`}
        >
          ⏱ {timer}
        </div>
        <button
          className={`${styles.markBtn} ${isMarked ? styles.markBtnActive : ''}`}
          onClick={onMark}
          title="Mark for review"
        >
          {isMarked ? '🔖 Marked' : '🏳 Mark'}
        </button>
      </div>
    </div>
  )
}
