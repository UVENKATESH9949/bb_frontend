import { useState, useEffect, useRef } from 'react'
import McqQuestion from './McqQuestion'

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const parseJSON = (str, fallback) => {
  try { return typeof str === 'string' ? JSON.parse(str) : (str || fallback) }
  catch { return fallback }
}

const GROUP_LABELS = {
  READING_COMPREHENSION: { label: 'Reading Comprehension', icon: '📖', color: '#6366f1' },
  CLOZE_TEST:            { label: 'Cloze Test',            icon: '✏️',  color: '#8b5cf6' },
  TABLE_DI:              { label: 'Table DI',              icon: '📊', color: '#0ea5e9' },
  BAR_CHART_DI:          { label: 'Bar Chart DI',          icon: '📈', color: '#10b981' },
  PIE_CHART_DI:          { label: 'Pie Chart DI',          icon: '🥧', color: '#f59e0b' },
  LINE_GRAPH_DI:         { label: 'Line Graph DI',         icon: '📉', color: '#06b6d4' },
  CASELET_DI:            { label: 'Caselet DI',            icon: '📋', color: '#ec4899' },
}

// ─────────────────────────────────────────────────────────────────────────────
// SUB-QUESTION RENDERER  (reuses existing MCQ component pattern inline)
// ─────────────────────────────────────────────────────────────────────────────
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

function SubQuestion({ subQ, index, selectedAnswer, onAnswer, showResult }) {
  const options = subQ.mcqPayload?.options || subQ.multiCorrectPayload?.options || []
  const isMulti = !!subQ.multiCorrectPayload
  const selected = isMulti
    ? (Array.isArray(selectedAnswer) ? selectedAnswer : [])
    : selectedAnswer

  const toggle = (i) => {
    if (showResult) return
    if (!isMulti) { onAnswer(selected === i ? null : i); return }
    const next = selected.includes(i) ? selected.filter(x => x !== i) : [...selected, i]
    onAnswer(next.length === 0 ? null : next)
  }

  const getStatus = (i) => {
    const opt = options[i]
    const isCorrect = opt?.correct === true
    const isSel = isMulti ? selected.includes(i) : selected === i
    if (!showResult) return isSel ? 'selected' : 'default'
    if (isCorrect && isSel)  return 'correct-selected'
    if (!isCorrect && isSel) return 'wrong-selected'
    if (isCorrect)           return 'correct-missed'
    return 'dim'
  }

  const optStyle = (status) => {
    const base = {
      display: 'flex', alignItems: 'center', gap: 10,
      width: '100%', textAlign: 'left', padding: '11px 14px',
      borderRadius: 10, border: '1.5px solid',
      fontSize: 13, fontWeight: 500, cursor: 'pointer',
      transition: 'all .16s', marginBottom: 7, fontFamily: 'var(--font)',
    }
    switch (status) {
      case 'selected':        return { ...base, borderColor: '#6366f1', background: 'rgba(99,102,241,.09)', color: 'var(--text)' }
      case 'correct-selected':return { ...base, borderColor: 'var(--success)', background: 'var(--green-bg)', color: 'var(--success)', cursor: 'default' }
      case 'wrong-selected':  return { ...base, borderColor: 'var(--fail)',    background: 'var(--red-bg)',   color: 'var(--fail)',    cursor: 'default' }
      case 'correct-missed':  return { ...base, borderColor: 'rgba(52,211,153,.4)', background: 'transparent', color: 'var(--success)', opacity: .8, cursor: 'default' }
      case 'dim':             return { ...base, borderColor: 'var(--border)', background: 'transparent', color: 'var(--muted)', opacity: .45, cursor: 'default' }
      default:                return { ...base, borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--sub)' }
    }
  }

  const letterStyle = (i, status) => ({
    width: 26, height: 26, borderRadius: isMulti ? 6 : '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 800, flexShrink: 0,
    background: ['selected','correct-selected','wrong-selected'].includes(status)
      ? (status === 'wrong-selected' ? 'var(--fail)' : status === 'correct-selected' ? 'var(--success)' : '#6366f1')
      : 'var(--card)',
    color: ['selected','correct-selected','wrong-selected'].includes(status) ? '#fff' : 'var(--muted)',
    border: '1.5px solid var(--border)',
    transition: 'all .16s',
  })

  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '16px 18px', marginBottom: 12,
    }}>
      {/* Question header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
        <span style={{
          minWidth: 26, height: 26, borderRadius: 8,
          background: '#6366f1', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 800, flexShrink: 0, marginTop: 1,
        }}>
          {index + 1}
        </span>
        <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.7, color: 'var(--text)', flex: 1 }}>
          {subQ.questionText}
        </div>
      </div>

      {/* Options */}
      {isMulti && (
        <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10, fontStyle: 'italic' }}>
          ☑ Select all correct answers
        </div>
      )}
      <div>
        {options.map((opt, i) => {
          const status = getStatus(i)
          return (
            <button key={i} style={optStyle(status)} onClick={() => toggle(i)} disabled={showResult}>
              <span style={letterStyle(i, status)}>
                {isMulti && ['selected','correct-selected'].includes(status) ? '✓' : LETTERS[i]}
              </span>
              <span style={{ flex: 1 }}>{opt.optionText}</span>
              {showResult && opt.correct && <span style={{ fontSize: 14 }}>✅</span>}
              {showResult && !opt.correct && (isMulti ? selected.includes(i) : selected === i) && <span style={{ fontSize: 14 }}>❌</span>}
            </button>
          )
        })}
      </div>

      {/* Result explanation */}
      {showResult && subQ.explanation && (
        <div style={{
          marginTop: 10, padding: '10px 12px',
          background: 'var(--green-bg)', borderLeft: '3px solid var(--success)',
          borderRadius: '0 8px 8px 0', fontSize: 12, color: 'var(--sub)', lineHeight: 1.65,
        }}>
          📖 {subQ.explanation?.howToSolve || subQ.explanation?.whatIsAsked || ''}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXT PANELS
// ─────────────────────────────────────────────────────────────────────────────

// ── Reading Comprehension / Caselet passage ──
function PassagePanel({ text, title }) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 14, overflow: 'hidden', height: collapsed ? 'auto' : '100%',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        background: 'rgba(99,102,241,.05)',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          📖 Passage
        </span>
        <button onClick={() => setCollapsed(c => !c)} style={{
          background: 'none', border: '1px solid var(--border)', borderRadius: 6,
          padding: '3px 10px', fontSize: 11, color: 'var(--muted)', cursor: 'pointer',
          fontFamily: 'var(--font)',
        }}>
          {collapsed ? 'Show ▼' : 'Hide ▲'}
        </button>
      </div>
      {!collapsed && (
        <div style={{
          padding: '16px 18px', fontSize: 14, lineHeight: 1.85,
          color: 'var(--sub)', overflowY: 'auto', maxHeight: 420,
        }}>
          {text}
        </div>
      )}
    </div>
  )
}

