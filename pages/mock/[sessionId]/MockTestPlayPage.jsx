import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/router'
import api from '../../../utils/api'
import styles from '../Mocktestplaypage.module.css'
import MockQuestionRenderer from '../MockQuestionRenderer'
import { mockDemoAttempt, mockDemoTest } from '../mockDemoData'
import { useAuth } from '../../../context/AuthContext'
// inside component:


export default function MockTestPlayPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { sessionId: id } = router.query
  const { attempt: initAttempt, test } = (() => {
    try {
      if (typeof window === 'undefined') return {}
      return JSON.parse(sessionStorage.getItem('mockState') || '{}')
    } catch { return {} }
  })()
  const isDemoMode = !initAttempt || !test
  const activeTest = test || mockDemoTest
  const activeAttempt = initAttempt || mockDemoAttempt

  const [attempt, setAttempt] = useState(activeAttempt)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [marked, setMarked] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [panelOpen, setPanelOpen] = useState(true)
  const [, setVisualAnswers] = useState({})
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // ── Visual answers ──

  // ── Section state ──
  const hasSections = attempt?.sectionAttempts?.length > 0
  const [currentSection, setCurrentSection] = useState(attempt?.currentSection || 0)
  const [showSectionInstr, setShowSectionInstr] = useState(false)
  const [sectionSubmitting, setSectionSubmitting] = useState(false)
  const [sectionResult, setSectionResult] = useState(null)

  // ── Timers ──
  const [overallTime, setOverallTime] = useState((activeTest?.timeLimitMinutes || 60) * 60)
  const [sectionTime, setSectionTime] = useState(0)
  const [sectionTimerActive, setSectionTimerActive] = useState(false)
  const overallTimerRef = useRef(null)
  const sectionTimerRef = useRef(null)

  // ── Anti-cheat ──
  const [warnings, setWarnings] = useState(0)
  const [warningMsg, setWarningMsg] = useState('')
  const [showWarning, setShowWarning] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const MAX_WARNINGS = 3

  const startRef = useRef(Date.now())
  const warningRef = useRef(0)
  const submittingRef = useRef(false)

  // ─────────────────────────────────────────
  //  FULLSCREEN
  // ─────────────────────────────────────────
  const enterFullscreen = useCallback(() => {
    const el = document.documentElement
    if (el.requestFullscreen) el.requestFullscreen()
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen()
    else if (el.mozRequestFullScreen) el.mozRequestFullScreen()
  }, [])

  const exitFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen()
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen()
      else if (document.mozFullScreenElement && document.mozCancelFullScreen) document.mozCancelFullScreen()
    } catch (e) { }
  }, [])

  useEffect(() => {
    const onFSChange = () => {
      const fs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement)
      setIsFullscreen(fs)
      if (!fs && !showExitConfirm && !submittingRef.current) {
        triggerWarning('⚠️ You exited fullscreen! Return immediately.')
      }
    }
    document.addEventListener('fullscreenchange', onFSChange)
    document.addEventListener('webkitfullscreenchange', onFSChange)
    document.addEventListener('mozfullscreenchange', onFSChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFSChange)
      document.removeEventListener('webkitfullscreenchange', onFSChange)
      document.removeEventListener('mozfullscreenchange', onFSChange)
    }
  }, [showExitConfirm])

  useEffect(() => {
    if (!attempt) { router.push('/mock/select'); return }
    const t = setTimeout(() => enterFullscreen(), 300)
    if (hasSections) {
      const firstSection = activeTest?.sections?.[0]
      if (firstSection?.showInstructions) setShowSectionInstr(true)
      else startSectionTimer(0)
    }
    return () => clearTimeout(t)
  }, [])

  // ─────────────────────────────────────────
  //  ANTI-CHEAT
  // ─────────────────────────────────────────
  useEffect(() => {
    const onVisibility = () => { if (document.hidden && !submittingRef.current) triggerWarning('⚠️ Tab switch detected!') }
    const onBlur = () => { if (!submittingRef.current) triggerWarning('⚠️ Window focus lost!') }
    const block = e => e.preventDefault()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    document.addEventListener('copy', block)
    document.addEventListener('cut', block)
    document.addEventListener('paste', block)
    document.addEventListener('contextmenu', block)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('copy', block)
      document.removeEventListener('cut', block)
      document.removeEventListener('paste', block)
      document.removeEventListener('contextmenu', block)
    }
  }, [])

  const triggerWarning = useCallback((msg) => {
    if (submittingRef.current) return
    warningRef.current += 1
    setWarnings(warningRef.current)
    setWarningMsg(msg)
    setShowWarning(true)
    setTimeout(() => setShowWarning(false), 4000)
    if (warningRef.current >= MAX_WARNINGS) {
      setWarningMsg('🚨 3 violations! Auto-submitting test...')
      setShowWarning(true)
      setTimeout(() => handleSubmit(true, 'violations'), 2500)
    }
  }, [])

  // ─────────────────────────────────────────
  //  TIMERS
  // ─────────────────────────────────────────
  useEffect(() => {
    if (hasSections) return
    overallTimerRef.current = setInterval(() => {
      setOverallTime(t => {
        if (t <= 1) { clearInterval(overallTimerRef.current); handleSubmit(true, 'timeout'); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(overallTimerRef.current)
  }, [hasSections])

  const startSectionTimer = useCallback((sectionIdx) => {
    clearInterval(sectionTimerRef.current)
    const sectionDef = activeTest?.sections?.[sectionIdx]
    if (!sectionDef?.timeLimitMinutes) return
    setSectionTime(sectionDef.timeLimitMinutes * 60)
    setSectionTimerActive(true)
    sectionTimerRef.current = setInterval(() => {
      setSectionTime(t => {
        if (t <= 1) {
          clearInterval(sectionTimerRef.current)
          setSectionTimerActive(false)
          handleSectionSubmit(sectionIdx, true)
          return 0
        }
        return t - 1
      })
    }, 1000)
  }, [activeTest])

  const stopSectionTimer = useCallback(() => {
    clearInterval(sectionTimerRef.current)
    setSectionTimerActive(false)
  }, [])

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60), s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  // ─────────────────────────────────────────
  //  QUESTION / SECTION HELPERS
  // ─────────────────────────────────────────
  const questions = activeTest?.questions || []
  const sectionQuestions = hasSections
    ? questions.filter(q => q.sectionIndex === currentSection)
    : questions

  const localToGlobal = (localIdx) => {
    if (!hasSections) return localIdx
    let count = 0
    for (let i = 0; i < questions.length; i++) {
      if (questions[i].sectionIndex === currentSection) {
        if (count === localIdx) return i
        count++
      }
    }
    return localIdx
  }

  const globalIdx = localToGlobal(current)
  const qItem = questions[globalIdx]
  const q = qItem?.question ?? qItem   // supports both new backend shape and demo data
  const currentSectionDef = activeTest?.sections?.[currentSection]
  const sectionAttempt = attempt?.sectionAttempts?.[currentSection]

  const selectAnswer = (ans) => setAnswers(a => ({ ...a, [globalIdx]: ans }))
  const toggleMark = () => setMarked(m => ({ ...m, [globalIdx]: !m[globalIdx] }))

  const saveAnswer = (gIdx) => {
    if (isDemoMode) return
    const ans = answers[gIdx] ?? null
    const questionItem = questions[gIdx]
const question = questionItem?.question ?? questionItem
api.post(`/mock/${id}/answer?userId=${user?.id}`, {
      sessionId: parseInt(id),
      questionId: question?.id,
      userAnswer: ans !== null ? (typeof ans === 'string' ? ans : JSON.stringify(ans)) : null,
      timeTakenSeconds: Math.round((Date.now() - startRef.current) / 1000),
      isAttempted: ans !== null,
      isMarkedReview: marked[gIdx] || false
    }).catch(() => { })
  }

  const saveAndNext = () => {
    saveAnswer(globalIdx)
    if (current < sectionQuestions.length - 1) setCurrent(c => c + 1)
  }

  const goTo = (localIdx) => {
    saveAnswer(globalIdx)
    setCurrent(localIdx)
  }

  // ─────────────────────────────────────────
  //  SECTION SUBMIT
  // ─────────────────────────────────────────
  const handleSectionSubmit = useCallback(async (sectionIdx, timedOut = false) => {
    if (sectionSubmitting || submittingRef.current) return
    if (!timedOut) {
      const unanswered = sectionQuestions.filter((_, li) => answers[localToGlobal(li)] === undefined).length
      if (unanswered > 0) {
        setShowSubmitConfirm(true)
        return
      }
    }
    setSectionSubmitting(true)
    stopSectionTimer()
    for (let li = 0; li < sectionQuestions.length; li++) saveAnswer(localToGlobal(li))
    const timeTaken = sectionAttempt?.startedAt
      ? Math.round((Date.now() - new Date(sectionAttempt.startedAt).getTime()) / 1000) : 0
    if (isDemoMode) {
      setSectionSubmitting(false)
      handleSubmit(timedOut, timedOut ? 'timeout' : 'all_sections_done')
      return
    }
    try {
      const r = await api.post(`/mocktest/attempt/${attempt._id}/section-submit`, {
        sectionIndex: sectionIdx, timeTakenSeconds: timeTaken
      })
      setSectionResult({ ...r.data.sectionResult, title: currentSectionDef?.title })
      if (r.data.hasNextSection) {
        const nextSectionDef = activeTest?.sections?.[r.data.nextSectionIndex]
        setCurrentSection(r.data.nextSectionIndex)
        setCurrent(0)
        setVisualAnswers({})  // ← reset visual answers on section change
        setSectionSubmitting(false)
        if (nextSectionDef?.showInstructions) setShowSectionInstr(true)
        else { setSectionResult(null); startSectionTimer(r.data.nextSectionIndex) }
      } else {
        setSectionSubmitting(false)
        handleSubmit(false, 'all_sections_done')
      }
    } catch (err) {
      setSectionSubmitting(false)
      setErrorMsg('Section submit failed: ' + (err.response?.data?.error || 'Unknown error'))
      setShowErrorModal(true)
    }
  }, [sectionSubmitting, sectionQuestions, answers, currentSection, sectionAttempt, currentSectionDef, attempt, stopSectionTimer, startSectionTimer, isDemoMode, activeTest])

  const startCurrentSection = () => {
    setShowSectionInstr(false)
    setSectionResult(null)
    startSectionTimer(currentSection)
  }

  // ─────────────────────────────────────────
  //  FULL SUBMIT
  // ─────────────────────────────────────────
  const handleSubmit = useCallback(async (timedOut = false, reason = 'manual') => {
    if (submittingRef.current) return
    if (!timedOut && reason === 'manual') {
      setShowSubmitConfirm(true)
      return
    }
    submittingRef.current = true
    setSubmitting(true)
    clearInterval(overallTimerRef.current)
    clearInterval(sectionTimerRef.current)
    try { exitFullscreen() } catch { }
    saveAnswer(globalIdx)
    const timeTaken = Math.round((Date.now() - startRef.current) / 1000)
    if (isDemoMode) {
      const isAnswerCorrect = (question, userAnswer) => {
        if (question?.subQuestions?.length) {
          const answerMap = userAnswer && typeof userAnswer === 'object' ? userAnswer : {}
          return question.subQuestions.every(subQ => isAnswerCorrect(subQ, answerMap[subQ.id]))
        }
        const correctIdxs = question.correctOptions?.length
          ? question.correctOptions
          : (question.options || []).map((opt, idx) => (opt?.isCorrect || opt?.correct) ? idx : -1).filter(idx => idx >= 0)

        if (Array.isArray(userAnswer)) {
          return correctIdxs.length === userAnswer.length && correctIdxs.every(idx => userAnswer.includes(idx))
        }
        if (['fill_blank', 'code_fill'].includes(question.type)) {
          const accepted = question.acceptedAnswers?.length
            ? question.acceptedAnswers
            : [question.correctAnswer].filter(Boolean)
          return accepted.some(ans => String(ans).trim().toLowerCase() === String(userAnswer || '').trim().toLowerCase())
        }
        return correctIdxs.includes(userAnswer)
      }

      const questionsForResult = questions.map((item, index) => {
        const question = item.question ?? item
        const userAnswer = answers[index]
        const isSkipped = userAnswer === undefined || userAnswer === null
        const isCorrect = !isSkipped && isAnswerCorrect(question, userAnswer)

        return {
          question,
          difficulty: item.difficulty || question.difficulty,
          userAnswer,
          isSkipped,
          isCorrect,
          pointsEarned: isCorrect ? (question.points || 100) : 0,
        }
      })

      const totalCorrect = questionsForResult.filter(item => item.isCorrect).length
      const totalSkipped = questionsForResult.filter(item => item.isSkipped).length
      const totalWrong = questionsForResult.length - totalCorrect - totalSkipped
      const totalScore = questionsForResult.reduce((sum, item) => sum + (item.pointsEarned || 0), 0)
      const byDifficulty = questions.reduce((acc, item, index) => {
        const key = item.difficulty || 'Unknown'
        if (!acc[key]) acc[key] = { correct: 0, total: 0 }
        acc[key].total += 1
        if (questionsForResult[index]?.isCorrect) acc[key].correct += 1
        return acc
      }, {})

      //   navigate(`/mocktest/${id}/result`, {
      //     state: {
      //       test: activeTest,
      //       result: {
      //         status: timedOut ? 'timed_out' : 'submitted',
      //         accuracy: questions.length ? Math.round((totalCorrect / questions.length) * 100) : 0,
      //         totalCorrect,
      //         totalWrong,
      //         totalSkipped,
      //         totalScore,
      //         timeTakenSeconds: timeTaken,
      //         violations: warningRef.current,
      //         questions: questionsForResult,
      //         byDifficulty,
      //         bySubCategory: [],
      //         demoMode: true,
      //       },
      //     },
      //   })

      const demoResult = {
        test: activeTest,
        result: {
          status: timedOut ? 'timed_out' : 'submitted',
          accuracy: questions.length ? Math.round((totalCorrect / questions.length) * 100) : 0,
          totalCorrect,
          totalWrong,
          totalSkipped,
          totalScore,
          timeTakenSeconds: timeTaken,
          violations: warningRef.current,
          questions: questionsForResult,
          byDifficulty,
          bySubCategory: [],
          demoMode: true,
        },
      }
      sessionStorage.setItem('mockResult', JSON.stringify(demoResult))
      router.push(`/mock/${id}/MockTestResultPage`)
      return
    }
    try {
      const r = await api.post(`/mock/${id}/submit?userId=${user?.id}`, {
        timeTakenSeconds: timeTaken, timedOut, violations: warningRef.current
      })
      sessionStorage.setItem('mockResult', JSON.stringify({
        result: r.data?.data ?? r.data,
        test: activeTest
      }))
      router.push(`/mock/${id}/MockTestResultPage`)
    } catch (err) {
      submittingRef.current = false
      setSubmitting(false)
      setErrorMsg('Submit failed: ' + (err.response?.data?.error || 'Unknown error'))
      setShowErrorModal(true)
    }
  }, [globalIdx, answers, marked, attempt, id, activeTest, exitFullscreen, isDemoMode, questions])

  const handleExitRequest = () => setShowExitConfirm(true)
  const confirmExit = () => { setShowExitConfirm(false); handleSubmit(false, 'user_exit') }
  const cancelExit = () => { setShowExitConfirm(false); enterFullscreen() }

  const confirmSubmit = () => {
    setShowSubmitConfirm(false)
    if (hasSections) handleSectionSubmit(currentSection, false)
    else handleSubmit(false, 'manual')
  }

  const cancelSubmit = () => setShowSubmitConfirm(false)
  const closeError = () => setShowErrorModal(false)

  const qData = q
  const qType = (qData?.type || qData?.questionType || '').toLowerCase()
  const isCodingQuestion = ['code_write', 'code_debug'].includes(qType)
  const isMarkedQ = marked[globalIdx] || false
  const timeWarning = hasSections ? sectionTime < 120 : overallTime < 300
  const sectionAnswered = sectionQuestions.filter((_, li) => answers[localToGlobal(li)] !== undefined).length

  useEffect(() => {
    if (isCodingQuestion) setPanelOpen(false)
  }, [isCodingQuestion, globalIdx])

  if (!attempt || !q) return null

  const getStatus = (localIdx) => {
    const gi = localToGlobal(localIdx)
    if (marked[gi]) return 'marked'
    if (answers[gi] !== undefined) return 'answered'
    return 'unanswered'
  }

  return (
    <div
      className={styles.page}
      onCopy={e => e.preventDefault()}
      onCut={e => e.preventDefault()}
      onPaste={e => e.preventDefault()}
      onContextMenu={e => e.preventDefault()}
    >

      {/* ── WARNING TOAST ── */}
      {showWarning && (
        <div className={`${styles.warningToast} ${warnings >= MAX_WARNINGS ? styles.warningToastDanger : ''}`}>
          <span>{warningMsg}</span>
          {warnings < MAX_WARNINGS && (
            <span className={styles.warningCount}>
              Warning {warnings}/{MAX_WARNINGS} — {MAX_WARNINGS - warnings} remaining before auto-submit
            </span>
          )}
        </div>
      )}

      {/* ── EXIT CONFIRM MODAL ── */}
      {showExitConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalIcon}>⚠️</div>
            <div className={styles.modalTitle}>Exit Examination?</div>
            <div className={styles.modalBody}>
              Your test will be submitted and you will not be able to resume this session.
            </div>
            <div className={styles.modalBtns}>
              <button className={styles.modalCancel} onClick={cancelExit}>← Stay in Exam</button>
              <button className={styles.modalConfirm} onClick={confirmExit}>Submit & Exit</button>
            </div>
          </div>
        </div>
      )}
      {/* ── SUBMIT CONFIRM MODAL ── */}
      {showSubmitConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalIcon}>📋</div>
            <div className={styles.modalTitle}>Submit Examination?</div>
            <div className={styles.modalBody}>
              You have answered <strong>{sectionAnswered}</strong> of <strong>{sectionQuestions.length}</strong> questions.
              Once submitted, you cannot change your responses.
            </div>
            <div className={styles.modalBtns}>
              <button className={styles.modalCancel} onClick={cancelSubmit}>← Review Answers</button>
              <button className={styles.modalConfirm} style={{ background: '#2e7d32' }} onClick={confirmSubmit}>
                ✅ Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ERROR MODAL ── */}
      {showErrorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalIcon}>❌</div>
            <div className={styles.modalTitle}>Something Went Wrong</div>
            <div className={styles.modalBody}>{errorMsg}</div>
            <div className={styles.modalBtns}>
              <button className={styles.modalConfirm} style={{ flex: 'none', minWidth: 120 }} onClick={closeError}>
                OK, Got It
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── FULLSCREEN REQUIRED PROMPT ── */}
      {!isFullscreen && !submitting && (
        <div className={styles.fullscreenPrompt}>
          <div className={styles.fullscreenPromptBox}>
            <div style={{ fontSize: '2rem', marginBottom: 10 }}>⛶</div>
            <h3>Fullscreen Required</h3>
            <p>This examination must be taken in fullscreen mode to maintain integrity.</p>
            <button className={styles.fullscreenBtn} onClick={enterFullscreen}>
              Enter Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* ── SECTION INSTRUCTIONS OVERLAY ── */}
      {showSectionInstr && currentSectionDef && (
        <div className={styles.sectionInstrOverlay}>
          <div className={styles.sectionInstrBox}>
            <div className={styles.sectionInstrHeader}>
              <span className={styles.sectionInstrNum}>
                Section {currentSection + 1} of {activeTest?.sections?.length}
              </span>
              <h2 className={styles.sectionInstrTitle}>{currentSectionDef.title}</h2>
            </div>

            <div className={styles.sectionInstrStats}>
              <div className={styles.sectionInstrStat}>
                <div className={styles.sectionInstrStatVal}>{sectionQuestions.length}</div>
                <div className={styles.sectionInstrStatLabel}>Questions</div>
              </div>
              {currentSectionDef.timeLimitMinutes > 0 && (
                <div className={styles.sectionInstrStat}>
                  <div className={styles.sectionInstrStatVal}>{currentSectionDef.timeLimitMinutes}</div>
                  <div className={styles.sectionInstrStatLabel}>Minutes</div>
                </div>
              )}
              <div className={styles.sectionInstrStat}>
                <div className={styles.sectionInstrStatVal}>
                  {currentSectionDef.negativeMarking ? `-${currentSectionDef.negativeMarking}` : 'None'}
                </div>
                <div className={styles.sectionInstrStatLabel}>Neg. Mark</div>
              </div>
            </div>

            {currentSectionDef.instructions && (
              <div className={styles.sectionInstrText}>
                <div className={styles.sectionInstrTextTitle}>📋 Section Instructions</div>
                <p>{currentSectionDef.instructions}</p>
              </div>
            )}

            {sectionResult && (
              <div className={styles.prevSectionResult}>
                <div className={styles.prevSectionResultTitle}>✅ {sectionResult.title} Completed</div>
                <div className={styles.prevSectionResultStats}>
                  <span style={{ color: 'var(--success)' }}>✓ {sectionResult.correct} correct</span>
                  <span style={{ color: 'var(--fail)' }}>✗ {sectionResult.wrong} wrong</span>
                  <span style={{ color: 'var(--muted)' }}>— {sectionResult.skipped} skipped</span>
                </div>
              </div>
            )}

            <div className={styles.sectionInstrWarning}>
              ⚠️ Once you start this section, you cannot return to any previous section.
            </div>

            <button className={styles.sectionStartBtn} onClick={startCurrentSection}>
              Start Section {currentSection + 1} →
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          TOP HEADER BAR
          ══════════════════════════════════════════════════ */}
      <div className={styles.topBar}>

        {/* Brand / Test title */}
        <div className={styles.topLeft}>
          <div className={styles.brandMark}>BB</div>
          <div>
            <div className={styles.testTitle}>{activeTest?.title || 'Mock Test'}</div>
            <div className={styles.testSubtitle}>Secure CBT Portal</div>
          </div>
          {isDemoMode && <span className={styles.demoTag}>Demo</span>}
        </div>

        {/* Section tabs (only if multi-section) */}
        {hasSections && (
          <div className={styles.sectionTabs}>
            {activeTest?.sections?.map((sec, i) => {
              const sa = attempt?.sectionAttempts?.[i]
              const isDone = sa?.status === 'submitted'
              const isCur = i === currentSection
              return (
                <div
                  key={i}
                  className={`${styles.sectionTab} ${isCur ? styles.sectionTabActive : ''} ${isDone ? styles.sectionTabDone : ''}`}
                >
                  {isDone ? '✓ ' : ''}{sec.title}
                </div>
              )
            })}
          </div>
        )}

        {/* Right controls */}
        <div className={styles.topRight}>

          {/* Violations indicator */}
          <div className={styles.violationsBar}>
            {Array.from({ length: MAX_WARNINGS }).map((_, i) => (
              <div
                key={i}
                className={`${styles.violationDot} ${i < warnings ? styles.violationDotUsed : ''}`}
              />
            ))}
            <span className={styles.violationsLabel}>
              {warnings === 0 ? 'No violations' : `${warnings} violation${warnings > 1 ? 's' : ''}`}
            </span>
          </div>

          {/* Timer */}
          {(hasSections ? sectionTimerActive : true) && (
            <div className={`${styles.timer} ${timeWarning ? styles.timerWarn : ''}`}>
              ⏱ {formatTime(hasSections && sectionTimerActive ? sectionTime : overallTime)}
              {hasSections && <span className={styles.timerLabel}>section time</span>}
            </div>
          )}

          <button className={styles.panelToggle} onClick={() => setPanelOpen(p => !p)}>
            {panelOpen ? '▶ Hide' : '◀ Panel'}
          </button>

          <button className={styles.exitBtn} onClick={handleExitRequest}>✕ Exit</button>

          {hasSections ? (
            <button
              className={styles.submitBtn}
              onClick={() => handleSectionSubmit(currentSection, false)}
              disabled={sectionSubmitting}
            >
              {sectionSubmitting
                ? 'Saving...'
                : currentSection < (activeTest?.sections?.length || 1) - 1
                  ? 'Next Section →'
                  : '✅ Submit Test'}
            </button>
          ) : (
            <button
              className={styles.submitBtn}
              onClick={() => handleSubmit(false, 'manual')}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : '✅ Submit Test'}
            </button>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          INFO BAR  (secondary bar — question breadcrumb)
          ══════════════════════════════════════════════════ */}
      <div className={styles.infoBar}>
        <div className={styles.infoBarItem}>
          <span className={styles.infoBarBadge}>CBT</span>
        </div>
        <div className={styles.infoBarSep} />
        <div className={styles.infoBarItem}>
          <span style={{ fontWeight: 600 }}>
            {hasSections
              ? `Section ${currentSection + 1}/${activeTest?.sections?.length} · Question ${current + 1}/${sectionQuestions.length}`
              : `Question ${current + 1} of ${questions.length}`}
          </span>
        </div>
        <div className={styles.infoBarSep} />
        <div className={styles.infoBarItem}>
          Subject: <strong style={{ marginLeft: 4 }}>{activeTest?.subject || 'General'}</strong>
        </div>
        <div className={styles.infoBarSep} />
        <div className={styles.infoBarItem}>
          Max Marks: <strong style={{ marginLeft: 4 }}>{activeTest?.totalMarks || questions.length * 2}</strong>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          BODY  (question area + panel)
          ══════════════════════════════════════════════════ */}
      <div className={`${styles.body} ${isCodingQuestion ? styles.bodyCodeMode : ''}`}>

        {/* ── QUESTION AREA ── */}
        <div className={`${styles.qArea} ${isCodingQuestion ? styles.qAreaCodeMode : ''}`}>
          <div className={`${styles.qCard} ${isCodingQuestion ? styles.qCardCodeMode : ''}`}>

            {/* Question header */}
            {!isCodingQuestion && <div className={styles.qHeader}>
              <span className={styles.qNumberTag}>
                Q {hasSections ? `${currentSection + 1}.${current + 1}` : current + 1}
              </span>
              <div className={styles.qMeta}>
                {(() => {
  const diff = q.difficultyLevel || q.difficulty
  const levelNum = parseInt(diff?.replace('LEVEL_', '')) || 0
  const diffColor = levelNum <= 3 ? '#1e7e34' : levelNum <= 6 ? '#bf6900' : levelNum <= 8 ? '#b71c1c' : '#6a1b9a'
  const diffBg = levelNum <= 3 ? '#e8f5e9' : levelNum <= 6 ? '#fff3e0' : levelNum <= 8 ? '#ffebee' : '#f3e5f5'
  const diffBorder = levelNum <= 3 ? '#a5d6a7' : levelNum <= 6 ? '#ffcc80' : levelNum <= 8 ? '#ef9a9a' : '#ce93d8'
  return (
    <span
      className={styles.diffBadge}
      style={{ color: diffColor, background: diffBg, border: `1px solid ${diffBorder}` }}
    >
      {diff}
    </span>
  )
})()}
                <span className={styles.ptsTag}>{qData?.marks || 2} Marks</span>
                <button
                  className={`${styles.markBtn} ${isMarkedQ ? styles.markBtnActive : ''}`}
                  onClick={toggleMark}
                >
                  🔖 {isMarkedQ ? 'Marked for Review' : 'Mark for Review'}
                </button>
              </div>
            </div>}

            {/* Question renderer */}
            <MockQuestionRenderer
              key={globalIdx}
              question={qData}
              selectedAnswer={answers[globalIdx] ?? null}
              onAnswer={selectAnswer}
              isMarked={isMarkedQ}
              onMark={toggleMark}
              showResult={false}
            />

            {/* Nav buttons */}
            <div className={`${styles.navBtns} ${isCodingQuestion ? styles.navBtnsCodeMode : ''}`}>
              <button
                className={styles.navBtn}
                onClick={() => goTo(current - 1)}
                disabled={current === 0}
              >
                ← Previous
              </button>
              <button
                className={styles.clearBtn}
                onClick={() => {
                  setAnswers(a => { const n = { ...a }; delete n[globalIdx]; return n })
                }}
              >
                Clear Response
              </button>
              <button
                className={styles.saveNextBtn}
                onClick={saveAndNext}
                disabled={current === sectionQuestions.length - 1}
              >
                Save &amp; Next →
              </button>
            </div>
          </div>
        </div>

        {/* ── QUESTION PANEL (right sidebar) ── */}
        {panelOpen && (
          <div className={styles.panel}>

            {/* Panel header */}
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>Question Palette</div>
              <div className={styles.panelSubtitle}>
                {hasSections ? `${currentSectionDef?.title}` : activeTest?.title}
              </div>
            </div>

            {/* Stats row */}
            <div className={styles.panelStats}>
              <div className={styles.panelStat}>
                <span className={styles.panelStatNum} style={{ color: 'var(--success)' }}>
                  {sectionAnswered}
                </span>
                <span className={styles.panelStatLabel}>Answered</span>
              </div>
              <div className={styles.panelStat}>
                <span className={styles.panelStatNum} style={{ color: 'var(--marked)' }}>
                  {sectionQuestions.filter((_, li) => marked[localToGlobal(li)]).length}
                </span>
                <span className={styles.panelStatLabel}>Marked</span>
              </div>
              <div className={styles.panelStat}>
                <span className={styles.panelStatNum} style={{ color: 'var(--muted)' }}>
                  {sectionQuestions.length - sectionAnswered}
                </span>
                <span className={styles.panelStatLabel}>Remaining</span>
              </div>
            </div>

            {/* Legend */}
            <div className={styles.legend}>
              <div className={styles.legendTitle}>Question Palette Legend</div>
              <div className={styles.legendItem}>
                <div className={`${styles.legendBox} ${styles.legendBoxAnswered}`}>1</div>
                Answered
              </div>
              <div className={styles.legendItem}>
                <div className={`${styles.legendBox} ${styles.legendBoxMarked}`}>1</div>
                Marked for Review
              </div>
              <div className={styles.legendItem}>
                <div className={`${styles.legendBox} ${styles.legendBoxCurrent}`}>1</div>
                Current Question
              </div>
              <div className={styles.legendItem}>
                <div className={`${styles.legendBox} ${styles.legendBoxUnanswered}`}>1</div>
                Not Answered
              </div>
            </div>

            {/* Grid */}
            <div className={styles.qGridWrap}>
              <div className={styles.qGridLabel}>Navigate to Question</div>
              <div className={styles.qGrid}>
                {sectionQuestions.map((_, localIdx) => {
                  const status = getStatus(localIdx)
                  return (
                    <button
                      key={localIdx}
                      className={`${styles.qNum}
                        ${localIdx === current ? styles.qNumCurrent : ''}
                        ${status === 'answered' ? styles.qNumAnswered : ''}
                        ${status === 'marked' ? styles.qNumMarked : ''}
                      `}
                      onClick={() => goTo(localIdx)}
                    >
                      {localIdx + 1}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Submit button */}
            <button
              className={styles.submitPanelBtn}
              onClick={
                hasSections
                  ? () => handleSectionSubmit(currentSection, false)
                  : () => handleSubmit(false, 'manual')
              }
              disabled={submitting || sectionSubmitting}
            >
              {submitting || sectionSubmitting
                ? 'Saving...'
                : hasSections && currentSection < (activeTest?.sections?.length || 1) - 1
                  ? '→ Submit & Next Section'
                  : '✅ Submit Test'}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
