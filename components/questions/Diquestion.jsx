import styles from './questions.module.css'
import { LETTERS, parseJSON, QuestionMeta } from '../../utils/questionHelpers'

export default function DIQuestion({
  question, selectedAnswer, onAnswer, isMarked, onMark, showResult = false,
}) {
  if (!question) return null

  const type = (question.type || '').toLowerCase()
  const options = question.options || []

  const tableData  = parseJSON(question.tableDataJson  || question.tableData  || 'null', null)
  const chartData  = parseJSON(question.chartDataJson  || question.chartData  || 'null', null)
  const pieData    = parseJSON(question.pieDataJson    || question.pieData    || 'null', null)

  const correctIdx = question.correctOptions?.[0] ?? options.findIndex(o => o.isCorrect || o.correct)

  const getClass = (i) => {
    const base = styles.option
    if (!showResult) return selectedAnswer === i ? `${base} ${styles.optionSelected}` : base
    if (i === correctIdx) return `${base} ${styles.optionCorrect}`
    if (i === selectedAnswer && i !== correctIdx) return `${base} ${styles.optionWrong}`
    return base
  }

  const typeLabels = {
    table_di:      '📊 TABLE DI',
    bar_chart_di:  '📊 BAR CHART DI',
    pie_chart_di:  '📊 PIE CHART DI',
    line_graph_di: '📊 LINE GRAPH DI',
    caselet_di:    '📝 CASELET DI',
  }

  // ── Table renderer ──
  const renderTable = (data) => {
    if (!data) return null
    return (
      <div className={styles.diTable} style={{ marginBottom: 16 }}>
        {data.title && (
          <div style={{ padding: '10px 14px', fontWeight: 700, fontSize: 13, borderBottom: '1px solid var(--border)' }}>
            {data.title}
          </div>
        )}
        <div style={{ overflowX: 'auto' }}>
          <table>
            {data.headers && (
              <thead>
                <tr>{data.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {(data.rows || []).map((row, i) => (
                <tr key={i}>
                  {(Array.isArray(row) ? row : Object.values(row)).map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Simple ASCII-style bar chart ──
  const renderBarChart = (data) => {
    if (!data) return null
    const datasets = data.datasets || []
    const labels   = data.labels   || []
    const maxVal   = Math.max(...datasets.flatMap(d => d.data || []), 1)
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        {data.title && <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--sub)' }}>{data.title}</div>}
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto' }}>
          {labels.map((label, li) => (
            <div key={li} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 50 }}>
              <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 120 }}>
                {datasets.map((ds, di) => {
                  const val = ds.data?.[li] || 0
                  const h = Math.round((val / maxVal) * 110)
                  const colors = ['#3b82f6', '#34d399', '#f59e0b', '#f87171']
                  return (
                    <div key={di} title={`${ds.label}: ${val}`} style={{
                      width: 20, height: h, background: colors[di % colors.length],
                      borderRadius: '3px 3px 0 0', cursor: 'default',
                    }} />
                  )
                })}
              </div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4, textAlign: 'center', maxWidth: 60, wordBreak: 'break-word' }}>
                {label}
              </div>
            </div>
          ))}
        </div>
        {datasets.length > 1 && (
          <div style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
            {datasets.map((ds, di) => {
              const colors = ['#3b82f6', '#34d399', '#f59e0b', '#f87171']
              return (
                <div key={di} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--muted)' }}>
                  <div style={{ width: 10, height: 10, background: colors[di % colors.length], borderRadius: 2 }} />
                  {ds.label}
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // ── Simple pie chart (CSS only) ──
  const renderPieChart = (data) => {
    if (!data) return null
    const vals   = data.data || []
    const labels = data.labels || []
    const unit   = data.unit || ''
    const total  = vals.reduce((a, b) => a + b, 0)
    const colors = ['#3b82f6', '#34d399', '#f59e0b', '#f87171', '#a78bfa', '#fb923c']
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        {data.title && <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--sub)' }}>{data.title}</div>}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            {labels.map((l, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: colors[i % colors.length] }} />
                <span>{l}: <strong style={{ color: 'var(--text)' }}>{vals[i]}{unit}</strong>
                  {' '}({total > 0 ? Math.round((vals[i] / total) * 100) : 0}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <QuestionMeta
        question={question} isMarked={isMarked} onMark={onMark} styles={styles}
        extraBadge={<span className={`${styles.badge} ${styles.typeBadge}`}>{typeLabels[type] || 'DI'}</span>}
      />

      {/* Caselet passage */}
      {question.passageText && (
        <div className={styles.passage}>{question.passageText}</div>
      )}

      {/* Table DI */}
      {(type === 'table_di') && renderTable(tableData)}

      {/* Bar / Line chart DI */}
      {(type === 'bar_chart_di' || type === 'line_graph_di') && renderBarChart(chartData)}

      {/* Pie chart DI */}
      {type === 'pie_chart_di' && renderPieChart(pieData)}

      <div className={styles.qText}>{question.questionText || question.question}</div>
      {question.hint && <div className={styles.hint}>💡 {question.hint}</div>}

      <div className={styles.options}>
        {options.map((opt, i) => (
          <button key={i} className={getClass(i)}
            onClick={() => !showResult && onAnswer(selectedAnswer === i ? null : i)}
            disabled={showResult}>
            <span className={styles.letter}>{LETTERS[i]}</span>
            <span style={{ flex: 1 }}>{opt.optionText || opt.text || opt}</span>
            {showResult && (opt.isCorrect || opt.correct) && <span>✅</span>}
            {showResult && selectedAnswer === i && !(opt.isCorrect || opt.correct) && <span>❌</span>}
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