// ── Table DI ──
function TablePanel({ tableDataJson }) {
  const data = parseJSON(tableDataJson, null)
  if (!data) return null
  const { headers = [], rows = [], unit, caption } = data
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 14, overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        background: 'rgba(14,165,233,.06)', display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#0ea5e9', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          📊 Data Table
        </span>
        {unit && <span style={{ fontSize: 11, color: 'var(--muted)' }}>({unit})</span>}
      </div>
      <div style={{ overflowX: 'auto', padding: '12px 16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i} style={{
                  padding: '9px 14px', textAlign: i === 0 ? 'left' : 'right',
                  fontWeight: 700, color: '#0ea5e9', fontSize: 12,
                  borderBottom: '2px solid rgba(14,165,233,.25)',
                  whiteSpace: 'nowrap', background: 'rgba(14,165,233,.05)',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
                {row.map((cell, ci) => (
                  <td key={ci} style={{
                    padding: '9px 14px', textAlign: ci === 0 ? 'left' : 'right',
                    color: ci === 0 ? 'var(--text)' : 'var(--sub)',
                    fontWeight: ci === 0 ? 600 : 400, fontSize: 13,
                    background: ri % 2 === 0 ? 'transparent' : 'rgba(255,255,255,.02)',
                  }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {caption && (
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 10, textAlign: 'center', fontStyle: 'italic' }}>
            {caption}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Bar Chart DI ──
function BarChartPanel({ chartDataJson }) {
  const data = parseJSON(chartDataJson, null)
  if (!data) return null
  const { labels = [], datasets = [], xAxisLabel, yAxisLabel, title } = data
  const allValues = datasets.flatMap(d => d.data || [])
  const maxVal = Math.max(...allValues, 1)
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6']

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 14, overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        background: 'rgba(16,185,129,.06)',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          📈 Bar Chart
        </span>
        {title && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{title}</div>}
      </div>
      <div style={{ padding: '16px' }}>
        {/* Y-axis label */}
        {yAxisLabel && (
          <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 8, textAlign: 'center' }}>{yAxisLabel}</div>
        )}
        {/* Bars */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 180, paddingBottom: 24, position: 'relative' }}>
          {/* Y gridlines */}
          {[0, 25, 50, 75, 100].map(pct => (
            <div key={pct} style={{
              position: 'absolute', left: 0, right: 0,
              bottom: `calc(24px + ${pct}% * (180px - 24px) / 100)`,
              borderTop: '1px dashed rgba(255,255,255,.07)',
              display: 'flex', alignItems: 'center',
            }}>
              <span style={{ fontSize: 9, color: 'var(--muted)', marginLeft: -2, lineHeight: 1 }}>
                {Math.round(maxVal * pct / 100)}
              </span>
            </div>
          ))}
          {labels.map((label, li) => (
            <div key={li} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: '100%', justifyContent: 'flex-end' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, width: '100%', justifyContent: 'center', flex: 1 }}>
                {datasets.map((ds, di) => {
                  const val = ds.data[li] ?? 0
                  const pct = (val / maxVal) * 100
                  return (
                    <div key={di} title={`${ds.label}: ${val}`} style={{
                      flex: 1, maxWidth: 32,
                      height: `${pct}%`, minHeight: 2,
                      background: COLORS[di % COLORS.length],
                      borderRadius: '3px 3px 0 0',
                      transition: 'height .4s ease',
                      position: 'relative',
                    }}>
                      <span style={{
                        position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)',
                        fontSize: 9, color: 'var(--muted)', whiteSpace: 'nowrap',
                      }}>{val}</span>
                    </div>
                  )
                })}
              </div>
              <div style={{ fontSize: 10, color: 'var(--muted)', textAlign: 'center', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
        {/* X label */}
        {xAxisLabel && (
          <div style={{ fontSize: 10, color: 'var(--muted)', textAlign: 'center', marginTop: 4 }}>{xAxisLabel}</div>
        )}
        {/* Legend */}
        {datasets.length > 1 && (
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 12, justifyContent: 'center' }}>
            {datasets.map((ds, di) => (
              <div key={di} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--muted)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[di % COLORS.length], flexShrink: 0 }} />
                {ds.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Pie Chart DI ──
function PieChartPanel({ chartDataJson }) {
  const data = parseJSON(chartDataJson, null)
  if (!data) return null
  const labels = data.labels || []
  const values = (data.datasets?.[0]?.data) || data.data || []
  const title = data.title
  const total = values.reduce((a, b) => a + b, 0)
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#ef4444']

  // Build SVG pie slices
  const slices = []
  let cumAngle = -90 // start from top
  values.forEach((val, i) => {
    const angle = (val / total) * 360
    const startRad = (cumAngle * Math.PI) / 180
    const endRad   = ((cumAngle + angle) * Math.PI) / 180
    const r = 80
    const cx = 100, cy = 100
    const x1 = cx + r * Math.cos(startRad)
    const y1 = cy + r * Math.sin(startRad)
    const x2 = cx + r * Math.cos(endRad)
    const y2 = cy + r * Math.sin(endRad)
    const large = angle > 180 ? 1 : 0
    slices.push({ path: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`, color: COLORS[i % COLORS.length] })
    cumAngle += angle
  })

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 14, overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        background: 'rgba(245,158,11,.06)',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          🥧 Pie Chart
        </span>
        {title && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{title}</div>}
      </div>
      <div style={{ padding: '16px', display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ flexShrink: 0 }}>
          {slices.map((s, i) => (
            <path key={i} d={s.path} fill={s.color} stroke="var(--surface)" strokeWidth="1.5" />
          ))}
        </svg>
        <div style={{ flex: 1, minWidth: 120 }}>
          {labels.map((label, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: 'var(--sub)' }}>{label}</span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: COLORS[i % COLORS.length] }}>
                {values[i]}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Line Graph DI ──
function LineGraphPanel({ chartDataJson }) {
  const data = parseJSON(chartDataJson, null)
  if (!data) return null
  const { labels = [], datasets = [], xAxisLabel, yAxisLabel, title } = data
  const allValues = datasets.flatMap(d => d.data || [])
  const maxVal = Math.max(...allValues, 1)
  const minVal = Math.min(...allValues, 0)
  const range = maxVal - minVal || 1
  const COLORS = ['#06b6d4', '#6366f1', '#f59e0b', '#10b981', '#ec4899']
  const W = 320, H = 160, PAD = { t: 20, r: 10, b: 30, l: 36 }
  const iW = W - PAD.l - PAD.r
  const iH = H - PAD.t - PAD.b

  const getX = (i) => PAD.l + (i / (labels.length - 1 || 1)) * iW
  const getY = (v) => PAD.t + iH - ((v - minVal) / range) * iH

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 14, overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        background: 'rgba(6,182,212,.06)',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          📉 Line Graph
        </span>
        {title && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{title}</div>}
      </div>
      <div style={{ padding: '16px', overflowX: 'auto' }}>
        <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
          {/* Grid */}
          {[0, 25, 50, 75, 100].map(pct => {
            const y = PAD.t + iH - (pct / 100) * iH
            const val = Math.round(minVal + (range * pct) / 100)
            return (
              <g key={pct}>
                <line x1={PAD.l} y1={y} x2={W - PAD.r} y2={y} stroke="rgba(255,255,255,.06)" strokeWidth="1" />
                <text x={PAD.l - 4} y={y + 4} textAnchor="end" fontSize="9" fill="rgba(148,163,184,.6)">{val}</text>
              </g>
            )
          })}
          {/* X labels */}
          {labels.map((label, i) => (
            <text key={i} x={getX(i)} y={H - 5} textAnchor="middle" fontSize="9" fill="rgba(148,163,184,.6)">{label}</text>
          ))}
          {/* Lines + dots */}
          {datasets.map((ds, di) => {
            const pts = (ds.data || []).map((v, i) => `${getX(i)},${getY(v)}`).join(' ')
            return (
              <g key={di}>
                <polyline points={pts} fill="none" stroke={COLORS[di % COLORS.length]} strokeWidth="2" strokeLinejoin="round" />
                {(ds.data || []).map((v, i) => (
                  <circle key={i} cx={getX(i)} cy={getY(v)} r="3.5" fill={COLORS[di % COLORS.length]} stroke="var(--surface)" strokeWidth="1.5">
                    <title>{`${ds.label || ''}: ${v}`}</title>
                  </circle>
                ))}
              </g>
            )
          })}
        </svg>
        {datasets.length > 1 && (
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, justifyContent: 'center' }}>
            {datasets.map((ds, di) => (
              <div key={di} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--muted)' }}>
                <span style={{ width: 16, height: 2, background: COLORS[di % COLORS.length], borderRadius: 1 }} />
                {ds.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function DIQuestion({
  groupedQuestion,
  selectedAnswers = {},   // { [subQuestionId]: answer }
  onAnswer,               // (subQuestionId, answer) => void
  showResult = false,
}) {
  const {
    groupType, title, instructions, passageText,
    tableDataJson, chartDataJson, subQuestions = [],
  } = groupedQuestion

  const meta = GROUP_LABELS[groupType] || { label: groupType, icon: '📌', color: '#6366f1' }
  const [activeSubQ, setActiveSubQ] = useState(0)

  // For RC / Caselet — side-by-side layout
  // For DI types — stacked layout (context on top, questions below)
  const isSideBySide = ['READING_COMPREHENSION', 'CASELET_DI', 'CLOZE_TEST'].includes(groupType)

  // ── Context panel switcher ──
  const ContextPanel = () => {
    switch (groupType) {
      case 'READING_COMPREHENSION':
      case 'CASELET_DI':
        return passageText ? <PassagePanel text={passageText} title={title} /> : null
      case 'CLOZE_TEST':
        return passageText ? <PassagePanel text={passageText} title={title} /> : null
      case 'TABLE_DI':
        return <TablePanel tableDataJson={tableDataJson} />
      case 'BAR_CHART_DI':
        return <BarChartPanel chartDataJson={chartDataJson} />
      case 'PIE_CHART_DI':
        return <PieChartPanel chartDataJson={chartDataJson} />
      case 'LINE_GRAPH_DI':
        return <LineGraphPanel chartDataJson={chartDataJson} />
      default:
        return null
    }
  }

  // ── Progress dots ──
  const answered = subQuestions.filter(sq => selectedAnswers[sq.id] !== undefined && selectedAnswers[sq.id] !== null).length

  return (
    <div style={{ fontFamily: 'var(--font)' }}>

      {/* ── Group header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        marginBottom: 14, flexWrap: 'wrap',
      }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: `${meta.color}18`, border: `1px solid ${meta.color}40`,
          borderRadius: 8, padding: '4px 12px',
          fontSize: 11, fontWeight: 800, color: meta.color,
          textTransform: 'uppercase', letterSpacing: '.06em',
        }}>
          {meta.icon} {meta.label}
        </span>
        <span style={{ fontSize: 11, color: 'var(--muted)' }}>
          {subQuestions.length} question{subQuestions.length !== 1 ? 's' : ''} · {answered}/{subQuestions.length} answered
        </span>
      </div>

      {/* ── Title + Instructions ── */}
      {title && (
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 6, lineHeight: 1.5 }}>
          {title}
        </div>
      )}
      {instructions && (
        <div style={{
          fontSize: 12, color: 'var(--muted)', marginBottom: 14,
          background: 'rgba(99,102,241,.06)', border: '1px solid rgba(99,102,241,.15)',
          borderRadius: 8, padding: '8px 12px', lineHeight: 1.6,
        }}>
          📋 {instructions}
        </div>
      )}

      {/* ── Body layout ── */}
      {isSideBySide ? (
        // Side-by-side: passage left, questions right
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          {/* Left — passage (sticky) */}
          <div style={{ flex: '0 0 48%', position: 'sticky', top: 80 }}>
            <ContextPanel />
          </div>
          {/* Right — sub questions */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <SubQuestionList
              subQuestions={subQuestions}
              selectedAnswers={selectedAnswers}
              onAnswer={onAnswer}
              showResult={showResult}
              activeSubQ={activeSubQ}
              setActiveSubQ={setActiveSubQ}
            />
          </div>
        </div>
      ) : (
        // Stacked: chart/table on top, questions below
        <div>
          <div style={{ marginBottom: 16 }}>
            <ContextPanel />
          </div>
          <SubQuestionList
            subQuestions={subQuestions}
            selectedAnswers={selectedAnswers}
            onAnswer={onAnswer}
            showResult={showResult}
            activeSubQ={activeSubQ}
            setActiveSubQ={setActiveSubQ}
          />
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// SUB-QUESTION LIST with tab navigation
// ─────────────────────────────────────────────────────────────────────────────
function SubQuestionList({ subQuestions, selectedAnswers, onAnswer, showResult, activeSubQ, setActiveSubQ }) {
  return (
    <div>
      {/* Tab nav */}
      {subQuestions.length > 1 && (
        <div style={{
          display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap',
        }}>
          {subQuestions.map((sq, i) => {
            const ans = selectedAnswers[sq.id]
            const isAnswered = ans !== undefined && ans !== null
            const isActive = activeSubQ === i
            return (
              <button key={i} onClick={() => setActiveSubQ(i)} style={{
                padding: '5px 13px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                cursor: 'pointer', border: '1.5px solid',
                fontFamily: 'var(--font)', transition: 'all .16s',
                borderColor: isActive ? '#6366f1' : isAnswered ? 'var(--success)' : 'var(--border)',
                background: isActive ? '#6366f1' : isAnswered ? 'var(--green-bg)' : 'var(--surface)',
                color: isActive ? '#fff' : isAnswered ? 'var(--success)' : 'var(--muted)',
              }}>
                Q{i + 1} {isAnswered && !isActive ? '✓' : ''}
              </button>
            )
          })}
        </div>
      )}

      {/* Active sub question */}
      {subQuestions[activeSubQ] && (
        <SubQuestion
          subQ={subQuestions[activeSubQ]}
          index={activeSubQ}
          selectedAnswer={selectedAnswers[subQuestions[activeSubQ].id] ?? null}
          onAnswer={(ans) => onAnswer(subQuestions[activeSubQ].id, ans)}
          showResult={showResult}
        />
      )}

      {/* Prev / Next navigation */}
      {subQuestions.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
          <button
            onClick={() => setActiveSubQ(i => Math.max(0, i - 1))}
            disabled={activeSubQ === 0}
            style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700,
              cursor: activeSubQ === 0 ? 'not-allowed' : 'pointer',
              border: '1.5px solid var(--border)', background: 'var(--surface)',
              color: 'var(--muted)', fontFamily: 'var(--font)', opacity: activeSubQ === 0 ? .4 : 1,
            }}
          >
            ← Prev
          </button>
          <span style={{ fontSize: 12, color: 'var(--muted)', alignSelf: 'center' }}>
            {activeSubQ + 1} / {subQuestions.length}
          </span>
          <button
            onClick={() => setActiveSubQ(i => Math.min(subQuestions.length - 1, i + 1))}
            disabled={activeSubQ === subQuestions.length - 1}
            style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700,
              cursor: activeSubQ === subQuestions.length - 1 ? 'not-allowed' : 'pointer',
              border: '1.5px solid var(--border)', background: 'var(--surface)',
              color: 'var(--muted)', fontFamily: 'var(--font)',
              opacity: activeSubQ === subQuestions.length - 1 ? .4 : 1,
            }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}