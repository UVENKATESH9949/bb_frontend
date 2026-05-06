import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import api from '../../../utils/api'
import { mockDemoTest, mockDemoAttempt } from '../mockDemoData'
import styles from '../MockTestPage.module.css'

const IS_DEMO_ID = 'demo-attempt-001'

const INSTRUCTIONS = [
  'The examination timer starts automatically once you click "Proceed to Examination". It cannot be paused.',
  'All questions are presented in English only. Language settings cannot be changed mid-examination.',
  'Use the Question Palette on the right side of the screen to navigate directly to any question.',
  'You may mark questions for review using the "Mark for Review" button and revisit them before final submission.',
  'Answers can be changed any number of times before final submission. Only the last saved response is recorded.',
  'The test auto-submits when the timer reaches zero. Ensure all responses are saved before time expires.',
  'Do not close the browser tab or navigate away. Doing so will terminate the session and count as an attempt.',
  'Use of calculators, mobile devices, or any electronic gadgets is strictly prohibited during the examination.',
  'In case of any technical issue, immediately notify the invigilator. Do not close or refresh the window.',
  'Results will be declared within 10 working days on the official portal.',
]

const PALETTE_LEGEND = [
  { color: '#6B3D9E', label: 'Answered & Marked for Review' },
  { color: '#1A7A4A', label: 'Answered' },
  { color: '#8C1A1A', label: 'Not Answered & Marked for Review' },
  { color: '#FFFFFF', border: '#D1D9E2', label: 'Not Answered' },
  { color: '#F2F4F7', border: '#D1D9E2', label: 'Not Visited' },
]

