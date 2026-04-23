import { useState, useRef, useCallback } from 'react'

/**
 * useQuizState
 * Manages all per-question state for a mock quiz:
 * current index, answers, marked, per-question time tracking.
 *
 * @param {Array} questions - array of question objects with .id field
 */
export function useQuizState(questions) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers,    setAnswers]    = useState({})   // { [qId]: value }
  const [marked,     setMarked]     = useState({})   // { [qId]: bool }
  const [qTimes,     setQTimes]     = useState({})   // { [idx]: ms }

  const qStart = useRef(Date.now())

  // ── Navigation ──
  const go = useCallback((idx) => {
    const elapsed = Date.now() - qStart.current
    setQTimes(prev => ({ ...prev, [currentIdx]: (prev[currentIdx] || 0) + elapsed }))
    qStart.current = Date.now()
    const clamped = Math.max(0, Math.min(idx, questions.length - 1))
    setCurrentIdx(clamped)
  }, [currentIdx, questions.length])

  // ── Answers ──
  const setAnswer = useCallback((qid, val) => {
    setAnswers(prev => ({ ...prev, [qid]: val }))
  }, [])

  // ── Mark for review ──
  const toggleMark = useCallback((qid) => {
    setMarked(prev => ({ ...prev, [qid]: !prev[qid] }))
  }, [])

  // ── Helpers ──
  const hasAnswer = useCallback((qid) => {
    const a = answers[qid]
    return a !== null && a !== undefined && a !== '' &&
      !(Array.isArray(a) && a.length === 0)
  }, [answers])

  const answeredCount = questions.filter(q => hasAnswer(q.id)).length
  const markedCount   = Object.values(marked).filter(Boolean).length
  const unanswered    = questions.length - answeredCount

  return {
    currentIdx,
    currentQ: questions[currentIdx] || null,
    answers,
    marked,
    qTimes,
    go,
    setAnswer,
    toggleMark,
    hasAnswer,
    answeredCount,
    markedCount,
    unanswered,
  }
}
