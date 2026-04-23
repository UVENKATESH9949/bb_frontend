// utils/questionHelpers.js

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export function getDiffClass(level, styles) {
  if (!level) return ''
  const s = String(level).toLowerCase()
  if (s.includes('easy')   || s === 'level_1' || s === 'level_2') return styles.easy
  if (s.includes('medium') || s === 'level_3' || s === 'level_4' || s === 'level_5' || s === 'level_6') return styles.medium
  if (s.includes('hard')   || s === 'level_7' || s === 'level_8') return styles.hard
  return styles.expert
}

export function getDiffLabel(level) {
  if (!level) return ''
  const s = String(level).toLowerCase()
  if (s.includes('easy')   || ['level_1','level_2'].includes(s)) return 'Easy'
  if (s.includes('medium') || ['level_3','level_4','level_5','level_6'].includes(s)) return 'Medium'
  if (s.includes('hard')   || ['level_7','level_8'].includes(s)) return 'Hard'
  return 'Expert'
}

export function parseJSON(str, fallback = []) {
  try { return JSON.parse(str || JSON.stringify(fallback)) } catch { return fallback }
}

export const LANG_COLORS = {
  java:       { color: '#f97316', bg: 'rgba(249,115,22,0.12)'   },
  python:     { color: '#34d399', bg: 'rgba(52,211,153,0.12)'   },
  javascript: { color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'   },
  cpp:        { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)'   },
  c:          { color: '#a78bfa', bg: 'rgba(167,139,250,0.12)'  },
  sql:        { color: '#f87171', bg: 'rgba(248,113,113,0.12)'  },
}

/** Shared meta bar used by every question renderer */
export function QuestionMeta({ question, isMarked, onMark, styles, extraBadge }) {
  return (
    <div className={styles.meta}>
      <span className={`${styles.badge} ${getDiffClass(question.difficulty || question.difficultyLevel, styles)}`}>
        {getDiffLabel(question.difficulty || question.difficultyLevel)}
      </span>
      {extraBadge}
      {question.subject && (
        <span style={{ fontSize: 11, color: '#64748b' }}>
          {question.subject}{question.topic ? ` · ${question.topic}` : ''}
        </span>
      )}
      <span className={styles.marks} style={{ marginLeft: 'auto' }}>
        +{question.marks ?? question.points ?? 4}m&nbsp;/&nbsp;-{question.negativeMarks ?? 1}m
      </span>
      {onMark && (
        <button
          className={`${styles.markBtn} ${isMarked ? styles.markBtnActive : ''}`}
          onClick={onMark}
        >
          {isMarked ? '🔖 Marked' : '🔖 Mark'}
        </button>
      )}
    </div>
  )
}
