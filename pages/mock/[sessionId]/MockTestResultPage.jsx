import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import styles from '../Mocktestresultpage.module.css'
import { useAuth } from '../../../context/AuthContext'
import api from '../../../utils/api'

const VISUAL_TYPES = ['mirror_image', 'water_image', 'image_options', 'pattern_matrix', 'odd_one_out', 'figure_series']

export default function MockTestResultPage() {
  const router = useRouter()
  const { sessionId: id } = router.query
  const [result, setResult] = useState(null)
  const [test, setTest] = useState(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [tab, setTab] = useState('overview')
  const TABS = [
    { id: 'overview', label: 'Performance Overview' },
    { id: 'questions', label: 'Question-wise Analysis' },
    { id: 'time', label: 'Time Analysis' },
    { id: 'weak', label: 'Weak Areas' },
    { id: 'history', label: 'History' },
  ]
  const [loading, setLoading] = useState(true)
  const { user, refreshUser } = useAuth()
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [reviewFilter, setReviewFilter] = useState('all')

  useEffect(() => { if (user) refreshUser() }, [])

  useEffect(() => {
    const loadResult = async () => {
      try {
        const stored = JSON.parse(sessionStorage.getItem('mockResult') || '{}')
        const storedState = JSON.parse(sessionStorage.getItem('mockState') || '{}')
        sessionStorage.removeItem('mockResult')
        sessionStorage.removeItem('mockState')

        let resultData = stored.result?.data ?? stored.result ?? null
        let testData = stored.test ?? storedState.test ?? null

        if (!resultData && id && user?.id) {
          const res = await api.get(`/mock/${id}/result?userId=${user.id}`)
          resultData = res.data?.data ?? null
        }

        const questions = testData?.questions || []
        const unwrappedQuestions = questions.map(item => item?.question ?? item)
        const answers = resultData?.answers || []
        const mergedQuestions = unwrappedQuestions.map(q => {
          const answer = answers.find(a => a.questionId === q.id || a.questionId === q.question?.id)
          return {
            question: q?.question ?? q,
            difficulty: q?.question?.difficultyLevel ?? q.difficultyLevel ?? 'Unknown',
            subject: q?.question?.subject ?? q.subject,
            topic: q?.question?.topic ?? q.topic,
            userAnswer: answer?.userAnswer ?? null,
            isSkipped: answer ? !answer.isAttempted : true,
            isCorrect: answer?.result === 'CORRECT',
            pointsEarned: answer?.marksAwarded ?? 0,
            timeTakenSeconds: answer?.timeTakenSeconds ?? 0,
          }
        })

        setResult(resultData ? { ...resultData, questions: mergedQuestions } : null)
        setTest(testData)
        setIsDemoMode(false)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    if (id) loadResult()
  }, [id, user?.id])

  const retakePath = `/mock/select`

  useEffect(() => {
    if (!loading && !result) router.push('/mock/select')
  }, [loading, result])

  
  useEffect(() => {
  window.history.pushState(null, '', window.location.href)
  const handlePop = () => router.replace('/mock/select')
  window.addEventListener('popstate', handlePop)
  return () => window.removeEventListener('popstate', handlePop)
}, [])

if (!result) return null

const pct = Math.round(result.accuracyPercentage ?? result.accuracy ?? 0)
  const timeMins = Math.floor((result.durationSeconds || 0) / 60)
  const timeSecs = (result.durationSeconds || 0) % 60

  const scoreColor = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
  const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F'

  const questions = result.questions || []
  const byDiff = {}
  questions.forEach(qa => {
  const raw = qa.difficulty || qa.question?.difficultyLevel || 'LEVEL_1'
  // normalize LEVEL_1→Easy, LEVEL_2..4→Medium, LEVEL_5..7→Hard, LEVEL_8+→Expert
  const d = raw.startsWith('LEVEL_')
    ? +raw.replace('LEVEL_','') <= 2 ? 'Easy' : +raw.replace('LEVEL_','') <= 5 ? 'Medium' : +raw.replace('LEVEL_','') <= 8 ? 'Hard' : 'Expert'
    : raw
    if (!byDiff[d]) byDiff[d] = { correct: 0, total: 0 }
    byDiff[d].total += 1
    if (qa.isCorrect) byDiff[d].correct += 1
  })
  const bySC = result.topicBreakdown || []

  const correct = result.correct ?? result.totalCorrect ?? 0
  const wrong = result.wrong ?? result.totalWrong ?? 0
  const skipped = result.skipped ?? result.totalSkipped ?? 0
  const totalQ = correct + wrong + skipped || questions.length
  const allAnswers = questions // already merged
  const wrongAnswers = questions.filter(qa => !qa.isCorrect && !qa.isSkipped)
  const qTimes = questions.map(qa =>
  (qa.timeTakenSeconds != null && qa.timeTakenSeconds > 0 ? qa.timeTakenSeconds * 1000 : null) ??
  qa.timeTakenMs ??
  qa.question?.timeTakenMs ??
  0
)
  const avgMs = qTimes.length > 0 ? Math.round(qTimes.reduce((a, b) => a + b, 0) / qTimes.length) : 0
  const totalMsNum = result.durationSeconds ? result.durationSeconds * 1000 : 0

  const topicMap = {}
  wrongAnswers.forEach(qa => {
    const t = qa.question?.topic || qa.topic || qa.question?.subject || 'General'
    if (!topicMap[t]) topicMap[t] = { wrong: 0, total: 0 }
    topicMap[t].wrong += 1; topicMap[t].total += 1
  })
  const weakTopics = Object.entries(topicMap)
    .map(([type, d]) => ({ type, wrong: d.wrong, accuracy: d.total > 0 ? Math.round(((d.total - d.wrong) / d.total) * 100) : 0 }))
    .sort((a, b) => b.wrong - a.wrong)


  const slowQs = qTimes.length > 0
    ? qTimes.map((ms, i) => ({ ms, label: `Q${i + 1}`, wrong: !questions[i]?.isCorrect }))
      .filter(x => x.ms > avgMs * 1.5 && x.ms > 5000)
      .sort((a, b) => b.ms - a.ms).slice(0, 5)
    : []


  const userType = (() => {
    const isfast = avgMs > 0 && avgMs < 60000
    const isAccurate = pct >= 70
    if (isfast && isAccurate) return { type: '🎯 Balanced Performer', color: '#22c55e', desc: 'Fast AND accurate — keep it up!' }
    if (isfast && !isAccurate) return { type: '⚡ The Sprinter', color: '#f59e0b', desc: 'Fast but error-prone. Slow down on tricky questions.' }
    if (!isfast && isAccurate) return { type: '🧠 The Analyzer', color: '#3b82f6', desc: 'Accurate but slow. Work on reducing time per question.' }
    return { type: '🎲 The Guesser', color: '#ef4444', desc: 'Slow and low accuracy. Focus on concept clarity first.' }
  })()

  const simScenarios = [
    { label: 'Fix silly mistakes', icon: '🎯', desc: `+${Math.round(wrong * 0.4)} more correct`, newScore: Math.round((correct + wrong * 0.4) / (totalQ || 1) * 100) },
    { label: 'Improve speed by 20%', icon: '⚡', desc: 'Attempt more questions', newScore: Math.min(100, Math.round(pct * 1.08)) },
    { label: 'Attempt all skipped', icon: '📋', desc: `+${Math.round(skipped * 0.5)} if 50% correct`, newScore: Math.round((correct + skipped * 0.5) / (totalQ || 1) * 100) },
  ]

  const streakData = questions.map((qa, i) => ({
    q: i + 1, ms: qa.question?.timeTakenMs || 0, correct: qa.isCorrect
  }))

    const readinessScore = (() => {
    const accuracyScore = pct * 0.45
    const hardCorrect = byDiff['Hard']?.correct || 0
    const hardTotal = byDiff['Hard']?.total || 1
    const diffScore = (hardCorrect / hardTotal) * 100 * 0.25
    const speedRatio = avgMs > 0 ? Math.min(90000 / avgMs, 1) : 0.5
    const speedScore = speedRatio * 100 * 0.20
    const consistencyScore = streakData.length > 0
      ? (streakData.filter(d => d.correct).length / streakData.length) * 100 * 0.10 : 0
    return Math.min(100, Math.round(accuracyScore + diffScore + speedScore + consistencyScore))
  })()
  const readinessLabel = readinessScore >= 80 ? 'High' : readinessScore >= 55 ? 'Medium' : 'Low'
  const readinessColor = readinessScore >= 80 ? '#22c55e' : readinessScore >= 55 ? '#f59e0b' : '#ef4444'
  const clearChancePct = Math.min(99, Math.round(readinessScore * 0.95 + pct * 0.05))

  const fmt = (ms) => {
    const s = Math.round(ms / 1000)
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`
  }

  const loadHistory = async () => {
    if (!user || history.length > 0) return
    setHistoryLoading(true)
    try {
      const res = await api.get(`/mock/history?userId=${user.id}`)
      setHistory(res.data?.data || [])
    } catch { setHistory([]) }
    finally { setHistoryLoading(false) }
  }

  return (
    <div className={styles.page}>

      {/* TOP NAV BAR */}
      <div className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <div className={styles.portalLogo}>
            <div className={styles.portalLogoIcon}>BB</div>
            <div>
              <div className={styles.portalName}>BrainBlitz</div>
              <div className={styles.portalSub}>EXAM PORTAL · v2.0</div>
            </div>
          </div>
        </div>
        <div className={styles.topBarCenter}>
          <span className={styles.topBarAlert}>
            📋 Your result has been recorded successfully. Review your performance below.
          </span>
        </div>
        <div className={styles.topBarRight}>
          <div className={styles.sessionBadge}>
            <div className={styles.sessionLabel}>SESSION</div>
            <div className={styles.sessionId}>{id || '--'}</div>
          </div>
          <div className={styles.statusDot} style={{ background: result.status === 'timed_out' ? '#ef4444' : '#22c55e' }} />
        </div>
      </div>

      {/* BREADCRUMB */}
      <div className={styles.breadcrumb}>
        <span className={styles.breadcrumbLink} onClick={() => router.push('/')}>Dashboard</span>
        <span className={styles.breadcrumbSep}>›</span>
        <span className={styles.breadcrumbLink} onClick={() => router.push('/mock/select')}>Mock Tests</span>
        <span className={styles.breadcrumbSep}>›</span>
        <span className={styles.breadcrumbCurrent}>Result</span>
      </div>

      <div className={styles.body}>

        {/* MAIN CONTENT */}
        <div className={styles.mainCol}>

          {/* TEST HEADER CARD */}
          <div className={styles.testHeaderCard}>
            <div className={styles.testHeaderLeft}>
              <div className={styles.testBadgeRow}>
                <span className={styles.badge}>MOCK TEST</span>
                <span className={styles.badgeResult} style={{ background: result.status === 'timed_out' ? 'rgba(239,68,68,.15)' : 'rgba(34,197,94,.15)', color: result.status === 'timed_out' ? '#ef4444' : '#22c55e' }}>
                  {result.status === 'timed_out' ? '⏰ TIMED OUT' : '✓ SUBMITTED'}
                </span>
                {isDemoMode && <span className={styles.badgeDemo}>DEMO</span>}
              </div>
              <div className={styles.testTitle}>{test?.title || 'Mock Test Result'}</div>
              {result.violations > 0 && (
                <div className={styles.violationNotice}>
                  ⚠ {result.violations} violation{result.violations > 1 ? 's' : ''} recorded during examination
                </div>
              )}
            </div>
            <div className={styles.testHeaderRight}>
              <div className={styles.testMeta}>
                <div className={styles.testMetaItem}><span className={styles.metaLabel}>Total Questions</span><span className={styles.metaValue}>{totalQ}</span></div>
                <div className={styles.testMetaItem}><span className={styles.metaLabel}>Max Marks</span><span className={styles.metaValue}>{result.totalPossibleScore || totalQ}</span></div>
                <div className={styles.testMetaItem}><span className={styles.metaLabel}>Duration</span><span className={styles.metaValue}>{timeMins}m {timeSecs}s</span></div>
                <div className={styles.testMetaItem}><span className={styles.metaLabel}>Neg. Mark</span><span className={styles.metaValue}>{test?.negativeMarking || 'None'}</span></div>
              </div>
            </div>
          </div>

          {/* SCORE SUMMARY BAND */}
          <div className={styles.scoreBand}>
            <div className={styles.scoreBandCircle} style={{ borderColor: scoreColor }}>
              <div className={styles.scoreBandPct} style={{ color: scoreColor }}>{pct}%</div>
              <div className={styles.scoreBandGrade} style={{ color: scoreColor }}>{grade}</div>
            </div>
            <div className={styles.scoreBandDivider} />
            <div className={styles.scoreBandStats}>
              {[
                { val: result.correct ?? result.totalCorrect ?? 0, label: 'Correct', color: '#22c55e', bg: 'rgba(34,197,94,.08)' },
                { val: result.wrong ?? result.totalWrong ?? 0, label: 'Wrong', color: '#ef4444', bg: 'rgba(239,68,68,.08)' },
                { val: result.skipped ?? result.totalSkipped ?? 0, label: 'Skipped', color: '#94a3b8', bg: 'rgba(148,163,184,.08)' },
                { val: result.totalScore ?? result.score ?? 0, label: 'Score Obtained', color: '#3b82f6', bg: 'rgba(59,130,246,.08)' },].map(({ val, label, color, bg }) => (
                  <div key={label} className={styles.scoreStat} style={{ background: bg }}>
                    <div className={styles.scoreStatVal} style={{ color }}>{val}</div>
                    <div className={styles.scoreStatLabel}>{label}</div>
                  </div>
                ))}
            </div>
          </div>

          {/* PROGRESS BAR ROW */}
          <div className={styles.progressRow}>
            <div className={styles.progressLabel}>Score Progress</div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFillCorrect} style={{ width: `${totalQ > 0 ? ((result.correct || 0) / totalQ) * 100 : 0}%` }} />
              <div className={styles.progressFillWrong} style={{ width: `${totalQ > 0 ? ((result.wrong || 0) / totalQ) * 100 : 0}%` }} />
              <div className={styles.progressFillSkipped} style={{ width: `${totalQ > 0 ? ((result.skipped || 0) / totalQ) * 100 : 0}%` }} />
            </div>
            <div className={styles.progressLegend}>
              <span><span className={styles.dot} style={{ background: '#22c55e' }} /> Correct</span>
              <span><span className={styles.dot} style={{ background: '#ef4444' }} /> Wrong</span>
              <span><span className={styles.dot} style={{ background: '#94a3b8' }} /> Skipped</span>
            </div>
          </div>

          {/* TABS */}
          {/* TABS */}
          <div className={styles.tabs}>
            {TABS.map(t => (
              <button
                key={t.id}
                className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
                onClick={() => { setTab(t.id); if (t.id === 'history') loadHistory() }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ── OVERVIEW TAB ── */}
          {tab === 'overview' && (
            <div className={styles.overviewGrid}>
              {/* ── EXAM READINESS SCORE ── */}
              <div className={styles.card} style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg,#0b1120 60%,rgba(59,130,246,.06))', border: `1px solid ${readinessColor}40` }}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitle}>🎯 EXAM READINESS SCORE</div>
                  <span style={{ fontSize: '.68rem', color: '#475569', background: '#0d1628', border: '1px solid #1e2d45', padding: '3px 10px', borderRadius: 4 }}>AI-Powered Analysis</span>
                </div>
                <div style={{ padding: '16px 20px', display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Big score circle */}
                  <div style={{ textAlign: 'center', minWidth: 100 }}>
                    <div style={{ fontSize: '3rem', fontWeight: 900, color: readinessColor, lineHeight: 1 }}>{readinessScore}</div>
                    <div style={{ fontSize: '.65rem', color: '#475569', marginTop: 4, textTransform: 'uppercase', letterSpacing: '1px' }}>/ 100</div>
                    <div style={{ marginTop: 8, fontSize: '.78rem', fontWeight: 700, color: readinessColor, background: `${readinessColor}18`, padding: '3px 12px', borderRadius: 20 }}>{readinessLabel} Readiness</div>
                  </div>
                  {/* Divider */}
                  <div style={{ width: 1, height: 80, background: '#1e2d45', flexShrink: 0 }} />
                  {/* Breakdown */}
                  <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { label: 'Accuracy Weight (45%)', val: Math.round(pct * 0.45), max: 45, color: '#3b82f6' },
                      { label: 'Difficulty Score (25%)', val: Math.round(((byDiff['Hard']?.correct || 0) / (byDiff['Hard']?.total || 1)) * 25), max: 25, color: '#a78bfa' },
                      { label: 'Speed Score (20%)', val: Math.round(Math.min(1, avgMs > 0 ? 90000 / avgMs : 0.5) * 20), max: 20, color: '#22c55e' },
                      { label: 'Consistency (10%)', val: Math.round((streakData.filter(d => d.correct).length / (streakData.length || 1)) * 10), max: 10, color: '#f59e0b' },
                    ].map((row, i) => (
                      <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.68rem', color: '#64748b', marginBottom: 3 }}>
                          <span>{row.label}</span><span style={{ color: row.color, fontWeight: 700 }}>{row.val}/{row.max}</span>
                        </div>
                        <div style={{ height: 5, background: '#1e2d45', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${(row.val / row.max) * 100}%`, background: row.color, borderRadius: 4, transition: 'width .6s ease' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Divider */}
                  <div style={{ width: 1, height: 80, background: '#1e2d45', flexShrink: 0 }} />
                  {/* Prediction */}
                  <div style={{ minWidth: 160, textAlign: 'center' }}>
                    <div style={{ fontSize: '.65rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>Exam Clear Prediction</div>
                    <div style={{ fontSize: '2.2rem', fontWeight: 900, color: readinessColor }}>{clearChancePct}%</div>
                    <div style={{ fontSize: '.72rem', color: '#64748b', marginTop: 6, lineHeight: 1.5 }}>
                      chance to clear if you<br />maintain this level
                    </div>
                  </div>
                </div>
              </div>

              {/* Difficulty Performance */}
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitle}>Performance by Difficulty</div>
                </div>
                <div className={styles.diffGrid}>
                  {[['Easy', '#22c55e'], ['Medium', '#f59e0b'], ['Hard', '#ef4444'], ['Expert', '#a78bfa']].map(([d, color]) => {
                    const data = byDiff[d] || { correct: 0, total: 0 }
                    const p = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0
                    return (
                      <div key={d} className={styles.diffCard}>
                        <div className={styles.diffCardTop}>
                          <span className={styles.diffLabel} style={{ color }}>{d}</span>
                          <span className={styles.diffScore} style={{ color }}>{data.correct}/{data.total}</span>
                        </div>
                        <div className={styles.diffBar}>
                          <div className={styles.diffBarFill} style={{ width: `${p}%`, background: color }} />
                        </div>
                        <div className={styles.diffPct} style={{ color }}>{p}%</div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* ── USER TYPE ── */}
              <div className={styles.card}>
                <div className={styles.cardHeader}><div className={styles.cardTitle}>🧬 YOUR EXAM PERSONA</div></div>
                <div style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: userType.color, marginBottom: 8 }}>{userType.type}</div>
                  <div style={{ fontSize: '.82rem', color: '#94a3b8', lineHeight: 1.7 }}>{userType.desc}</div>
                  <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 6, padding: '8px 16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '.95rem', fontWeight: 700, color: '#3b82f6' }}>{avgMs > 0 ? fmt(avgMs) : '—'}</div>
                      <div style={{ fontSize: '.6rem', color: '#64748b', textTransform: 'uppercase' }}>Avg Time/Q</div>
                    </div>
                    <div style={{ background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 6, padding: '8px 16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '.95rem', fontWeight: 700, color: scoreColor }}>{pct}%</div>
                      <div style={{ fontSize: '.6rem', color: '#64748b', textTransform: 'uppercase' }}>Accuracy</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── SCORE IMPROVEMENT SIMULATOR ── */}
              <div className={styles.card} style={{ gridColumn: '1 / -1' }}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitle}>📈 SCORE IMPROVEMENT SIMULATOR</div>
                  <span style={{ fontSize: '.68rem', color: '#475569' }}>What if you improved?</span>
                </div>
                <div style={{ padding: '16px 20px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {simScenarios.map((s, i) => (
                    <div key={i} style={{ flex: 1, minWidth: 160, background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 8, padding: '16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{s.icon}</div>
                      <div style={{ fontSize: '.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: 4 }}>{s.label}</div>
                      <div style={{ fontSize: '.68rem', color: '#475569', marginBottom: 12 }}>{s.desc}</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <span style={{ fontSize: '.9rem', color: '#475569', fontWeight: 700 }}>{pct}%</span>
                        <span style={{ color: '#334155' }}>→</span>
                        <span style={{ fontSize: '1.1rem', color: '#22c55e', fontWeight: 900 }}>{s.newScore}%</span>
                      </div>
                      <div style={{ marginTop: 8, height: 4, background: '#1e2d45', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${s.newScore}%`, background: '#22c55e', borderRadius: 4, transition: 'width .6s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>


              {/* Topic Breakdown */}
              {bySC.length > 0 && (
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardTitle}>Topic-wise Breakdown</div>
                  </div>
                  <div className={styles.topicTable}>
                    <div className={styles.topicTableHead}>
                      <span>Topic</span>
                      <span>Correct</span>
                      <span>Total</span>
                      <span>Accuracy</span>
                      <span>Progress</span>
                    </div>
                    {bySC.map((sc, i) => {
                      const p = sc.totalQuestions > 0 ? Math.round((sc.correct / sc.totalQuestions) * 100) : 0
                      const color = p >= 70 ? '#22c55e' : p >= 40 ? '#f59e0b' : '#ef4444'
                      return (
                        <div key={i} className={styles.topicTableRow}>
                          <span className={styles.topicName}>{sc.subject} — {sc.topic}</span>
                          <span style={{ color: '#22c55e', fontWeight: 700 }}>{sc.correct}</span>
                          <span style={{ color: '#94a3b8' }}>{sc.totalQuestions}</span>
                          <span style={{ color, fontWeight: 700 }}>{p}%</span>
                          <div className={styles.topicBar}>
                            <div style={{ width: `${p}%`, background: color, height: '100%', borderRadius: 4, transition: 'width .5s ease' }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ── QUESTIONS TAB ── */}
          {tab === 'questions' && (
            <div className={styles.card} style={{ marginTop: 4 }}>
              <div className={styles.cardHeader}><div className={styles.cardTitle}>QUESTION-WISE REVIEW</div></div>
              <div style={{ padding: '12px 16px 4px' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                  {['all', 'correct', 'wrong', 'skipped'].map(f => (
                    <button key={f} onClick={() => setReviewFilter(f)} style={{
                      padding: '5px 14px', borderRadius: 4, fontSize: '.7rem', fontWeight: 700,
                      cursor: 'pointer', border: '1px solid',
                      background: reviewFilter === f
                        ? f === 'correct' ? '#22c55e' : f === 'wrong' ? '#ef4444' : f === 'skipped' ? '#f59e0b' : '#3b82f6'
                        : 'transparent',
                      color: reviewFilter === f ? '#fff' : '#64748b',
                      borderColor: reviewFilter === f
                        ? f === 'correct' ? '#22c55e' : f === 'wrong' ? '#ef4444' : f === 'skipped' ? '#f59e0b' : '#3b82f6'
                        : '#1e2d45',
                      letterSpacing: '.3px',
                    }}>
                      {f === 'all' ? `All (${questions.length})`
                        : f === 'correct' ? `Correct (${questions.filter(q => q.isCorrect).length})`
                          : f === 'wrong' ? `Wrong (${questions.filter(q => !q.isCorrect && !q.isSkipped).length})`
                            : `Skipped (${questions.filter(q => q.isSkipped).length})`}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.qList} style={{ padding: '0 16px 16px' }}>
                {questions
                  .filter(qa =>
                    reviewFilter === 'all' ? true
                      : reviewFilter === 'correct' ? qa.isCorrect
                        : reviewFilter === 'wrong' ? (!qa.isCorrect && !qa.isSkipped)
                          : qa.isSkipped
                  )
                  .map((qa, i) => {
                    const q = qa.question
                    if (!q) return null
                    const statusColor = qa.isSkipped ? '#475569' : qa.isCorrect ? '#22c55e' : '#ef4444'
                    return (
                      <div key={i} className={styles.qCard} style={{ borderLeftColor: statusColor }}>
                        <div className={styles.qCardHead}>
                          <div className={styles.qCardHeadLeft}>
                            <span className={styles.qNum}>Q{i + 1}</span>
                            {VISUAL_TYPES.includes(q.type) && <span className={styles.qTypeBadge} style={{ color: '#38bdf8', background: 'rgba(56,189,248,.1)' }}>Visual</span>}
                            {qa.difficulty && (
                              <span className={styles.qDiffBadge} style={{
                                color: qa.difficulty === 'Easy' ? '#22c55e' : qa.difficulty === 'Medium' ? '#f59e0b' : qa.difficulty === 'Hard' ? '#ef4444' : '#a78bfa',
                                background: qa.difficulty === 'Easy' ? 'rgba(34,197,94,.1)' : qa.difficulty === 'Medium' ? 'rgba(245,158,11,.1)' : qa.difficulty === 'Hard' ? 'rgba(239,68,68,.1)' : 'rgba(167,139,250,.1)'
                              }}>{qa.difficulty}</span>
                            )}
                          </div>
                          <div className={styles.qCardHeadRight}>
                            <span className={styles.qStatusBadge} style={{ color: statusColor, background: `${statusColor}18`, borderColor: `${statusColor}40` }}>
                              {qa.isSkipped ? '— Skipped' : qa.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                            </span>
                            {qa.isCorrect && <span className={styles.qPoints}>+{qa.pointsEarned} pts</span>}
                          </div>
                        </div>
                        <div className={styles.qText}>{q.questionText}</div>
                        {/* Your answer + correct answer */}
                        {qa.userAnswer !== null && (
                          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8, fontSize: '.78rem' }}>
                            <span style={{ color: '#64748b' }}>Your answer: <span style={{ color: qa.isCorrect ? '#22c55e' : qa.isSkipped ? '#f59e0b' : '#ef4444', fontWeight: 700 }}>{qa.userAnswer ?? 'Skipped'}</span></span>
                            {!qa.isCorrect && q.correctOptions?.[0] !== undefined && (
                              <span style={{ color: '#64748b' }}>Correct: <span style={{ color: '#22c55e', fontWeight: 700 }}>{q.correctOptions[0]}</span></span>
                            )}
                          </div>
                        )}
                        {q.explanation && (
                          <div style={{ marginTop: 10, fontSize: '.75rem', color: '#94a3b8', background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 6, padding: '8px 12px', lineHeight: 1.6 }}>
💡 {typeof q.explanation === 'string'
  ? q.explanation
  : q.explanation?.howToSolve || q.explanation?.whatIsAsked || ''}
                            </div>
                        )}
                      </div>
                    )
                  })
                }
              </div>
            </div>
          )}

          {/* ── TIME ANALYSIS TAB ── */}
          {tab === 'time' && (
            <div className={styles.card} style={{ marginTop: 4 }}>
              <div className={styles.cardHeader}><div className={styles.cardTitle}>PER-QUESTION TIME BREAKDOWN</div></div>
              {qTimes.every(t => t === 0)
                ? <p style={{ color: '#64748b', textAlign: 'center', padding: 24 }}>No per-question time data available.</p>
                : (
                  <div style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                      {[
                        { label: 'Total Time', val: fmt(totalMsNum), color: '#3b82f6' },
                        { label: 'Avg/Question', val: fmt(avgMs), color: '#a78bfa' },
                        { label: 'Fastest', val: fmt(Math.min(...qTimes.filter(Boolean))), color: '#22c55e' },
                        { label: 'Slowest', val: fmt(Math.max(...qTimes)), color: '#ef4444' },
                      ].map((s, i) => (
                        <div key={i} style={{ flex: 1, minWidth: 90, background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 6, padding: '12px 16px', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: s.color }}>{s.val}</div>
                          <div style={{ fontSize: '.6rem', color: '#64748b', marginTop: 4, textTransform: 'uppercase', letterSpacing: '.8px' }}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {qTimes.map((ms, i) => {
                        const maxT = Math.max(...qTimes)
                        const isWrong = !questions[i]?.isCorrect
                        const barW = maxT > 0 ? (ms / maxT) * 100 : 0
                        return (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, fontSize: '.7rem', color: '#64748b', textAlign: 'right', flexShrink: 0 }}>Q{i + 1}</div>
                            <div style={{ flex: 1, background: '#1e2d45', borderRadius: 4, height: 18, overflow: 'hidden' }}>
                              <div style={{
                                height: '100%', borderRadius: 4, transition: 'width .4s ease', width: `${barW}%`,
                                background: isWrong ? '#ef4444' : ms > avgMs * 1.5 ? '#f59e0b' : '#22c55e'
                              }} />
                            </div>
                            <div style={{ width: 36, fontSize: '.7rem', color: '#94a3b8', flexShrink: 0 }}>{fmt(ms)}</div>
                            {isWrong && <span style={{ fontSize: '.7rem' }}>✗</span>}
                          </div>
                        )
                      })}
                    </div>
                    <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: '.68rem', color: '#64748b' }}>
                      <span style={{ color: '#22c55e' }}>● Correct</span>
                      <span style={{ color: '#f59e0b' }}>● Slow</span>
                      <span style={{ color: '#ef4444' }}>● Wrong</span>
                    </div>
                  </div>
                )
              }
            </div>
          )}

          {/* ── WEAK AREAS TAB ── */}
          {tab === 'weak' && (
            <div className={styles.card} style={{ marginTop: 4 }}>
              <div className={styles.cardHeader}><div className={styles.cardTitle}>WEAK AREA ANALYSIS</div></div>
              <div style={{ padding: '16px 20px' }}>
                {weakTopics.length === 0
                  ? <p style={{ color: '#22c55e', textAlign: 'center', padding: 20 }}>🎉 No weak areas found!</p>
                  : weakTopics.map((t, i) => (
                    <div key={i} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: '.82rem', fontWeight: 600, color: '#cbd5e1', textTransform: 'capitalize' }}>
                          {t.type.replace(/_/g, ' ')}
                        </span>
                        <span style={{ fontSize: '.75rem', color: t.wrong > 2 ? '#ef4444' : '#f59e0b', fontWeight: 700 }}>
                          {t.wrong} wrong
                        </span>
                      </div>
                      <div style={{ background: '#1e2d45', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', borderRadius: 4, width: `${100 - t.accuracy}%`,
                          background: t.wrong > 2 ? '#ef4444' : '#f59e0b', transition: 'width .4s ease'
                        }} />
                      </div>
                      <div style={{ fontSize: '.68rem', color: '#64748b', marginTop: 4 }}>{t.wrong} mistakes — needs practice</div>
                    </div>
                  ))
                }
                {slowQs.length > 0 && (
                  <>
                    <div style={{ fontWeight: 700, fontSize: '.78rem', color: '#94a3b8', margin: '20px 0 10px', textTransform: 'uppercase', letterSpacing: '1px' }}>TIME WEAK AREAS</div>
                    {slowQs.map((sq, i) => (
                      <div key={i} style={{ background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 6, padding: '10px 14px', marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '.82rem', fontWeight: 600, color: '#cbd5e1' }}>{sq.label}</span>
                          <span style={{ color: '#ef4444', fontWeight: 700, fontSize: '.78rem' }}>{fmt(sq.ms)}</span>
                        </div>
                        <div style={{ fontSize: '.7rem', color: '#64748b', marginTop: 4 }}>
                          {Math.round((sq.ms - avgMs) / 1000)}s slower than average
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {tab === 'history' && (
            <div className={styles.card} style={{ marginTop: 4 }}>
              <div className={styles.cardHeader}><div className={styles.cardTitle}>PREVIOUS ATTEMPTS — {test?.subject || test?.title || ''}</div></div>
              <div style={{ padding: '16px 20px' }}>
                {!user
                  ? <p style={{ color: '#64748b', textAlign: 'center', padding: 20 }}>Login to see your history</p>
                  : historyLoading
                    ? <p style={{ color: '#64748b', textAlign: 'center', padding: 20 }}>Loading history…</p>
                    : history.length === 0
                      ? <p style={{ color: '#64748b', textAlign: 'center', padding: 20 }}>No previous attempts found</p>
                      : (
                        <>
                          {history[0] && (
                            <div style={{ background: '#0b1120', border: '1px solid #1e2d45', borderRadius: 6, padding: '14px 16px', marginBottom: 16 }}>
                              <div style={{ fontSize: '.65rem', color: '#64748b', marginBottom: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.8px' }}>vs Last Attempt</div>
                              {[
                                { label: 'Score', cur: result.totalScore, prev: history[0].score },
                                { label: 'Accuracy', cur: pct, prev: Math.round(history[0].accuracyPercentage) },
                                { label: 'Correct', cur: result.correct, prev: history[0].correct },
                              ].map((row, i) => {
                                const improved = row.cur >= row.prev
                                return (
                                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <span style={{ fontSize: '.78rem', color: '#64748b' }}>{row.label}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '.78rem' }}>
                                      <span style={{ color: '#475569' }}>{row.prev}</span>
                                      <span style={{ color: '#334155' }}>→</span>
                                      <span style={{ fontWeight: 700, color: improved ? '#22c55e' : '#ef4444' }}>
                                        {row.cur} {improved ? '↑' : '↓'}
                                      </span>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                          {history.map((h, i) => (
                            <div key={i} style={{ background: '#0b1120', border: '1px solid #1e2d45', borderLeft: '3px solid #1e2d45', borderRadius: 6, padding: '12px 16px', marginBottom: 8 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                <span style={{ fontSize: '.72rem', color: '#64748b', fontWeight: 600 }}>Attempt {history.length - i}</span>
                                <span style={{ fontSize: '.72rem', color: '#64748b' }}>
                                  {h.createdAt ? new Date(h.createdAt).toLocaleDateString('en-IN') : ''}
                                </span>
                              </div>
                              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                                {[
                                  { label: 'Score', val: h.score, color: '#3b82f6' },
                                  { label: 'Accuracy', val: `${Math.round(h.accuracyPercentage)}%`, color: h.accuracyPercentage >= 60 ? '#22c55e' : '#ef4444' },
                                  { label: 'Correct', val: `${h.correct}/${h.totalQuestions}`, color: '#22c55e' },
                                  { label: 'Time', val: h.durationSeconds ? fmt(h.durationSeconds * 1000) : '—', color: '#94a3b8' },
                                ].map((s, j) => (
                                  <div key={j} style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '.95rem', fontWeight: 700, color: s.color }}>{s.val}</div>
                                    <div style={{ fontSize: '.6rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '.5px' }}>{s.label}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </>
                      )
                }
              </div>
            </div>
          )}

          {/* ── PERFORMANCE FLOW (under overview tab) ── */}
          {tab === 'overview' && streakData.some(d => d.ms > 0) && (
            <div className={styles.card}>
              <div className={styles.cardHeader}><div className={styles.cardTitle}>PERFORMANCE FLOW</div></div>
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 80 }}>
                  {streakData.map((d, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <div style={{
                        width: '100%', borderRadius: '3px 3px 0 0',
                        height: `${Math.min(100, (d.ms / Math.max(...streakData.map(x => x.ms || 1))) * 100)}%`,
                        minHeight: 4,
                        background: d.correct ? '#22c55e' : '#ef4444',
                        transition: 'height .3s ease',
                      }} />
                      <div style={{ fontSize: '.55rem', color: '#475569' }}>Q{d.q}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: '.68rem', color: '#64748b' }}>
                  <span style={{ color: '#22c55e' }}>● Correct</span>
                  <span style={{ color: '#ef4444' }}>● Wrong</span>
                  <span>Height = time spent</span>
                </div>
              </div>
            </div>
          )}
          {/* BOTTOM ACTIONS */}
          <div className={styles.bottomActions}>
            <button className={styles.btnSecondary} onClick={() => router.push('/')}>← Back to Dashboard</button>
            <button className={styles.btnPrimary} onClick={() => router.push(retakePath)}>↻ Retake Test</button>
          </div>

        </div>

        {/* SIDEBAR */}
        <div className={styles.sidebar}>

          {/* Result Summary */}
          <div className={styles.sideCard}>
            <div className={styles.sideCardTitle}>RESULT SUMMARY</div>
            <div className={styles.sideRows}>
              <div className={styles.sideRow}><span className={styles.sideRowLabel}>Test Name</span><span className={styles.sideRowVal}>{test?.title || '—'}</span></div>
              <div className={styles.sideRow}><span className={styles.sideRowLabel}>Score Obtained</span><span className={styles.sideRowVal} style={{ color: scoreColor }}>{result.totalScore ?? '—'}</span></div>
              <div className={styles.sideRow}><span className={styles.sideRowLabel}>Max Score</span><span className={styles.sideRowVal}>{result.totalPossibleScore || totalQ}</span></div>
              <div className={styles.sideRow}><span className={styles.sideRowLabel}>Accuracy</span><span className={styles.sideRowVal} style={{ color: scoreColor }}>{pct}%</span></div>
              <div className={styles.sideRow}><span className={styles.sideRowLabel}>Time Taken</span><span className={styles.sideRowVal}>{timeMins}m {timeSecs}s</span></div>
              <div className={styles.sideRow}><span className={styles.sideRowLabel}>Status</span><span className={styles.sideRowVal} style={{ color: result.status === 'timed_out' ? '#ef4444' : '#22c55e' }}>{result.status === 'timed_out' ? 'Timed Out' : 'Completed'}</span></div>
            </div>
          </div>

          {/* Question Palette Legend */}
          <div className={styles.sideCard}>
            <div className={styles.sideCardTitle}>QUESTION PALETTE</div>
            <div className={styles.paletteLegend}>
              <div className={styles.paletteItem}>
                <span className={styles.paletteDot} style={{ background: '#22c55e' }}>{result.correct ?? 0}</span>
                <span className={styles.paletteItemLabel}>Answered Correctly</span>
              </div>
              <div className={styles.paletteItem}>
                <span className={styles.paletteDot} style={{ background: '#ef4444' }}>{result.wrong ?? 0}</span>
                <span className={styles.paletteItemLabel}>Answered Incorrectly</span>
              </div>
              <div className={styles.paletteItem}>
                <span className={styles.paletteDot} style={{ background: '#475569' }}>{result.skipped ?? 0}</span>
                <span className={styles.paletteItemLabel}>Not Attempted</span>
              </div>
              <div className={styles.paletteItem}>
                <span className={styles.paletteDot} style={{ background: '#1e293b', border: '1.5px solid #334155' }}>{totalQ}</span>
                <span className={styles.paletteItemLabel}>Total Questions</span>
              </div>
            </div>
          </div>

          {/* Grade Info */}
          <div className={styles.sideCard} style={{ borderColor: `${scoreColor}40` }}>
            <div className={styles.sideCardTitle}>PERFORMANCE GRADE</div>
            <div className={styles.gradeDisplay}>
              <div className={styles.gradeBig} style={{ color: scoreColor }}>{grade}</div>
              <div className={styles.gradeDesc} style={{ color: scoreColor }}>
                {pct >= 90 ? 'Outstanding' : pct >= 80 ? 'Excellent' : pct >= 70 ? 'Good' : pct >= 60 ? 'Average' : pct >= 50 ? 'Below Average' : 'Needs Improvement'}
              </div>
              <div className={styles.gradeRange}>Score Range: {pct}%</div>
            </div>
          </div>

          {/* ── ACTION PLAN ── */}
          <div className={styles.sideCard}>
            <div className={styles.sideCardTitle}>🧭 NEXT ACTION PLAN</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {[
                pct < 60 && { icon: '📚', text: 'Focus on concept clarity — revise all wrong questions', priority: 'high' },
                avgMs > 120000 && { icon: '⏱️', text: 'Practice timed mini-tests to improve speed', priority: 'high' },
                skipped > 3 && { icon: '📋', text: `Attempt all questions — you skipped ${skipped}`, priority: 'medium' },
                wrong > correct && { icon: '🎯', text: 'Avoid guessing — attempt only known questions', priority: 'medium' },
                weakTopics[0] && { icon: '🔴', text: `Revise "${weakTopics[0].type.replace(/_/g, ' ')}" — most errors here`, priority: 'high' },
                pct >= 80 && { icon: '🏆', text: 'Great score! Push for speed improvements next mock', priority: 'low' },
              ].filter(Boolean).slice(0, 4).map((action, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: '#070d1a', border: `1px solid ${action.priority === 'high' ? '#ef444440' : action.priority === 'medium' ? '#f59e0b40' : '#22c55e40'}`, borderRadius: 6, padding: '8px 10px' }}>
                  <span style={{ fontSize: '1rem', flexShrink: 0 }}>{action.icon}</span>
                  <span style={{ fontSize: '.72rem', color: '#94a3b8', lineHeight: 1.5 }}>{action.text}</span>
                </div>
              ))}
            </div>
          </div>

          {isDemoMode && (
            <div className={styles.demoNotice}>
              ⚠ Demo Mode — This result is not saved to your official record.
            </div>
          )}

        </div>
      </div>

    </div>
  )
}