export default function MockTestInstructionsPage() {
  const router = useRouter()
  const { sessionId } = router.query

  const isDemo = sessionId === IS_DEMO_ID

  const [test,      setTest]      = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [starting,  setStarting]  = useState(false)
  const [declared,  setDeclared]  = useState(false)
  const [error,     setError]     = useState('')

  // ── Load test metadata ───────────────────────────────────────────────────
  useEffect(() => {
    if (!sessionId) return
    try {
      const stored = JSON.parse(sessionStorage.getItem('mockState') || '{}')
      if (!stored.test && isDemo) {
        sessionStorage.setItem('mockState', JSON.stringify({
          attempt: mockDemoAttempt,
          test: mockDemoTest,
        }))
        setTest(mockDemoTest)
      } else {
        setTest(stored.test)
      }
    } catch {
      setError('Failed to load test data. Please return to the dashboard and try again.')
    }
    setLoading(false)
  }, [sessionId])

  // ── Start / navigate to play page ────────────────────────────────────────
  const handleStart = () => {
    if (!declared) return
    router.push(`/mock/${sessionId}/MockTestPlayPage`)
  }

  // ── Render: loading ───────────────────────────────────────────────────────
  if (loading || !sessionId) {
    return (
      <div className={styles.loadingWrap}>
        <div className={styles.loadingInner}>
          <div className={styles.loadSpinner} />
          <div className={styles.loadText}>Initialising examination session…</div>
        </div>
      </div>
    )
  }

  // ── Render: not found ─────────────────────────────────────────────────────
  if (!test) {
    return (
      <div className={styles.errorWrap}>
        <div className={styles.errorCode}>404</div>
        <div className={styles.errorMsg}>{error || 'Examination not found or session has expired.'}</div>
        <button className={styles.errorBtn} onClick={() => router.push('/mock/select')}>
          Return to Dashboard
        </button>
      </div>
    )
  }

  const dist = test.distribution || {}
  const difficultyLevels = [
    { label: 'Easy',   pct: dist.easy   || 0, color: '#1A7A4A', bg: '#E8F5EE' },
    { label: 'Medium', pct: dist.medium || 0, color: '#7A6A10', bg: '#FDF6E3' },
    { label: 'Hard',   pct: dist.hard   || 0, color: '#8C3A1A', bg: '#FAF0EA' },
    { label: 'Expert', pct: dist.expert || 0, color: '#4A1A8C', bg: '#EEE9F9' },
  ]

  return (
    <div className={styles.instrPage}>

      {/* ── Top Header Bar ─────────────────────────────────────────────── */}
      <header className={styles.instrHeader}>
        <div className={styles.instrHeaderLeft}>
          <div className={styles.instrHeaderLogo}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="2" width="7" height="7" fill="#fff" rx="1" />
              <rect x="11" y="2" width="7" height="7" fill="#4A8FD4" rx="1" />
              <rect x="2" y="11" width="7" height="7" fill="#4A8FD4" rx="1" />
              <rect x="11" y="11" width="7" height="7" fill="#fff" rx="1" />
            </svg>
          </div>
          <div>
            <div className={styles.instrHeaderOrg}>Examination Management System</div>
            <div className={styles.instrHeaderVersion}>Secure CBT Portal · v4.2</div>
          </div>
        </div>
        <div className={styles.instrHeaderRight}>
          {isDemo && (
            <div className={styles.demoBadge}>⚗ Demo Mode</div>
          )}
          <div className={styles.instrHeaderMeta}>
            <span className={styles.instrHeaderMetaLabel}>Session ID</span>
            <span className={styles.instrHeaderMetaVal}>{sessionId}</span>
          </div>
          <div className={styles.instrHeaderDot} />
        </div>
      </header>

      {/* ── Alert Strip ────────────────────────────────────────────────── */}
      <div className={styles.instrAlertStrip}>
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="#4A8FD4" strokeWidth="1.5" />
          <path d="M7 4v3M7 9.5v.5" stroke="#4A8FD4" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span>Read all instructions carefully before proceeding. The examination cannot be paused once started.</span>
      </div>

      {/* ── Main Content ───────────────────────────────────────────────── */}
      <div className={styles.instrBody}>

        {/* Breadcrumb */}
        <div className={styles.instrBreadcrumb}>
          <span onClick={() => router.push('/mock/select')} className={styles.instrBreadcrumbLink}>
            Dashboard
          </span>
          <span className={styles.instrBreadcrumbSep}>›</span>
          <span onClick={() => router.push('/mock/select')} className={styles.instrBreadcrumbLink}>
            My Examinations
          </span>
          <span className={styles.instrBreadcrumbSep}>›</span>
          <span className={styles.instrBreadcrumbCurrent}>Instructions</span>
        </div>

        <div className={styles.instrGrid}>

          {/* ── LEFT COLUMN ──────────────────────────────────────────── */}
          <div className={styles.instrLeft}>

            {/* Exam Identity Card */}
            <div className={styles.instrMainCard}>
              <div className={styles.instrMainCardHeader}>
                <div className={styles.instrMainCardHeaderTop}>
                  <div className={styles.instrTagRow}>
                    <span className={styles.instrTagBlue}>Computer Based Test</span>
                    <span className={styles.instrTagGreen}>Active</span>
                    {isDemo && <span className={styles.instrTagAmber}>Demo</span>}
                  </div>
                  <div className={styles.instrExamTitle}>{test.title}</div>
                  {test.description && (
                    <div className={styles.instrExamDesc}>{test.description}</div>
                  )}
                </div>
                <div className={styles.instrTimerBox}>
                  <div className={styles.instrTimerVal}>
                    {String(Math.floor(test.timeLimitMinutes / 60)).padStart(2, '0')}:
                    {String(test.timeLimitMinutes % 60).padStart(2, '0')}:00
                  </div>
                  <div className={styles.instrTimerLabel}>Duration</div>
                </div>
              </div>

              {/* Stats strip */}
              <div className={styles.instrStatsStrip}>
                {[
                  ['Questions', test.totalQuestions],
                  ['Duration',  `${test.timeLimitMinutes} min`],
                  ['Attempts',  test.attemptsAllowed === 0 ? '∞' : test.attemptsAllowed],
                  ['Sections',  test.sections?.length || '—'],
                  ['Neg. Mark', test.negativeMarking ? '-1/3' : 'None'],
                ].map(([label, val], i) => (
                  <div key={label} className={styles.instrStatCell} data-last={i === 4}>
                    <div className={styles.instrStatCellVal}>{val}</div>
                    <div className={styles.instrStatCellLabel}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Difficulty distribution */}
              <div className={styles.instrCardSection}>
                <div className={styles.instrCardSectionTitle}>Question Distribution</div>
                <div className={styles.instrDiffGrid}>
                  {difficultyLevels.map(({ label, pct, color, bg }) => (
                    <div key={label} className={styles.instrDiffItem}>
                      <div className={styles.instrDiffHeader}>
                        <span style={{ color, fontWeight: 700, fontSize: 12 }}>{label}</span>
                        <span className={styles.instrDiffPct}>{pct}%</span>
                      </div>
                      <div className={styles.instrDiffTrack}>
                        <div
                          className={styles.instrDiffFill}
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                      <div className={styles.instrDiffCount}>
                        {Math.round((pct / 100) * test.totalQuestions)} questions
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Instructions Card */}
            <div className={styles.instrRulesCard}>
              <div className={styles.instrCardSectionTitle} style={{ marginBottom: 14 }}>
                General Instructions
              </div>
              <div className={styles.instrRulesList}>
                {INSTRUCTIONS.map((text, i) => (
                  <div key={i} className={styles.instrRuleRow}>
                    <span className={styles.instrRuleNum}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.instrRuleText}>{text}</span>
                  </div>
                ))}
                {/* Append custom instructions from test if present */}
                {test.instructions && (
                  <div className={styles.instrRuleRow}>
                    <span className={styles.instrRuleNum}>
                      {String(INSTRUCTIONS.length + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.instrRuleText}>{test.instructions}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Declaration */}
            <div className={styles.instrDeclaration}>
              <label className={styles.instrDeclLabel}>
                <input
                  type="checkbox"
                  checked={declared}
                  onChange={e => setDeclared(e.target.checked)}
                  className={styles.instrDeclCheck}
                />
                <span>
                  I hereby declare that I have read and understood all the instructions. I confirm
                  I am the registered candidate for this examination and that I will not engage in
                  any malpractice or impersonation.
                </span>
              </label>
            </div>

            {error && (
              <div className={styles.instrError}>{error}</div>
            )}

            {/* Action Buttons */}
            <div className={styles.instrActions}>
              <button
                className={styles.instrProceedBtn}
                onClick={handleStart}
                disabled={!declared || starting}
              >
                {starting ? (
                  'Initialising…'
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M4 8h8M10 5l3 3-3 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Proceed to Examination
                  </>
                )}
              </button>
              <button
                className={styles.instrSecondaryBtn}
                onClick={() => router.push('/mock/select')}
              >
                ← Back to Dashboard
              </button>
            </div>

          </div>

          {/* ── RIGHT SIDEBAR ─────────────────────────────────────────── */}
          <div className={styles.instrSidebar}>

            {/* Exam schedule card */}
            <div className={styles.instrSideCard}>
              <div className={styles.instrSideCardHeader}>Examination Details</div>
              <div className={styles.instrSideCardBody}>
                {[
                  ['Test Code',    test.code        || '—'],
                  ['Subject',      test.subject     || 'General'],
                  ['Max Marks',    test.maxMarks    || test.totalQuestions * 2],
                  ['Attempts Used', test.attemptsUsed ?? 0],
                  ['Allowed',      test.attemptsAllowed === 0 ? 'Unlimited' : test.attemptsAllowed],
                ].map(([k, v]) => (
                  <div key={k} className={styles.instrSideRow}>
                    <span className={styles.instrSideKey}>{k}</span>
                    <span className={styles.instrSideVal}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Palette legend */}
            <div className={styles.instrSideCard}>
              <div className={styles.instrSideCardHeader}>Question Palette Legend</div>
              <div className={styles.instrSideCardBody}>
                {PALETTE_LEGEND.map(({ color, border, label }) => (
                  <div key={label} className={styles.instrPaletteRow}>
                    <div
                      className={styles.instrPaletteSwatch}
                      style={{
                        background: color,
                        border: `1.5px solid ${border || color}`,
                        color: ['#FFFFFF', '#F2F4F7'].includes(color) ? '#888' : '#fff',
                        fontSize: 9,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'monospace',
                      }}
                    >
                      {!['#FFFFFF', '#F2F4F7'].includes(color) ? '12' : ''}
                    </div>
                    <span className={styles.instrPaletteLabel}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning notice */}
            <div className={styles.instrWarningCard}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                <path d="M7 1L1 12h12L7 1z" stroke="#8C1A1A" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M7 5.5V8M7 10v.5" stroke="#8C1A1A" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <div className={styles.instrWarningText}>
                <strong>Important:</strong> Do not refresh or close this browser window at any point during the examination.
                Your attempt will be recorded and marked as abandoned.
              </div>
            </div>

            {/* Helpdesk */}
            <div className={styles.instrHelpdeskCard}>
              <div className={styles.instrHelpdeskTitle}>Technical Helpdesk</div>
              <div className={styles.instrHelpdeskNum}>1800-XXX-XXXX</div>
              <div className={styles.instrHelpdeskNote}>Toll-free · Available during exam hours only</div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className={styles.instrFooter}>
        <span>© 2024 Examination Management System · All Rights Reserved</span>
        <span>EMS v4.2.1 · Secure Session Active</span>
      </footer>

    </div>
  )
}
