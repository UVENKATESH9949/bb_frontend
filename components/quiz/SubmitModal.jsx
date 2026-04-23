import styles from './quiz.module.css'

/**
 * SubmitModal
 * Confirmation dialog before final quiz submission.
 * Used by: pages/mock/[sessionId].js
 */
export default function SubmitModal({ answeredCount, markedCount, unanswered, total, onConfirm, onCancel }) {
  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modal}>
        <div className={styles.modalIcon}>📋</div>
        <div className={styles.modalTitle}>Submit Quiz?</div>
        <div className={styles.modalBody}>
          Review your answers before submitting. This action cannot be undone.
        </div>

        <div className={styles.modalStats}>
          <div className={styles.modalStat}>
            <div className={styles.modalStatV} style={{ color: 'var(--success)' }}>{answeredCount}</div>
            <div className={styles.modalStatL}>Answered</div>
          </div>
          <div className={styles.modalStat}>
            <div className={styles.modalStatV} style={{ color: 'var(--warn)' }}>{markedCount}</div>
            <div className={styles.modalStatL}>Marked</div>
          </div>
          <div className={styles.modalStat}>
            <div className={styles.modalStatV} style={{ color: 'var(--fail)' }}>{unanswered}</div>
            <div className={styles.modalStatL}>Unanswered</div>
          </div>
          <div className={styles.modalStat}>
            <div className={styles.modalStatV} style={{ color: 'var(--sub)' }}>{total}</div>
            <div className={styles.modalStatL}>Total</div>
          </div>
        </div>

        {unanswered > 0 && (
          <div style={{
            background: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.2)',
            borderRadius: 10, padding: '10px 14px', fontSize: 13,
            color: '#fca5a5', marginBottom: 20, lineHeight: 1.5,
          }}>
            ⚠️ You have <strong>{unanswered}</strong> unanswered question{unanswered > 1 ? 's' : ''}.
          </div>
        )}

        <div className={styles.modalBtns}>
          <button className={styles.modalCancelBtn} onClick={onCancel}>Keep Going</button>
          <button className={styles.modalSubmitBtn} onClick={onConfirm}>Submit Now</button>
        </div>
      </div>
    </div>
  )
}
