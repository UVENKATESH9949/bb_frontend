import styles from './questions.module.css'
import { LETTERS, QuestionMeta } from '../../utils/questionHelpers'

export default function WritingQuestion({
  question, selectedAnswer, onAnswer, isMarked, onMark,
  showResult = false, isReading = false,
}) {
  if (!question) return null

  const type = (question.type || '').toLowerCase()
  const isCloze = type === 'cloze_test'

  const minWords = question.writingQuestion?.minWords || 0
  const maxWords = question.writingQuestion?.maxWords || 0
const answer = String(selectedAnswer ?? '')
const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0
  const overLimit  = maxWords > 0 && wordCount > maxWords
  const underLimit = minWords > 0 && wordCount < minWords

  // ── Cloze Test: passage with inline blanks ──
  if (isCloze) {
    const passage = question.passageText || ''
    const blanks  = question.fillBlankAnswers || []
    const answers = Array.isArray(selectedAnswer) ? selectedAnswer : new Array(blanks.length).fill('')

    const handleCloze = (i, val) => {
      const next = [...answers]
      next[i] = val
      onAnswer(next)
    }

    const checkCorrect = (i) => {
      const b = blanks[i]
      const u = String(answers[i] || '').trim().toLowerCase()
      if (!b || !u) return null
      return b.caseSensitive ? u === b.correctAnswer.trim() : u === b.correctAnswer.trim().toLowerCase()
    }

    let blankIdx = 0
    const parts = passage.split('_____')
    const rendered = parts.reduce((acc, part, i) => {
      acc.push(<span key={`p${i}`}>{part}</span>)
      if (i < parts.length - 1) {
        const idx = blankIdx++
        const isOk = showResult ? checkCorrect(idx) : null
        acc.push(
          <span key={`b${idx}`} className={styles.clozeInline}>
            <input
              className={`${styles.clozeInput} ${showResult ? (isOk ? 'correct' : 'wrong') : ''}`}
              value={answers[idx] || ''}
              onChange={e => !showResult && handleCloze(idx, e.target.value)}
              disabled={showResult}
              placeholder={`Blank ${idx + 1}`}
            />
            {showResult && isOk === false && (
              <div style={{ fontSize: 11, color: 'var(--sub)', display: 'block' }}>
                → {blanks[idx]?.correctAnswer}
              </div>
            )}
          </span>
        )
      }
      return acc
    }, [])

    return (
      <div className={styles.wrap}>
        <QuestionMeta
          question={question} isMarked={isMarked} onMark={onMark} styles={styles}
          extraBadge={<span className={`${styles.badge} ${styles.typeBadge}`}>CLOZE TEST</span>}
        />
        <div className={styles.qText}>{question.questionText || question.question}</div>
        {question.hint && <div className={styles.hint}>💡 {question.hint}</div>}
        <div className={styles.passage} style={{ lineHeight: 2 }}>{rendered}</div>
        {showResult && question.explanation && (
          <div className={styles.explanation}>📖 {question.explanation}</div>
        )}
      </div>
    )
  }

  // ── Reading Comprehension: passage + MCQ options ──
  if (isReading) {
    const options = question.options || []
    const correctIdx = question.correctOptions?.[0] ?? options.findIndex(o => o.isCorrect || o.correct)

    const getClass = (i) => {
      const base = styles.option
      if (!showResult) return selectedAnswer === i ? `${base} ${styles.optionSelected}` : base
      if (i === correctIdx) return `${base} ${styles.optionCorrect}`
      if (i === selectedAnswer && i !== correctIdx) return `${base} ${styles.optionWrong}`
      return base
    }

    return (
      <div className={styles.wrap}>
        <QuestionMeta
          question={question} isMarked={isMarked} onMark={onMark} styles={styles}
          extraBadge={<span className={`${styles.badge} ${styles.typeBadge}`}>READING COMPREHENSION</span>}
        />
        {question.passageText && <div className={styles.passage}>{question.passageText}</div>}
        <div className={styles.qText}>{question.questionText || question.question}</div>
        {question.hint && <div className={styles.hint}>💡 {question.hint}</div>}
        <div className={styles.options}>
          {options.map((opt, i) => (
            <button key={i} className={getClass(i)}
              onClick={() => !showResult && onAnswer(selectedAnswer === i ? null : i)}
              disabled={showResult}>
              <span className={styles.letter}>{LETTERS[i]}</span>
              <span style={{ flex: 1 }}>{opt.optionText || opt.text || opt}</span>
            </button>
          ))}
        </div>
        {selectedAnswer !== null && selectedAnswer !== undefined && !showResult && (
          <button className={styles.clearBtn} onClick={() => onAnswer(null)}>Clear selection</button>
        )}
        {showResult && question.explanation && (
          <div className={styles.explanation}>📖 {question.explanation}</div>
        )}
      </div>
    )
  }

  // ── Free Writing ──
  return (
    <div className={styles.wrap}>
      <QuestionMeta
        question={question} isMarked={isMarked} onMark={onMark} styles={styles}
        extraBadge={<span className={`${styles.badge} ${styles.typeBadge}`}>WRITING</span>}
      />
      <div className={styles.qText}>{question.questionText || question.question}</div>
      {question.hint && <div className={styles.hint}>💡 {question.hint}</div>}

      {(minWords > 0 || maxWords > 0) && (
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>
          {minWords > 0 && `Min ${minWords} words`}
          {minWords > 0 && maxWords > 0 && ' · '}
          {maxWords > 0 && `Max ${maxWords} words`}
        </div>
      )}

      <textarea
        className={styles.writingArea}
        placeholder="Write your answer here..."
        value={selectedAnswer || ''}
        onChange={e => !showResult && onAnswer(e.target.value)}
        disabled={showResult}
        rows={6}
      />
      <div className={`${styles.wordCount} ${overLimit || underLimit ? styles.wordCountWarn : ''}`}>
        {wordCount} word{wordCount !== 1 ? 's' : ''}
        {underLimit && ` (need ${minWords - wordCount} more)`}
        {overLimit  && ` (${wordCount - maxWords} over limit)`}
      </div>

      {showResult && question.modelAnswer && (
        <div style={{
          background: 'rgba(99,102,241,.07)', border: '1px solid rgba(99,102,241,.2)',
          borderRadius: 10, padding: '12px 14px', fontSize: 13,
          color: '#a5b4fc', marginBottom: 12, lineHeight: 1.7,
        }}>
          📝 Model answer: {question.modelAnswer}
        </div>
      )}
      {showResult && question.explanation && (
        <div className={styles.explanation}>📖 {question.explanation}</div>
      )}
    </div>
  )
}