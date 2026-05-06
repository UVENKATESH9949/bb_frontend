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
  const isCodingWorkspace = ['code_write', 'code_debug'].includes(type)
  const starterCode = question.starterCode?.[lang.toUpperCase()]
    || question.starterCode?.[lang]
    || question.codeSnippet
    || ''
  const codeAnswer = selectedAnswer ?? starterCode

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

  const sampleCases = (question.testCases || []).filter(tc => !tc.isHidden)
  const hiddenCount = (question.testCases || []).filter(tc => tc.isHidden).length
  const hints = question.hints || (question.hint ? [question.hint] : [])
  const languageLabel = (lang || 'java').toUpperCase()

  if (isCodingWorkspace) {
    return (
      <div className={styles.codingShell}>
        <div className={styles.codingTopStrip}>
          <div className={styles.codingTopLeft}>
            <span className={styles.codingProblemNo}>Coding Question</span>
            <span className={styles.codingTitle}>{question.topic || question.subject || 'Programming'}</span>
          </div>
          <div className={styles.codingTopRight}>
            <span className={styles.codingChip}>{languageLabel}</span>
            {question.difficulty && <span className={styles.codingChip}>{question.difficulty}</span>}
            {question.points && <span className={styles.codingChip}>{question.points} Mark</span>}
            {type === 'code_debug' && <span className={styles.codingChipDanger}>Debug</span>}
          </div>
        </div>

        <div className={styles.codingGrid}>
          <section className={styles.codingProblemPane}>
            <div className={styles.codingPaneHeader}>
              <button className={styles.codingTabActive}>Description</button>
              <button className={styles.codingTab}>Constraints</button>
              <button className={styles.codingTab}>Hints</button>
            </div>

            <div className={styles.codingScroll}>
              <h2 className={styles.codingQuestionTitle}>
                {question.questionText || question.question || 'Solve the coding problem'}
              </h2>

              {question.realWorldContext && (
                <div className={styles.codingCallout}>
                  <strong>Business Context</strong>
                  <span>{question.realWorldContext}</span>
                </div>
              )}

              {question.problemStatement && question.problemStatement !== question.questionText && (
                <div className={styles.codingSection}>
                  <h3>Problem Statement</h3>
                  <p>{question.problemStatement}</p>
                </div>
              )}

              {question.inputFormat && (
                <div className={styles.codingSection}>
                  <h3>Input Format</h3>
                  <pre>{question.inputFormat}</pre>
                </div>
              )}

              {question.outputFormat && (
                <div className={styles.codingSection}>
                  <h3>Output Format</h3>
                  <pre>{question.outputFormat}</pre>
                </div>
              )}

              {question.constraints && (
                <div className={styles.codingSection}>
                  <h3>Constraints</h3>
                  <pre>{question.constraints}</pre>
                </div>
              )}

              {(question.expectedTimeComplexity || question.expectedSpaceComplexity) && (
                <div className={styles.codingComplexityGrid}>
                  {question.expectedTimeComplexity && (
                    <div>
                      <span>Expected Time</span>
                      <strong>{question.expectedTimeComplexity}</strong>
                    </div>
                  )}
                  {question.expectedSpaceComplexity && (
                    <div>
                      <span>Expected Space</span>
                      <strong>{question.expectedSpaceComplexity}</strong>
                    </div>
                  )}
                </div>
              )}

              {sampleCases.length > 0 && (
                <div className={styles.codingSection}>
                  <h3>Sample Test Cases</h3>
                  {sampleCases.slice(0, 4).map((tc, i) => (
                    <div key={tc.id || i} className={styles.codingSample}>
                      <div className={styles.codingSampleHead}>
                        <span>Sample {i + 1}</span>
                        {tc.isEdgeCase && <em>Edge case</em>}
                      </div>
                      <div className={styles.codingIOGrid}>
                        <div>
                          <label>Input</label>
                          <pre>{tc.input || '-'}</pre>
                        </div>
                        <div>
                          <label>Expected Output</label>
                          <pre>{tc.expectedOutput || '(empty output)'}</pre>
                        </div>
                      </div>
                      {tc.explanation && <p>{tc.explanation}</p>}
                    </div>
                  ))}
                </div>
              )}

              {type === 'code_debug' && (question.bugDescription || codeSnippet) && (
                <div className={styles.codingSection}>
                  <h3>Debug Task</h3>
                  {question.bugDescription && <p>{question.bugDescription}</p>}
                  {codeSnippet && <pre>{codeSnippet}</pre>}
                </div>
              )}

              {hints.length > 0 && (
                <div className={styles.codingSection}>
                  <h3>Hints</h3>
                  <ul className={styles.codingList}>
                    {hints.map((hint, i) => <li key={i}>{hint}</li>)}
                  </ul>
                </div>
              )}

              {question.companyTags?.length > 0 && (
                <div className={styles.codingTags}>
                  {question.companyTags.map(tag => <span key={tag}>{tag}</span>)}
                </div>
              )}
            </div>
          </section>

          <section className={styles.codingEditorPane}>
            <div className={styles.codingEditorToolbar}>
              <div className={styles.codingSelectGroup}>
                <label>Language</label>
                <select value={lang} disabled>
                  <option>{languageLabel}</option>
                </select>
              </div>
              <div className={styles.codingToolbarBtns}>
                <button type="button" className={styles.codingGhostBtn}>Reset Code</button>
                <button type="button" className={styles.codingRunBtn}>Run Code</button>
                <button type="button" className={styles.codingSubmitBtn}>Submit Code</button>
              </div>
            </div>

            <div className={styles.codingEditorFrame}>
              <div className={styles.codingEditorGutter}>
                {Array.from({ length: Math.max(18, String(codeAnswer).split('\n').length) }).map((_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </div>
              <textarea
                value={codeAnswer}
                onChange={e => !showResult && onAnswer(e.target.value)}
                disabled={showResult}
                spellCheck={false}
                className={styles.codingEditor}
              />
            </div>

            <div className={styles.codingBottomPanel}>
              <div className={styles.codingBottomTabs}>
                <button className={styles.codingBottomActive}>Test Cases</button>
                <button>Result</button>
                <button>Console</button>
              </div>
              <div className={styles.codingCaseStrip}>
                {sampleCases.slice(0, 3).map((tc, i) => (
                  <div key={tc.id || i} className={styles.codingCaseCard}>
                    <span>Case {i + 1}</span>
                    <strong>{tc.input ? tc.input.split('\n')[0] : 'Custom input'}</strong>
                  </div>
                ))}
                {hiddenCount > 0 && (
                  <div className={styles.codingCaseCard}>
                    <span>Hidden</span>
                    <strong>{hiddenCount} locked case{hiddenCount > 1 ? 's' : ''}</strong>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    )
  }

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

      {/* Enterprise coding workspace (code_write / code_debug) */}
      {isCodingWorkspace && (
        <div className={styles.codeWorkspace || ''} style={{ display: 'grid', gap: 14 }}>
          {question.problemStatement && question.problemStatement !== question.questionText && (
            <div style={{ fontSize: 14, color: 'var(--sub)', lineHeight: 1.75 }}>
              {question.problemStatement}
            </div>
          )}

          {(question.inputFormat || question.outputFormat || question.constraints) && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 10,
            }}>
              {question.inputFormat && (
                <div className={styles.codeBlock}>
                  <div className={styles.codeLang}>INPUT</div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{question.inputFormat}</pre>
                </div>
              )}
              {question.outputFormat && (
                <div className={styles.codeBlock}>
                  <div className={styles.codeLang}>OUTPUT</div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{question.outputFormat}</pre>
                </div>
              )}
              {question.constraints && (
                <div className={styles.codeBlock}>
                  <div className={styles.codeLang}>CONSTRAINTS</div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{question.constraints}</pre>
                </div>
              )}
            </div>
          )}

          {question.realWorldContext && (
            <div className={styles.hint}>
              Business context: {question.realWorldContext}
            </div>
          )}

          {question.testCases?.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>
                Sample test cases
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {question.testCases.filter(tc => !tc.isHidden).slice(0, 3).map((tc, i) => (
                  <div key={tc.id || i} className={styles.codeBlock}>
                    <div className={styles.codeLang}>CASE {i + 1}</div>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
{`Input:
${tc.input || '-'}

Expected output:
${tc.expectedOutput || '(empty)'}
${tc.explanation ? `\n\nExplanation:\n${tc.explanation}` : ''}`}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}

          {question.bugDescription && (
            <div style={{
              padding: '11px 14px',
              borderRadius: 10,
              border: '1px solid rgba(239, 68, 68, .25)',
              background: 'rgba(239, 68, 68, .08)',
              color: '#fca5a5',
              fontSize: 13,
              lineHeight: 1.6,
            }}>
              Debug target: {question.bugDescription}
            </div>
          )}

          <div className={styles.codeBlock} style={{ padding: 0, overflow: 'hidden' }}>
            <div className={styles.codeLang} style={{ color: langStyle.color, padding: '10px 12px' }}>
              SOLUTION · {lang.toUpperCase()}
            </div>
            <textarea
              value={codeAnswer}
              onChange={e => !showResult && onAnswer(e.target.value)}
              disabled={showResult}
              spellCheck={false}
              style={{
                width: '100%',
                minHeight: 280,
                resize: 'vertical',
                border: 0,
                borderTop: '1px solid var(--border)',
                outline: 'none',
                padding: '14px 16px',
                background: 'transparent',
                color: 'var(--text)',
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                lineHeight: 1.65,
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {question.expectedTimeComplexity && (
              <span className={styles.badge}>Time: {question.expectedTimeComplexity}</span>
            )}
            {question.expectedSpaceComplexity && (
              <span className={styles.badge}>Space: {question.expectedSpaceComplexity}</span>
            )}
            {question.companyTags?.map(tag => (
              <span key={tag} className={styles.badge}>{tag}</span>
            ))}
          </div>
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
