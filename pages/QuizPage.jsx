/**
 * QuizPage.jsx
 * Main quiz orchestrator.
 *
 * Props:
 *   mock        — { id, title, description, durationMinutes }
 *   questions   — array of question objects (from your Java API)
 *   onHome      — () => void  (navigate back to home)
 *   onComplete  — (result) => void  (optional — called after submit)
 *
 * Usage:
 *   <QuizPage mock={mockData} questions={questionsArray} onHome={() => navigate('/')} />
 *
 * API integration:
 *   Fetch your questions from Spring Boot and pass them as the `questions` prop.
 *   Example: GET /api/mocks/{mockId}/questions  →  setQuestions(data)
 */

import { useState, useEffect } from 'react'
import QuestionRenderer from '../components/questions/QuestionRenderer'
import QuizTopBar       from '../components/quiz/QuizTopBar'
import QuestionMap      from '../components/quiz/QuestionMap'
import SubmitModal      from '../components/quiz/SubmitModal'
import StartScreen      from './StartScreen'
import ResultPage       from './ResultPage'
import { useQuizTimer } from '../hooks/useQuizTimer'
import { useQuizState } from '../hooks/useQuizState'
import { scoreQuiz }    from '../utils/scoreQuiz'
import styles           from '../components/quiz/quiz.module.css'

const PHASE = { START: 'start', QUIZ: 'quiz', RESULT: 'result' }

export default function QuizPage({ mock = {}, questions = [], onHome, onComplete }) {
  const [phase,      setPhase]      = useState(PHASE.START)
  const [showMap,    setShowMap]    = useState(false)
  const [showSubmit, setShowSubmit] = useState(false)
  const [result,     setResult]     = useState(null)

  const duration = (mock.durationMinutes || mock.duration || 30) * 60

  const qs = useQuizState(questions)
  const timer = useQuizTimer(duration, () => handleSubmit(true))

  // Start timer when quiz phase begins
  useEffect(() => {
    if (phase === PHASE.QUIZ) timer.start()
    if (phase !== PHASE.QUIZ) timer.stop()
  }, [phase])

  // ── Handlers ──

  const handleStart = () => setPhase(PHASE.QUIZ)

  const handleSubmit = (forced = false) => {
    timer.stop()
    setShowSubmit(false)
    const r = scoreQuiz(questions, qs.answers)
    setResult(r)
    onComplete?.(r)
    setPhase(PHASE.RESULT)
  }

  const handleRetry = () => {
    timer.reset()
    // Reset quiz state by remounting — simplest approach
    window.location.reload()
    // OR if you manage state externally: onRetry?.()
  }

  const handleNavPrev = () => qs.go(qs.currentIdx - 1)
  const handleNavNext = () => qs.go(qs.currentIdx + 1)

  // ── Render ──

  if (phase === PHASE.START) {
    return <StartScreen mock={mock} questions={questions} onStart={handleStart} />
  }

  if (phase === PHASE.RESULT && result) {
    return (
      <ResultPage
        result={result}
        questions={questions}
        qTimes={qs.qTimes}
        mockTitle={mock.title}
        onRetry={handleRetry}
        onHome={onHome}
      />
    )
  }

  const q       = qs.currentQ
  const isFirst = qs.currentIdx === 0
  const isLast  = qs.currentIdx === questions.length - 1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg)' }}>

      {/* Top bar */}
      <QuizTopBar
        currentIdx={qs.currentIdx}
        total={questions.length}
        timer={timer.display}
        isWarning={timer.isWarning}
        isDanger={timer.isDanger}
        isMarked={qs.marked[q?.id]}
        onMark={() => qs.toggleMark(q?.id)}
        mockTitle={mock.title || 'Quiz'}
      />

      {/* Question */}
      <div className={styles.qPanel}>
        {q && (
          <QuestionRenderer
            key={q.id}
            question={q}
            selectedAnswer={qs.answers[q.id] ?? null}
            onAnswer={(val) => qs.setAnswer(q.id, val)}
            isMarked={qs.marked[q.id]}
            onMark={() => qs.toggleMark(q.id)}
            showResult={false}
          />
        )}
      </div>

      {/* Navigation bar */}
      <div className={styles.navBar}>
        <button
          className={styles.navBtn}
          onClick={handleNavPrev}
          disabled={isFirst}
        >
          ← Prev
        </button>

        <button
          className={`${styles.navBtn} ${styles.navBtnMap}`}
          onClick={() => setShowMap(true)}
          title="Question navigator"
        >
          📋
        </button>

        {!isLast ? (
          <button
            className={`${styles.navBtn} ${styles.navBtnPrimary}`}
            onClick={handleNavNext}
          >
            Next →
          </button>
        ) : (
          <button
            className={`${styles.navBtn} ${styles.navBtnSubmit}`}
            onClick={() => setShowSubmit(true)}
          >
            Submit ✓
          </button>
        )}
      </div>

      {/* Question Map drawer */}
      {showMap && (
        <QuestionMap
          questions={questions}
          currentIdx={qs.currentIdx}
          hasAnswer={qs.hasAnswer}
          marked={qs.marked}
          onJump={qs.go}
          onClose={() => setShowMap(false)}
        />
      )}

      {/* Submit confirmation */}
      {showSubmit && (
        <SubmitModal
          answeredCount={qs.answeredCount}
          markedCount={qs.markedCount}
          unanswered={qs.unanswered}
          total={questions.length}
          onConfirm={() => handleSubmit(false)}
          onCancel={() => setShowSubmit(false)}
        />
      )}
    </div>
  )
}
