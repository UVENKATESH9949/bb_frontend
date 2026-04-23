import styles from './questions.module.css'
import { LETTERS, parseJSON, LANG_COLORS, QuestionMeta } from '../../utils/questionHelpers'

export default function CodeSnippetQuestion({ question, selectedAnswer, onAnswer, onSelect, isMarked, onMark, showResult = false,
}) {
  if (!question) return null

  const type    = (question.type || '').toLowerCase()
  const snippet = question.codeSnippetQuestion || question
  const lang    = (snippet.programmingLanguage || question.codeLanguage || snippet.codeLanguage || 'java').toLowerCase()
  const langStyle = LANG_COLORS[lang] || LANG_COLORS.java
  const options = question.options || []

  const accepted = parseJSON(snippet.acceptedAnswersJson || snippet.acceptedAnswers || '[]', [])

  const sqlTableData = parseJSON(snippet.sqlTableDataJson || snippet.sqlTableData || 'null', null)

  const isFill    = type === 'code_fill'
  const isCodeMCQ = ['code_output', 'sql_output', 'flowchart_mcq'].includes(type)

  const checkFillCorrect = () => {
    if (!selectedAnswer) return false
    return accepted.some(a => a.trim().toLowerCase() === String(selectedAnswer).trim().toLowerCase())
  }

  const getClass = (i) => {
    const base = styles.option
    if (!showResult) return selectedAnswer === i ? `${base} ${styles.optionSelected}` : base
    const isCorrect = options[i]?.isCorrect === true || options[i]?.correct === true
    if (isCorrect) return `${base} ${styles.optionCorrect}`
    if (selectedAnswer === i && !isCorrect) return `${base} ${styles.optionWrong}`
    return base
  }

  const codeSnippet = snippet.codeSnippet || question.codeSnippet || ''
  const sqlQuery    = snippet.sqlQuery    || question.sqlQuery    || ''

  return (
    <div className={styles.wrap}>
      <QuestionMeta
        question={question} isMarked={isMarked} onMark={onMark} styles={styles}
        extraBadge={
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 100,
            border: '1px solid', color: langStyle.color,
            background: langStyle.bg, borderColor: langStyle.color + '40',
          }}>
            {lang.toUpperCase()}
          </span>
        }
      />

      <div className={styles.qText}>{question.questionText || question.question}</div>
      {question.hint && <div className={styles.hint}>💡 {question.hint}</div>}

      {/* Flowchart image */}
      {(question.imageUrl || question.questionImageUrl) && (
        <div className={styles.imgWrap}>
          <img src={question.imageUrl || question.questionImageUrl} alt="Flowchart"
            className={styles.qImg} onError={e => { e.target.style.display = 'none' }} />
        </div>
      )}

      {/* SQL table schema */}
      {question.sqlSchema && (
        <div className={styles.codeBlock} style={{ marginBottom: 10 }}>
          <div className={styles.codeLang}>SCHEMA</div>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, color: '#94a3b8' }}>
            {question.sqlSchema}
          </pre>
        </div>
      )}

      {/* SQL table data */}
      {sqlTableData && (
        <div className={styles.codeBlock} style={{ marginBottom: 10 }}>
          <div className={styles.codeLang}>TABLE</div>
          <pre style={{ margin: 0, fontSize: 12, color: '#94a3b8' }}>
            {JSON.stringify(sqlTableData, null, 2)}
          </pre>
        </div>
      )}

      {/* Code snippet */}
      {codeSnippet && (
        <div className={styles.codeBlock}>
          <div className={styles.codeLang} style={{ color: langStyle.color }}>{lang.toUpperCase()}</div>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {codeSnippet}
          </pre>
        </div>
      )}

      {/* SQL query */}
      {sqlQuery && (
        <div className={styles.codeBlock}>
          <div className={styles.codeLang} style={{ color: LANG_COLORS.sql.color }}>SQL</div>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{sqlQuery}</pre>
        </div>
      )}

      {/* MCQ options (code_output / sql_output / flowchart_mcq) */}
      {(isCodeMCQ || options.length > 0) && (
        <div className={styles.options}>
          {options.map((opt, i) => (
            <button key={i} className={getClass(i)}
              onClick={() => !showResult && (onAnswer || onSelect)(selectedAnswer === i ? null : i)}
              disabled={showResult}>
              <span className={styles.letter}>{LETTERS[i]}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, flex: 1 }}>
                {opt.optionText || opt.text || opt}
              </span>
              {showResult && (opt.isCorrect || opt.correct) && <span>✅</span>}
              {showResult && selectedAnswer === i && !(opt.isCorrect || opt.correct) && <span>❌</span>}
            </button>
          ))}
        </div>
      )}

      {/* Fill input (code_fill) */}
      {isFill && options.length === 0 && (
        <>
          {snippet.blankLineNumber && (
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
              Fill in line {snippet.blankLineNumber}
            </div>
          )}
          <input
            className={`${styles.blankInput} ${showResult ? (checkFillCorrect() ? styles.blankCorrect : styles.blankWrong) : ''}`}
            style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}
            placeholder="Type the missing code..."
            value={selectedAnswer || ''}
            onChange={e => !showResult && onAnswer(e.target.value)}
            disabled={showResult}
          />
          {showResult && accepted.length > 0 && (
            <div className={styles.blankFeedback} style={{ color: checkFillCorrect() ? 'var(--success)' : 'var(--sub)' }}>
              {checkFillCorrect() ? '✅ Correct!' : `Accepted: ${accepted.join(' / ')}`}
            </div>
          )}
        </>
      )}

      {selectedAnswer !== null && selectedAnswer !== undefined && !showResult && (
        <button className={styles.clearBtn} onClick={() => onAnswer(null)}>Clear answer</button>
      )}

      {showResult && question.explanation && (
        <div className={styles.explanation}>📖 {question.explanation}</div>
      )}
    </div>
  )
}