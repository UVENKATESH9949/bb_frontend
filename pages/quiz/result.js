/**
 * pages/quiz/result.js
 * Detailed quiz result + review page
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import styles from './result.module.css'

// ── Helpers ──
const fmt = (ms) => {
  const s = Math.round(ms / 1000)
  return s < 60 ? `${s}s` : `${Math.floor(s/60)}m ${s%60}s`
}
const pct = (a, b) => b > 0 ? Math.round((a/b)*100) : 0

export default function ResultPage() {
  const router = useRouter()
  const { user, refreshUser } = useAuth()
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('summary')
  const [reviewFilter, setReviewFilter] = useState('all')
  useEffect(() => { if (user) refreshUser() }, [])

  if (!router.isReady) return (
    <div style={{ minHeight:'100vh', background:'var(--bg,#06090f)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--muted)', fontSize:14 }}>
      Loading…
    </div>
  )

  // ── Parse query ──
  const { score, correct, total, totalMs, wrong, skipped, category, exam, subject, mode } = router.query
  const wrongAnswers = (() => { try { return JSON.parse(router.query.wrongAnswers || '[]') } catch { return [] } })()
  const allAnswers = (() => { try { return JSON.parse(router.query.allAnswers || '[]') } catch { return [] } })()
  .sort((a, b) => a.questionIndex - b.questionIndex)
  const qTimes       = (() => { try { return JSON.parse(router.query.qTimes || '[]') } catch { return [] } })()

  if (!total) { router.replace('/practice'); return null }

  // ── Calculations ──
  const scoreNum   = Number(score)   || 0
  const correctNum = Number(correct) || 0
  const totalNum   = Number(total)   || 1
  const wrongNum   = Number(wrong)   || (totalNum - correctNum)
  const skippedNum = Number(skipped) || 0
  const totalMsNum = Number(totalMs) || 0
  const accuracy   = pct(correctNum, totalNum)
  const avgMs      = qTimes.length > 0 ? Math.round(qTimes.reduce((a,b)=>a+(Number(b)||0),0)/qTimes.length) : 0
  const stars      = accuracy >= 80 ? 3 : accuracy >= 60 ? 2 : accuracy >= 40 ? 1 : 0
  const emojis     = ['😓','🙁','😊','🌟']
  const titles     = ['Keep Practicing!','Good Effort!','Well Done!','Perfect Score!']

  // ── Weak topic analysis from wrong answers ──
  const topicMap = {}
  wrongAnswers.forEach(w => {
    const t = w.type || 'General'
    if (!topicMap[t]) topicMap[t] = { wrong: 0, total: 0 }
    topicMap[t].wrong += 1
    topicMap[t].total += 1
  })
  // add correct counts
  const weakTopics = Object.entries(topicMap)
    .map(([type, d]) => ({ type, wrong: d.wrong, accuracy: pct(d.total - d.wrong, d.total) }))
    .sort((a,b) => b.wrong - a.wrong)

  // ── Slow questions ──
  const slowQs = qTimes.length > 0
    ? qTimes.map((ms,i) => ({ ms: Number(ms)||0, label: `Q${i+1}`, wrong: wrongAnswers.some(w => w.questionIndex === i) }))
        .filter(x => x.ms > avgMs * 1.5 && x.ms > 5000)
        .sort((a,b) => b.ms - a.ms).slice(0,5)
    : []

  // ── Streak calculation from qTimes ──
  const streakData = qTimes.map((ms, i) => ({
    q: i+1,
    ms: Number(ms)||0,
    correct: !wrongAnswers.some(w => w.questionIndex === i)
  }))

  // ── Fetch history when tab opens ──
  const loadHistory = async () => {
    if (!user || !subject || history.length > 0) return
    setHistoryLoading(true)
    try {
      const res = await api.get(`/practice/history?subject=${subject}&limit=5`)
      setHistory(res.data?.data || [])
    } catch { setHistory([]) }
    finally { setHistoryLoading(false) }
  }

  const TABS = [
    { id: 'summary',     label: '📊 Summary' },
    { id: 'questions',   label: '📝 Review' },
    { id: 'time',        label: '⏱ Time' },
    { id: 'weak',        label: '🎯 Weak Areas' },
    { id: 'history',     label: '📈 History' },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* ── SCORE CARD ── */}
        <div className={styles.card} style={{ animation:'fadeUp .4s ease', textAlign:'center' }}>
          <div style={{ fontSize:'3.5rem' }}>{emojis[stars]}</div>
          <h1 className={styles.title}>{titles[stars]}</h1>
          <div className={styles.scoreBig}>{scoreNum}</div>
          <div className={styles.scoreLabel}>Points Earned</div>
          <div className={styles.starsRow}>
            {[1,2,3].map(s => <span key={s} style={{ fontSize:'2rem' }}>{s<=stars?'⭐':'☆'}</span>)}
          </div>

          {/* Stats grid */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statVal} style={{ color:'var(--success)' }}>{correctNum}</div>
              <div className={styles.statLabel}>Correct</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statVal} style={{ color:'var(--fail)' }}>{wrongNum}</div>
              <div className={styles.statLabel}>Wrong</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statVal}>{skippedNum}</div>
              <div className={styles.statLabel}>Skipped</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statVal}>{accuracy}%</div>
              <div className={styles.statLabel}>Accuracy</div>
            </div>
            {totalMsNum > 0 && (
              <div className={styles.stat}>
                <div className={styles.statVal}>{fmt(totalMsNum)}</div>
                <div className={styles.statLabel}>Total Time</div>
              </div>
            )}
            {avgMs > 0 && (
              <div className={styles.stat}>
                <div className={styles.statVal}>{fmt(avgMs)}</div>
                <div className={styles.statLabel}>Avg/Question</div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className={styles.btns}>
            <button className={styles.secondaryBtn} onClick={() => router.replace('/home')}>🏠 Home</button>
            <button className={styles.retryBtn} onClick={() => router.replace('/practice')}>🔄 Retry</button>
            <button className={styles.nextBtn} onClick={() => router.replace('/practice')}>📋 More Practice</button>
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', margin:'20px 0 4px' }}>
          {TABS.map(t => (
            <button key={t.id}
              onClick={() => { setActiveTab(t.id); if(t.id==='history') loadHistory() }}
              style={{
                padding:'9px 16px', borderRadius:12, fontSize:13, fontWeight:600, cursor:'pointer',
                border: activeTab===t.id ? 'none' : '1.5px solid var(--border)',
                background: activeTab===t.id ? 'var(--accent)' : 'var(--surface)',
                color: activeTab===t.id ? '#fff' : 'var(--muted)',
                transition:'all .18s',
              }}
            >{t.label}</button>
          ))}
        </div>

        {/* ── TAB: REVIEW ── */}
        {activeTab === 'questions' && (
  <div className={styles.wrongCard} style={{ animation:'fadeUp .3s ease' }}>
    <div className={styles.wrongTitle}>📝 Question Review</div>

    {/* Filter tabs */}
    <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
      {['all','correct','wrong','skipped'].map(f => (
        <button key={f}
          onClick={() => setReviewFilter(f)}
          style={{
            padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600,
            cursor:'pointer', border:'none',
            background: reviewFilter===f
              ? f==='correct' ? 'var(--success)'
              : f==='wrong' ? 'var(--fail)'
              : f==='skipped' ? '#f59e0b'
              : 'var(--accent)'
              : 'var(--surface)',
            color: reviewFilter===f ? '#fff' : 'var(--muted)',
          }}
        >
          {f==='all' ? `All (${allAnswers.length})`
            : f==='correct' ? `✅ Correct (${allAnswers.filter(a=>a.isCorrect).length})`
            : f==='wrong' ? `❌ Wrong (${allAnswers.filter(a=>!a.isCorrect&&a.status!=='skipped').length})`
            : `⏭ Skipped (${allAnswers.filter(a=>a.status==='skipped').length})`
          }
        </button>
      ))}
    </div>

    {allAnswers.length === 0
      ? <p style={{ color:'var(--muted)', textAlign:'center', padding:20 }}>No answers recorded</p>
      : allAnswers
          .filter(a =>
            reviewFilter === 'all' ? true
            : reviewFilter === 'correct' ? a.isCorrect
            : reviewFilter === 'wrong' ? (!a.isCorrect && a.status !== 'skipped')
            : a.status === 'skipped'
          )
          .map((w, i) => (
            <div key={i} className={styles.wrongItem} style={{
              borderLeft: `3px solid ${w.isCorrect ? 'var(--success)' : w.status==='skipped' ? '#f59e0b' : 'var(--fail)'}`,
              marginBottom: 12,
            }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div className={styles.wrongQ}>Q{w.questionIndex + 1}: {w.question}</div>
                <span style={{ fontSize:16, flexShrink:0 }}>
                  {w.isCorrect ? '✅' : w.status==='skipped' ? '⏭' : '❌'}
                </span>
              </div>
              <div style={{ display:'flex', gap:16, flexWrap:'wrap', marginTop:8 }}>
                <div className={styles.wrongYour}>
                  Your answer: <span style={{ color: w.isCorrect?'var(--success)':w.status==='skipped'?'#f59e0b':'var(--fail)' }}>
                    {w.yourAnswer || 'Skipped'}
                  </span>
                </div>
                {!w.isCorrect && w.correct && w.correct !== '—' && (
                  <div className={styles.wrongCorrect}>
                    ✅ Correct: <strong>{w.correct}</strong>
                  </div>
                )}
              </div>
              {w.explanation && (
                <div className={styles.wrongExp}>💡 {w.explanation}</div>
              )}
            </div>
          ))
    }
  </div>
)}

        {/* ── TAB: TIME ANALYSIS ── */}
        {activeTab === 'time' && (
          <div className={styles.wrongCard} style={{ animation:'fadeUp .3s ease' }}>
            <div className={styles.wrongTitle}>⏱ Per-Question Time Breakdown</div>
            {qTimes.length === 0
              ? <p style={{ color:'var(--muted)', textAlign:'center', padding:20 }}>No per-question time data available.</p>
              : (
                <>
                  <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap' }}>
                    {[
                      { label:'Total Time', val: fmt(totalMsNum), color:'var(--accent)' },
                      { label:'Avg/Question', val: fmt(avgMs), color:'var(--accent2)' },
                      { label:'Fastest', val: fmt(Math.min(...qTimes.map(Number))), color:'var(--success)' },
                      { label:'Slowest', val: fmt(Math.max(...qTimes.map(Number))), color:'var(--fail)' },
                    ].map((s,i) => (
                      <div key={i} style={{ flex:1, minWidth:100, background:'var(--surface)', borderRadius:12, padding:'12px 16px', textAlign:'center' }}>
                        <div style={{ fontSize:'1.2rem', fontWeight:800, color:s.color }}>{s.val}</div>
                        <div style={{ fontSize:11, color:'var(--muted)', marginTop:4 }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                  {/* Bar chart */}
                  <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                    {qTimes.map((ms,i) => {
                      const t = Number(ms)||0
                      const maxT = Math.max(...qTimes.map(Number))
                      const isWrong = wrongAnswers.some(w => w.questionIndex === i)
                      const barPct = maxT > 0 ? (t/maxT)*100 : 0
                      return (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <div style={{ width:32, fontSize:11, color:'var(--muted)', textAlign:'right', flexShrink:0 }}>Q{i+1}</div>
                          <div style={{ flex:1, background:'var(--surface)', borderRadius:6, height:20, overflow:'hidden' }}>
                            <div style={{
                              height:'100%', borderRadius:6, transition:'width .4s ease',
                              width:`${barPct}%`,
                              background: isWrong ? 'var(--fail)' : t > avgMs*1.5 ? '#f59e0b' : 'var(--success)',
                            }}/>
                          </div>
                          <div style={{ width:36, fontSize:11, color:'var(--muted)', flexShrink:0 }}>{fmt(t)}</div>
                          {isWrong && <span style={{ fontSize:10 }}>❌</span>}
                        </div>
                      )
                    })}
                  </div>
                  <div style={{ display:'flex', gap:16, marginTop:16, fontSize:11, color:'var(--muted)' }}>
                    <span>🟢 Correct &nbsp; 🟡 Slow &nbsp; 🔴 Wrong</span>
                  </div>
                </>
              )
            }
          </div>
        )}

        {/* ── TAB: WEAK AREAS ── */}
        {activeTab === 'weak' && (
          <div className={styles.wrongCard} style={{ animation:'fadeUp .3s ease' }}>
            <div className={styles.wrongTitle}>🎯 Weak Area Analysis</div>
            {weakTopics.length === 0
              ? <p style={{ color:'var(--success)', textAlign:'center', padding:20 }}>🎉 No weak areas found!</p>
              : weakTopics.map((t,i) => (
                <div key={i} style={{ marginBottom:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--text)', textTransform:'capitalize' }}>
                      {t.type.replace(/_/g,' ')}
                    </span>
                    <span style={{ fontSize:12, color: t.wrong>2?'var(--fail)':'var(--accent)', fontWeight:700 }}>
                      {t.wrong} wrong
                    </span>
                  </div>
                  <div style={{ background:'var(--surface)', borderRadius:8, height:10, overflow:'hidden' }}>
                    <div style={{
                      height:'100%', borderRadius:8,
                      width:`${100 - t.accuracy}%`,
                      background: t.wrong>2 ? 'var(--fail)' : '#f59e0b',
                      transition:'width .4s ease',
                    }}/>
                  </div>
                  <div style={{ fontSize:11, color:'var(--muted)', marginTop:4 }}>
                    {t.wrong} mistakes in this type — needs practice
                  </div>
                </div>
              ))
            }

            {/* Slow questions */}
            {slowQs.length > 0 && (
              <>
                <div style={{ fontWeight:700, fontSize:14, color:'var(--text)', margin:'20px 0 12px' }}>⏰ Time Weak Areas</div>
                {slowQs.map((sq,i) => (
                  <div key={i} className={styles.wrongItem}>
                    <div style={{ display:'flex', justifyContent:'space-between' }}>
                      <span className={styles.wrongQ}>{sq.label}</span>
                      <span style={{ color:'var(--fail)', fontWeight:700, fontSize:13 }}>{fmt(sq.ms)}</span>
                    </div>
                    <div style={{ fontSize:12, color:'var(--muted)', marginTop:4 }}>
                      {Math.round((sq.ms - avgMs)/1000)}s slower than average
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ── TAB: PERFORMANCE GRAPH ── */}
        {activeTab === 'summary' && streakData.length > 0 && (
          <div className={styles.wrongCard} style={{ animation:'fadeUp .35s ease' }}>
            <div className={styles.wrongTitle}>📊 Performance Flow</div>
            <div style={{ display:'flex', alignItems:'flex-end', gap:4, height:80, padding:'0 4px' }}>
              {streakData.map((d,i) => (
                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{
                    width:'100%', borderRadius:'4px 4px 0 0',
                    height: `${Math.min(100, (d.ms/Math.max(...streakData.map(x=>x.ms||1)))*100)}%`,
                    minHeight:4,
                    background: d.correct ? 'var(--success)' : 'var(--fail)',
                    transition:'height .3s ease',
                  }}/>
                  <div style={{ fontSize:8, color:'var(--muted)' }}>Q{d.q}</div>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:16, marginTop:8, fontSize:11, color:'var(--muted)' }}>
              <span style={{ color:'var(--success)' }}>🟢 Correct</span>
              <span style={{ color:'var(--fail)' }}>🔴 Wrong</span>
              <span>Height = time spent</span>
            </div>
          </div>
        )}

        {/* ── TAB: HISTORY ── */}
        {activeTab === 'history' && (
          <div className={styles.wrongCard} style={{ animation:'fadeUp .3s ease' }}>
            <div className={styles.wrongTitle}>📈 Previous Attempts — {subject}</div>
            {!user
              ? <p style={{ color:'var(--muted)', textAlign:'center', padding:20 }}>Login to see your history</p>
              : historyLoading
              ? <p style={{ color:'var(--muted)', textAlign:'center', padding:20 }}>Loading history…</p>
              : history.length === 0
              ? <p style={{ color:'var(--muted)', textAlign:'center', padding:20 }}>No previous attempts found</p>
              : (
                <>
                  {/* Comparison with current */}
                  {history[0] && (
                    <div style={{ background:'var(--surface)', borderRadius:12, padding:'14px 16px', marginBottom:16 }}>
                      <div style={{ fontSize:12, color:'var(--muted)', marginBottom:10, fontWeight:600 }}>vs Last Attempt</div>
                      {[
                        { label:'Score', cur: scoreNum, prev: history[0].score },
                        { label:'Accuracy', cur: accuracy, prev: Math.round(history[0].accuracyPercentage) },
                        { label:'Correct', cur: correctNum, prev: history[0].correct },
                      ].map((row,i) => {
                        const improved = row.cur >= row.prev
                        return (
                          <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                            <span style={{ fontSize:12, color:'var(--muted)' }}>{row.label}</span>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <span style={{ fontSize:12, color:'var(--muted)' }}>{row.prev}</span>
                              <span style={{ fontSize:11 }}>→</span>
                              <span style={{ fontSize:13, fontWeight:700, color: improved?'var(--success)':'var(--fail)' }}>
                                {row.cur} {improved ? '↑' : '↓'}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  {/* History list */}
                  {history.map((h,i) => (
                    <div key={i} className={styles.wrongItem}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <span style={{ fontSize:12, color:'var(--muted)' }}>Attempt {history.length - i}</span>
                        <span style={{ fontSize:12, color:'var(--muted)' }}>
                          {h.createdAt ? new Date(h.createdAt).toLocaleDateString('en-IN') : ''}
                        </span>
                      </div>
                      <div style={{ display:'flex', gap:16, marginTop:8, flexWrap:'wrap' }}>
                        {[
                          { label:'Score', val: h.score, color:'var(--accent)' },
                          { label:'Accuracy', val: `${Math.round(h.accuracyPercentage)}%`, color: h.accuracyPercentage>=60?'var(--success)':'var(--fail)' },
                          { label:'Correct', val: `${h.correct}/${h.totalQuestions}`, color:'var(--success)' },
                          { label:'Time', val: h.durationSeconds ? fmt(h.durationSeconds*1000) : '—', color:'var(--muted)' },
                        ].map((s,j) => (
                          <div key={j} style={{ textAlign:'center' }}>
                            <div style={{ fontSize:15, fontWeight:700, color:s.color }}>{s.val}</div>
                            <div style={{ fontSize:10, color:'var(--muted)' }}>{s.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )
            }
          </div>
        )}

        {/* Ad placeholder */}
        <div className="ad-banner ad-mid" style={{ marginTop:20 }}>
          <span style={{ opacity:.4 }}>📢 AdSense – Place your ad code here</span>
        </div>

      </div>
    </div>
  )
}