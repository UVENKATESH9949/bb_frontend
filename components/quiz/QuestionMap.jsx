import styles from './quiz.module.css'

/**
 * QuestionMap
 * Slide-up drawer showing the question palette (answered/marked/current/pending).
 * Used by: pages/mock/[sessionId].js
 */
export default function QuestionMap({ questions, currentIdx, hasAnswer, marked, onJump, onClose }) {
  const answeredCount = questions.filter(q => hasAnswer(q.id)).length
  const markedCount   = Object.values(marked).filter(Boolean).length
  const pendingCount  = questions.filter(q => !hasAnswer(q.id)).length

  return (
    <div className={styles.mapOverlay} onClick={onClose}>
      <div className={styles.mapPanel} onClick={e => e.stopPropagation()}>

        <div className={styles.mapHeader}>
          <span className={styles.mapTitle}>📋 Question Navigator</span>
          <button className={styles.mapClose} onClick={onClose}>✕</button>
        </div>

        <div className={styles.mapLegend}>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendAnswered}`} /> Answered
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendMarked}`} /> Marked
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendCurrent}`} /> Current
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendUnanswered}`} /> Not Answered
          </span>
        </div>

        <div className={styles.mapGrid}>
          {questions.map((q, i) => {
            const answered  = hasAnswer(q.id)
            const isMarked  = marked[q.id]
            const isCurrent = i === currentIdx
            let cls = styles.mapDot
            if (isCurrent)      cls += ` ${styles.mapDotCurrent}`
            else if (isMarked)  cls += ` ${styles.mapDotMarked}`
            else if (answered)  cls += ` ${styles.mapDotAnswered}`
            return (
              <button key={q.id} className={cls} onClick={() => { onJump(i); onClose() }}>
                {i + 1}
              </button>
            )
          })}
        </div>

        <div className={styles.mapStats}>
          <div className={styles.mapStat}>
            <span className={styles.mapStatVal} style={{ color: 'var(--success)' }}>
              {answeredCount}
            </span>
            <span className={styles.mapStatLbl}>Answered</span>
          </div>
          <div className={styles.mapStat}>
            <span className={styles.mapStatVal} style={{ color: 'var(--warn)' }}>
              {markedCount}
            </span>
            <span className={styles.mapStatLbl}>Marked</span>
          </div>
          <div className={styles.mapStat}>
            <span className={styles.mapStatVal} style={{ color: 'var(--fail)' }}>
              {pendingCount}
            </span>
            <span className={styles.mapStatLbl}>Pending</span>
          </div>
        </div>

      </div>
    </div>
  )
}
