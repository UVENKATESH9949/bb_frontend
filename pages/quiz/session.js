/**
 * pages/quiz/session.js
 * Route: /quiz/session?category=...&exam=...&subject=...&subTopics=...&mode=...&count=...
 *
 * Practice quiz session page.
 * Navigates to: /quiz/result  (on completion)
 *
 * API:
 *   GET  /api/practice/questions?...  → { data: { questions, timeLimit, ... } }
 *   POST /api/questions/check         → { isCorrect, correctDisplay, explanation, points, correctOptions }
 *   POST /api/practice/submit         → saves session result
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/router'
import api from '../../utils/api'
import { useAuth } from '../../context/AuthContext'

import QuizHeader from '../../components/quiz/QuizHeader'
import QuizTimer from '../../components/quiz/QuizTimer'
import QuizNavigator from '../../components/quiz/QuizNavigator'
import QuizFeedback from '../../components/quiz/QuizFeedback'

// ── Question type renderers ──
// ── Question type renderers ──
import McqQuestion from '../../components/questions/McqQuestion'
import TrueFalseQuestion from '../../components/questions/Truefalsequestion'   // was: Truefalsequestion
import MultiCorrectQuestion from '../../components/questions/Multicorrectquestion' // was: Multicorrectquestion
import FillBlankQuestion from '../../components/questions/FillBlankQuestion'
import ArrangementQuestion from '../../components/questions/ArrangementQuestion'
import CodeSnippetQuestion from '../../components/questions/CodeSnippetQuestion'
import DIQuestion from '../../components/questions/Diquestion'           // was: Diquestion
import ImageQuestion from '../../components/questions/ImageQuestion'
import WritingQuestion from '../../components/questions/WritingQuestion'

import styles from './session.module.css'

// ── Question type groups ──
const MCQ_TYPES = ['mcq', 'synonym_antonym', 'error_spotting']
const TF_TYPES = ['true_false']
const MULTI_TYPES = ['multi_correct']
const FILL_TYPES = ['fill_blank', 'cloze_test', 'text']
const ARRANGE_TYPES = ['sentence_arrangement', 'para_jumble']
const CODE_TYPES = ['code_output', 'code_fill', 'code_write', 'code_debug', 'sql_output', 'flowchart_mcq']
const CODE_EDIT_TYPES = ['code_write', 'code_debug']
const VISUAL_TYPES = ['mirror_image', 'water_image', 'image_mcq', 'image_options', 'pattern_matrix', 'odd_one_out', 'figure_series']
const DI_TYPES = ['table_di', 'bar_chart_di', 'pie_chart_di', 'line_graph_di', 'caselet_di']
const RC_TYPES = ['reading_comprehension']
const WRITE_TYPES = ['writing']

// ── Type label map ──
const TYPE_LABELS = {
  mcq: 'Multiple Choice', true_false: 'True / False',
  fill_blank: 'Fill in the Blank', cloze_test: 'Cloze Test', text: 'Text Answer',
  multi_correct: 'Multi-Select',
  mirror_image: '🪞 Mirror Image', water_image: '💧 Water Image',
  image_mcq: '🖼️ Image Based', image_options: '🖼️ Image Options',
  pattern_matrix: '🔢 Pattern Matrix', odd_one_out: '🔍 Odd One Out',
  figure_series: '📐 Figure Series',
  reading_comprehension: '📖 Reading Comprehension',
  sentence_arrangement: '🔀 Sentence Arrangement', para_jumble: '🔀 Para Jumble',
  error_spotting: '🔍 Error Spotting', synonym_antonym: '📚 Synonym / Antonym',
  table_di: '📊 Data Interpretation', bar_chart_di: '📊 Bar Chart',
  pie_chart_di: '📊 Pie Chart', line_graph_di: '📊 Line Graph', caselet_di: '📊 Caselet',
  code_output: '💻 Code Output', code_write: '💻 Code Writing',
  code_debug: '🐛 Code Debug', code_fill: '💻 Fill the Code',
  sql_output: '🗄️ SQL', flowchart_mcq: '📊 Flowchart',
  writing: '✍️ Writing',
}

// ─────────────────────────────────────────────────────────────────────────────
// QuestionRenderer — routes question.type to the correct component.
// showResult=false during quiz (instant feedback via checkAnswer API).
// ─────────────────────────────────────────────────────────────────────────────
function QuestionRenderer({ question, answered, result, checking, ...handlers }) {
  // console.log("TYPE:", type)
  if (!question) return null
  const type = (question?.questionType || '').toLowerCase()
  console.log("TYPE:", type)
  const sharedProps = { question, answered, result, checking }

  if (MCQ_TYPES.includes(type))
    return <McqQuestion {...sharedProps} selectedAnswer={handlers.selectedOpt} onAnswer={handlers.onMCQ} showResult={answered} />
  if (TF_TYPES.includes(type))
    return <TrueFalseQuestion {...sharedProps} selectedOpt={handlers.selectedOpt} onSelect={handlers.onMCQ} />
  if (MULTI_TYPES.includes(type))
    return <MultiCorrectQuestion {...sharedProps} selected={handlers.multiSelected} onToggle={handlers.onMultiToggle} onSubmit={handlers.onMultiSubmit} />
  if (FILL_TYPES.includes(type))
    return <FillBlankQuestion {...sharedProps} selectedAnswer={handlers.textAnswer} textAnswer={handlers.textAnswer} onChangeText={handlers.onChangeText} onAnswer={handlers.onChangeText} onSubmit={handlers.onText} showResult={answered} />
  if (ARRANGE_TYPES.includes(type))
    return <ArrangementQuestion {...sharedProps} arrangementOrder={handlers.arrangementOrder} onClickSegment={handlers.onArrangementClick} onSubmit={handlers.onArrangementSubmit} onReset={handlers.resetArrangement} showResult={answered} />
  if (CODE_TYPES.includes(type))
    return <CodeSnippetQuestion {...sharedProps} selectedOpt={handlers.selectedOpt} onSelect={handlers.onMCQ} codeAnswer={handlers.codeAnswer} onChangeCode={handlers.onChangeCode} onCodeFill={handlers.onCodeFill} onCodeRun={handlers.onCodeRun} testResults={handlers.testResults} codeRunning={handlers.codeRunning} monacoElRef={handlers.monacoElRef} />
  if (VISUAL_TYPES.includes(type))
    return <ImageQuestion {...sharedProps} selectedOpt={handlers.visualSelected} onSelect={handlers.onVisual} />
  if (DI_TYPES.includes(type))
    return <DIQuestion {...sharedProps} selectedOpt={handlers.diSelected} onSelect={handlers.onDiMCQ} />
  if (RC_TYPES.includes(type))
    return <WritingQuestion {...sharedProps} selectedOpt={handlers.verbalMCQSelected} onSelect={handlers.onVerbalMCQ} isReading />
  if (WRITE_TYPES.includes(type))
    return <WritingQuestion {...sharedProps} textAnswer={handlers.textAnswer} onChangeText={handlers.onChangeText} onSubmit={handlers.onText} />

  // Fallback — treat as MCQ if options exist
  if (question.options?.length > 0)
    return <McqQuestion {...sharedProps} selectedOpt={handlers.selectedOpt} onSelect={handlers.onMCQ} />

  return (
    <div style={{ padding: 20, color: 'var(--muted)', fontSize: 14 }}>
      ⚠️ Unsupported question type: <strong>{type}</strong>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function QuizSessionPage() {
  const router = useRouter()
  const { category, exam, subject, subTopics, mode, count } = router.query
  const { user, preferredLanguage } = useAuth()
  const [language] = useState(preferredLanguage || 'english')

  // ── Data ──
  const [questions, setQuestions] = useState([])
  const [levelInfo, setLevelInfo] = useState(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ── Answer state (per question) ──
  const [answered, setAnswered] = useState(false)
  const [result, setResult] = useState(null)
  const [selectedOpt, setSelectedOpt] = useState(null)
  const [textAnswer, setTextAnswer] = useState('')
  const [multiSelected, setMultiSelected] = useState([])
  const [visualSelected, setVisualSelected] = useState(null)
  const [verbalMCQSelected, setVerbalMCQSelected] = useState(null)
  const [diSelected, setDiSelected] = useState(null)
  const [arrangementOrder, setArrangementOrder] = useState([])
  const [codeAnswer, setCodeAnswer] = useState('')
  const [testResults, setTestResults] = useState([])
  const [codeRunning, setCodeRunning] = useState(false)

  // ── Session ──
  const [sessionScore, setSessionScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [checking, setChecking] = useState(false)
  const [showAd, setShowAd] = useState(false)

  // ── Hints ──
  const [hintVisible, setHintVisible] = useState(false)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [hintsAllowed, setHintsAllowed] = useState(3)

  // ── Per-question timer ──
  const [timeLimit, setTimeLimit] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [timedOut, setTimedOut] = useState(false)

  // ── Countdown ──
  const [countdown, setCountdown] = useState(3)
  const [countdownDone, setCountdownDone] = useState(false)

  // ── Navigator guide ──
  const [showNavGuide, setShowNavGuide] = useState(false)

  // ── Misc ──
  const [isAIGenerated, setIsAIGenerated] = useState(false)
  const [bookmarks, setBookmarks] = useState({})
  const [bookmarkLoading, setBookmarkLoading] = useState(false)
  const [showBookmarkPicker, setShowBookmarkPicker] = useState(false)


  // ── Refs ──
  const scoreRef = useRef(0)
  const correctRef = useRef(0)
  const streakRef = useRef(0)
  const timerRef = useRef(null)
  const answeredRef = useRef(false)
  const wrongRef = useRef([])
  const skippedRef = useRef([])
  const qStartTimeRef = useRef(null)
  const qTimesRef = useRef([])
  const totalStartRef = useRef(null)
  const qStateRef = useRef({})
  const monacoRef = useRef(null)
  const monacoElRef = useRef(null)
  const monacoLoaded = useRef(false)
  const hlJsLoaded = useRef(false)
  const allAnswersRef = useRef([])

  // ── Prevent accidental navigation ──
  useEffect(() => {
    const fn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', fn)
    return () => window.removeEventListener('beforeunload', fn)
  }, [])

  // ── Fetch questions ──
  useEffect(() => {
    if (!router.isReady || !category || !exam || !subject) return

    const fetchSession = async () => {
      try {
        const params = new URLSearchParams({
          category, exam, subject,
          subTopics: subTopics || '',
          count: count || 10,
          mode: mode || 'topic',
          language,
        })
        const res = await api.get(`/practice/questions?${params.toString()}`)

        console.log("API RESPONSE:", res.data)

        const questionsData =
          res.data?.data?.questions ||
          res.data?.questions ||
          []

        if (!Array.isArray(questionsData) || questionsData.length === 0) {
          setError('No questions found for the selected filters.')
          return
        }

        setQuestions(questionsData)
        setCurrentIdx(0)
        setIsAIGenerated(res.data?.isAIGenerated || false)
        setHintsAllowed(res.data?.hintsAllowed ?? 3)

        const tl = res.data?.data?.timeLimit || res.data?.timeLimit || 0
        setTimeLimit(tl)
        if (tl > 0) setTimeLeft(tl)

        setLevelInfo({
          levelId: res.data?.data?.levelId || null,
          categoryId: null,
          total: questionsData.length,
          title: res.data?.data?.title || '',
          difficulty: res.data?.data?.difficulty || '',
          timePerQuestion: tl || 30,
        })

        // Fetch bookmark status
        api.post('/bookmarks/status', { questionIds: questionsData.map(q => q._id) })
          .then(r => setBookmarks(r.data || {})).catch(() => { })

      } catch (err) {
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to load questions')
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [router.isReady, category, exam, subject, subTopics, count, mode, language])

  // ── Countdown after load ──
  useEffect(() => {
    if (loading) return
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(timer); setCountdownDone(true); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [loading])

  // ── Per-question timer ──
  const handleTimeout = useCallback(() => {
    if (answeredRef.current) return
    setTimedOut(true)
  }, [])

  useEffect(() => {
    if (loading || !countdownDone) return
    qStartTimeRef.current = Date.now()
    if (currentIdx === 0) totalStartRef.current = Date.now()
    if (timeLimit === 0) return
    setTimeLeft(timeLimit); setTimedOut(false); answeredRef.current = false
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); handleTimeout(); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [currentIdx, timeLimit, loading, countdownDone])

  useEffect(() => { if (answered) clearInterval(timerRef.current) }, [answered])

  // ── Show nav guide once ──
  useEffect(() => {
    if (!countdownDone) return
    if (!sessionStorage.getItem('navGuideSeen')) setShowNavGuide(true)
  }, [countdownDone])

  // ── Highlight.js (code syntax) ──
  useEffect(() => {
    if (hlJsLoaded.current) return
    if (document.getElementById('hljs-cdn')) { hlJsLoaded.current = true; return }
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css'
    document.head.appendChild(link)
    const script = document.createElement('script')
    script.id = 'hljs-cdn'
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js'
    script.onload = () => { hlJsLoaded.current = true }
    document.head.appendChild(script)
  }, [])

  // ── Monaco (code editor for code_write / code_debug) ──
  useEffect(() => {
    if (monacoLoaded.current) return
    if (document.getElementById('monaco-loader')) { monacoLoaded.current = true; return }
    const script = document.createElement('script')
    script.id = 'monaco-loader'
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs/loader.min.js'
    script.onload = () => {
      window.require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' } })
      monacoLoaded.current = true
    }
    document.head.appendChild(script)
  }, [])

  useEffect(() => {
    const q = questions[currentIdx]
    if (!q || !CODE_EDIT_TYPES.includes(q.type)) return
    if (monacoRef.current) { monacoRef.current.dispose(); monacoRef.current = null }
    const tryBuild = () => {
      if (!window.require || !monacoLoaded.current || !monacoElRef.current) {
        setTimeout(tryBuild, 200); return
      }
      window.require(['vs/editor/editor.main'], (monaco) => {
        if (!monacoElRef.current) return
        monacoRef.current = monaco.editor.create(monacoElRef.current, {
          value: q.type === 'code_debug' ? (q.codeSnippet || '') : (codeAnswer || ''),
          language: q.codeLanguage || 'python',
          theme: 'vs-dark', fontSize: 13, minimap: { enabled: false },
          scrollBeyondLastLine: false, automaticLayout: true, lineNumbers: 'on',
          padding: { top: 12 },
        })
        monacoRef.current.onDidChangeModelContent(() => {
          setCodeAnswer(monacoRef.current.getValue())
        })
      })
    }
    const t = setTimeout(tryBuild, 300)
    return () => { clearTimeout(t); if (monacoRef.current) { monacoRef.current.dispose(); monacoRef.current = null } }
  }, [currentIdx, questions])

  // ─────────────────────────────────────────────────────────────────────────
  // STATE MANAGEMENT (save / restore / reset per question)
  // ─────────────────────────────────────────────────────────────────────────
  const resetQuestionState = () => {
    setAnswered(false); setResult(null); setSelectedOpt(null); setTextAnswer('')
    setMultiSelected([]); setVisualSelected(null); setVerbalMCQSelected(null)
    setDiSelected(null); setArrangementOrder([]); setHintVisible(false)
    setTimedOut(false); setShowBookmarkPicker(false)
    setCodeAnswer(''); setTestResults([]); setCodeRunning(false)
    answeredRef.current = false
    if (monacoRef.current) { monacoRef.current.dispose(); monacoRef.current = null }
  }

  const restoreQuestionState = (s) => {
    setAnswered(s.answered); setResult(s.result); setSelectedOpt(s.selectedOpt)
    setTextAnswer(s.textAnswer || ''); setMultiSelected(s.multiSelected || [])
    setVisualSelected(s.visualSelected); setVerbalMCQSelected(s.verbalMCQSelected)
    setDiSelected(s.diSelected); setArrangementOrder(s.arrangementOrder || [])
    setHintVisible(s.hintVisible || false); setTimedOut(false)
    setShowBookmarkPicker(false); setCodeAnswer('')
    setTestResults([]); setCodeRunning(false)
    answeredRef.current = s.answered || false
    if (monacoRef.current) { monacoRef.current.dispose(); monacoRef.current = null }
  }

  const saveCurrentState = () => {
    qStateRef.current[currentIdx] = {
      answered, result, selectedOpt, textAnswer,
      multiSelected: [...multiSelected], visualSelected,
      verbalMCQSelected, diSelected,
      arrangementOrder: [...arrangementOrder],
      hintVisible,
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // ANSWER CHECKING
  // ─────────────────────────────────────────────────────────────────────────
  const checkAnswer = async (answer) => {
    if (checking) return
    clearInterval(timerRef.current)
    answeredRef.current = true
    qTimesRef.current[currentIdx] = qStartTimeRef.current
      ? Date.now() - qStartTimeRef.current : 0
    setChecking(true)

    try {
      const endpoint = isAIGenerated ? '/pattern/check-answer' : '/questions/check'

      console.log('Token being sent:', localStorage.getItem('token'));
      console.log('Hitting endpoint:', endpoint);

      console.log('questionId being sent:', currentQ._id || currentQ.id)


      const type = (currentQ?.questionType || '').toLowerCase()
      const isArrangement = ['sentence_arrangement', 'para_jumble'].includes(type)
      const isFillBlank = ['fill_blank', 'cloze_test', 'text'].includes(type)

      const body = {
        questionId: currentQ._id || currentQ.id,
        ...(isArrangement ? { arrangedOrder: answer } : {}),
        ...(isFillBlank ? { typedAnswer: typeof answer === 'string' ? answer : String(answer) } : {}),
        ...(!isArrangement && !isFillBlank ? { selectedOptionId: answer } : {}),
      }

      const fetchRes = await fetch('http://localhost:8081/api/questions/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(body)
      })
      const data = await fetchRes.json()
      console.log('FETCH STATUS:', fetchRes.status, data)

      const isCorrect = data.correct ?? data.isCorrect

      // Track all answers for review
      allAnswersRef.current = allAnswersRef.current.filter(
        a => a.questionIndex !== currentIdx
      )
      // Convert answer to readable text
      let readableAnswer = String(answer)
      const qType = (currentQ.questionType || '').toLowerCase()
      if (['mcq', 'true_false', 'synonym_antonym', 'error_spotting'].includes(qType)) {
        readableAnswer = currentQ.options?.[Number(answer)]?.optionText
          || currentQ.options?.[Number(answer)]?.text
          || String(answer)
      } else if (qType === 'multi_correct' && Array.isArray(answer)) {
        readableAnswer = answer.map(i =>
          currentQ.options?.[i]?.optionText || String(i)
        ).join(', ')
      }

      allAnswersRef.current.push({
        question: currentQ.questionText || currentQ.question,
        questionId: currentQ._id || currentQ.id,
        questionIndex: currentIdx,
        type: (currentQ.questionType || '').toLowerCase(),
        yourAnswer: readableAnswer,
        correct: data.correctDisplay,
        explanation: data.explanation,
        isCorrect: isCorrect,
        status: 'answered',
      })

      const { correctDisplay, explanation, points, correctOptions, correctOptionImages } = data
      setAnswered(true)
      setResult({ isCorrect, correctDisplay, explanation, correctOptions: correctOptions || [], correctOptionImages: correctOptionImages || [] })

      if (isCorrect) {
        const hintPenalty = hintVisible ? Math.floor((points || 4) * 0.5) : 0
        const bonus = streakRef.current * 10
        const earned = Math.max(0, (points || 4) - hintPenalty + bonus)
        const alreadyCorrect = qStateRef.current[currentIdx]?.result?.isCorrect
        if (!alreadyCorrect) { scoreRef.current += earned; correctRef.current += 1 }
        streakRef.current += 1
        setSessionScore(scoreRef.current); setStreak(streakRef.current)
      } else {
        // Build a human-readable "your answer" string for wrong review
        let yourAnswerStr = String(answer)
        const q = currentQ
        const type = q.type || ''
        if (['mcq', 'true_false', 'synonym_antonym'].includes(type)) {
          yourAnswerStr = q.options?.[Number(answer)]?.optionText || q.options?.[Number(answer)] || String(answer)
        } else if (type === 'multi_correct' && Array.isArray(answer)) {
          yourAnswerStr = answer.map(i => q.options?.[i]?.optionText || q.options?.[i] || i).join(', ')
        }
        wrongRef.current = wrongRef.current.filter(w => String(w.questionId) !== String(q._id))
        wrongRef.current.push({
          question: q.questionText || q.question,
          questionId: q._id,
          questionIndex: currentIdx,
          type,
          yourAnswer: yourAnswerStr,
          correct: data.correctDisplay || data.correct_display || result?.correctDisplay || '—',
          explanation: data.explanation || data.howToSolve || result?.explanation || '',
        })
        console.log('Wrong answer data:', data)
        streakRef.current = 0; setStreak(0)
      }
    } catch (err) {
      console.error('Answer check failed:', err)
    } finally {
      setChecking(false)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // HANDLERS
  // ─────────────────────────────────────────────────────────────────────────
  const handleMCQ = (i) => {
    if (answered) return;
    setSelectedOpt(i);
    // i could be index or option.id depending on McqQuestion
    // get the actual option id from the question
    const optionId = currentQ.options?.[i]?.id || i;
    checkAnswer(optionId);
  }

  const handleText = () => {
    const val = Array.isArray(textAnswer) ? textAnswer.join(' ').trim() : String(textAnswer || '').trim()
    if (answered || !val) return
    checkAnswer(textAnswer)
  }
  const handleMultiToggle = (i) => { if (answered) return; setMultiSelected(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i]) }
  const handleMultiSubmit = () => { if (answered || multiSelected.length === 0) return; checkAnswer([...multiSelected].sort((a, b) => a - b)) }
  const handleVisual = (i) => { if (answered) return; setVisualSelected(i); checkAnswer(i) }
  const handleVerbalMCQ = (i) => { if (answered) return; setVerbalMCQSelected(i); checkAnswer(i) }
  const handleDiMCQ = (i) => { if (answered) return; setDiSelected(i); checkAnswer(i) }
  const handleCodeFill = () => { if (checking || !codeAnswer.trim()) return; checkAnswer(codeAnswer.trim()) }

  const handleArrangementClick = (i) => {
    if (answered) return
    setArrangementOrder(prev => {
      if (prev.includes(i)) return prev.filter(x => x !== i)
      const next = [...prev, i]
      if (next.length === currentQ.segments?.length) {
        const orderStr = next.map(x => String.fromCharCode(65 + x)).join('')
        setTimeout(() => checkAnswer(orderStr), 100)
      }
      return next
    })
  }
  const handleArrangementSubmit = (orderStr) => {
    if (answered) return
    checkAnswer(orderStr)
  }
  const handleCodeRun = async () => {
    if (codeRunning || !currentQ) return
    const code = monacoRef.current ? monacoRef.current.getValue() : codeAnswer
    if (!code.trim()) return
    setCodeRunning(true); setTestResults([])
    try {
      const res = await api.post('/code/run', {
        code, language: currentQ.codeLanguage || 'python', questionId: currentQ.id,
      })
      setTestResults(res.data.results || [])
      checkAnswer(res.data.allPassed)
    } catch (err) {
      setTestResults([{ label: 'Error', passed: false, error: err.response?.data?.error || 'Execution failed' }])
    } finally { setCodeRunning(false) }
  }

  const handleBookmark = async (tag) => {
    if (!currentQ || bookmarkLoading) return
    setBookmarkLoading(true)
    try {
      const res = await api.post('/bookmarks/toggle', { questionId: currentQ.id, tag })
      setBookmarks(prev => ({ ...prev, [currentQ.id]: res.data.bookmarked ? res.data.tag : null }))
    } catch (err) { console.error(err) }
    finally { setBookmarkLoading(false) }
  }

  const handleHint = () => {
    if (hintsLeft <= 0 || answered || hintVisible) return
    setHintVisible(true); setHintsUsed(h => h + 1)
  }

  const handleNext = async () => {
    const isLast = currentIdx >= total - 1
    if ((currentIdx + 1) % 3 === 0 && !isLast) {
      setShowAd(true)
      setTimeout(() => { setShowAd(false); goNext(isLast) }, 2000)
    } else {
      goNext(isLast)
    }

  }

  const goNext = async (isLast) => {
    if (isLast) {
      if (monacoRef.current) {
        monacoRef.current.dispose()
        monacoRef.current = null
      }

      const finalScore = scoreRef.current
      const finalCorrect = correctRef.current
      const totalMs = totalStartRef.current
        ? Date.now() - totalStartRef.current
        : 0

      if (user) {
        const totalSeconds = totalStartRef.current
          ? Math.floor((Date.now() - totalStartRef.current) / 1000)
          : 0

        const submitPayload = {
          category,
          examType: exam,
          subject,
          score: finalScore,
          correct: finalCorrect,
          total,
          wrong: wrongRef.current.length,
          skipped: skippedRef.current.length,
          durationSeconds: totalSeconds,
          mode: mode || 'topic',
        }

        try {
          await api.post('/practice/submit', submitPayload)
        } catch (err) {
          console.log('Submit failed (non-blocking):', err.response?.data)
          // Don't block — always go to result page
        }
      }

      // ✅ Go to result page
      router.push({
        pathname: '/quiz/result',
        query: {
          score: finalScore,
          correct: finalCorrect,
          total,
          totalMs: Date.now() - totalStartRef.current,
          wrong: wrongRef.current.length,
          skipped: skippedRef.current.length,
          category,
          exam,
          subject,
          mode: mode || 'topic',
          wrongAnswers: JSON.stringify(wrongRef.current),
          allAnswers: JSON.stringify(allAnswersRef.current),
          qTimes: JSON.stringify(qTimesRef.current),
        },
      })

      return
    }

    // Save state
    saveCurrentState()

    const nextIdx = currentIdx + 1
    setCurrentIdx(nextIdx)

    if (qStateRef.current[nextIdx]) {
      restoreQuestionState(qStateRef.current[nextIdx])
    } else {
      resetQuestionState()
    }
  }

  const handleJump = (i) => {
    saveCurrentState()
    setCurrentIdx(i)
    const s = qStateRef.current[i]
    if (s) restoreQuestionState(s)
    else resetQuestionState()
  }

  const handlePrevious = () => {
    saveCurrentState()
    const prevIdx = currentIdx - 1
    setCurrentIdx(prevIdx)
    const s = qStateRef.current[prevIdx]
    if (s) restoreQuestionState(s)
    else resetQuestionState()
  }

  const handleSkip = () => {
    qTimesRef.current[currentIdx] = qStartTimeRef.current ? Date.now() - qStartTimeRef.current : 0
    skippedRef.current.push({
      question: currentQ?.questionText || currentQ?.question,
      questionId: currentQ?._id,
    })
    allAnswersRef.current.push({
      question: currentQ?.questionText || currentQ?.question,
      questionId: currentQ?._id,
      questionIndex: currentIdx,
      type: (currentQ?.questionType || '').toLowerCase(),
      yourAnswer: 'Skipped',
      correct: '—',
      explanation: '',
      isCorrect: false,
      status: 'skipped',
    })
    // Don't add to wrongRef — skipped is separate from wrong
    streakRef.current = 0; setStreak(0)
    handleNext()
  }

  // ─────────────────────────────────────────────────────────────────────────
  // DERIVED VALUES
  // ─────────────────────────────────────────────────────────────────────────
  const currentQ = questions[currentIdx]
  const total = questions.length
  const progress = total > 0 ? ((currentIdx + 1) / total) * 100 : 0
  const hintsLeft = hintsAllowed - hintsUsed
  const timerPct = timeLimit > 0 ? (timeLeft / timeLimit) * 100 : 100
  const timerColor = timedOut ? 'var(--fail)' : timerPct > 50 ? '#3ddc84' : timerPct > 25 ? '#f5a623' : '#ff4757'

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" />
    </div>
  )

  if (error) return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: '3rem', marginBottom: 16 }}>😕</div>
      <p style={{ color: 'var(--fail)', marginBottom: 16 }}>{error}</p>
      <button onClick={() => router.back()} className={styles.nextBtn} style={{ maxWidth: 200, margin: '0 auto' }}>
        Go Back
      </button>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* Progress + score strip */}
        <QuizHeader
          progress={progress}
          currentIdx={currentIdx}
          total={total}
          sessionScore={sessionScore}
          streak={streak}
        />

        {/* Question number dots */}
        <QuizNavigator
          questions={questions}
          currentIdx={currentIdx}
          qStateRef={qStateRef}
          countdownDone={countdownDone}
          onJump={handleJump}
        />

        {/* Per-question timer (only in quick/mock mode) */}
        {mode !== 'topic' && (
          <QuizTimer
            timeLimit={timeLimit}
            timeLeft={timeLeft}
            timerPct={timerPct}
            timerColor={timerColor}
            timedOut={timedOut}
            answered={answered}
          />
        )}

        {/* Ad break */}
        {showAd && (
          <div className="ad-banner ad-mid" style={{ marginBottom: 16 }}>
            <span style={{ opacity: .4 }}>📢 Short Ad Break</span>
          </div>
        )}

        {/* Countdown overlay */}
        {!countdownDone && !loading && (
          <div className={styles.countdownOverlay}>
            <div className={styles.countdownBox}>
              <div className={styles.countdownNum} key={countdown}>
                {countdown > 0 ? countdown : '🚀'}
              </div>
              <div className={styles.countdownLabel}>
                {countdown === 3 ? 'Get Ready!' : countdown === 2 ? 'Focus...' : countdown === 1 ? 'Almost...' : "Let's Go!"}
              </div>
            </div>
          </div>
        )}

        {/* First-time navigator guide */}
        {showNavGuide && countdownDone && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <div style={{ background: 'var(--card)', borderRadius: 18, padding: '28px 24px', maxWidth: 360, width: '100%' }}>
              <div style={{ fontSize: '2rem', marginBottom: 12, textAlign: 'center' }}>🧭</div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 14, textAlign: 'center' }}>Navigate Questions Freely</div>
              {[
                { bg: 'rgba(61,220,132,.15)', border: 'var(--success)', color: 'var(--success)', label: 'Answered correctly' },
                { bg: 'rgba(255,71,87,.1)', border: 'var(--fail)', color: 'var(--fail)', label: 'Answered wrong — go back and fix it' },
                { bg: 'rgba(128,128,128,.1)', border: 'var(--border)', color: 'var(--muted)', label: 'Skipped — you can come back' },
                { bg: 'var(--accent)', border: 'var(--accent)', color: '#fff', label: 'Current question' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '.84rem', color: 'var(--muted)' }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: item.bg, border: `1.5px solid ${item.border}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700, color: item.color, flexShrink: 0 }}>
                    {i + 1}
                  </span>
                  {item.label}
                </div>
              ))}
              <div style={{ fontSize: '.82rem', color: 'var(--muted)', margin: '12px 0 20px', lineHeight: 1.6, textAlign: 'center' }}>
                Tap any dot to jump to that question. Change your answer anytime before the end.
              </div>
              <button
                onClick={() => { setShowNavGuide(false); sessionStorage.setItem('navGuideSeen', '1') }}
                style={{ width: '100%', padding: 12, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: '.95rem', cursor: 'pointer' }}
              >
                Got it, let's go! 🚀
              </button>
            </div>
          </div>
        )}

        {/* Question Card */}
        {currentQ && !showAd && countdownDone && (
          <div className={styles.card} key={currentIdx} style={{ animation: 'fadeUp .35s ease' }}>

            {/* Card top row: type label + hint + bookmark */}
            <div className={styles.cardTopRow}>
              <div className={styles.qType}>
                {TYPE_LABELS[currentQ.type] || currentQ.type}
              </div>

              {currentQ.hint && (
                <button
                  className={`${styles.hintBtn} ${hintVisible ? styles.hintUsed : ''} ${hintsLeft <= 0 || answered ? styles.hintDisabled : ''}`}
                  onClick={handleHint}
                  disabled={hintsLeft <= 0 || answered || hintVisible}
                  title={hintsLeft <= 0 ? 'No hints remaining' : `Use hint (−50% pts) · ${hintsLeft} left`}
                >
                  💡 {hintVisible ? 'Hint used' : `Hint (${hintsLeft} left)`}
                </button>
              )}

              <div className={styles.bookmarkWrap}>
                <button
                  className={`${styles.bookmarkBtn} ${bookmarks[currentQ.id] ? styles.bookmarkActive : ''}`}
                  disabled={bookmarkLoading}
                  onClick={() => {
                    if (bookmarks[currentQ.id]) handleBookmark(bookmarks[currentQ.id])
                    else setShowBookmarkPicker(p => !p)
                  }}
                >
                  {bookmarks[currentQ.id] ? '🔖' : '🏷️'}
                  <span style={{ fontSize: '.75rem', marginLeft: 4 }}>
                    {bookmarks[currentQ.id]
                      ? { important: '⭐', confusing: '❓', revise_later: '🔁' }[bookmarks[currentQ.id]]
                      : 'Save'}
                  </span>
                </button>
                {showBookmarkPicker && !bookmarks[currentQ.id] && (
                  <div className={styles.bookmarkPicker}>
                    {[
                      { tag: 'important', label: '⭐ Important' },
                      { tag: 'confusing', label: '❓ Confusing' },
                      { tag: 'revise_later', label: '🔁 Revise Later' },
                    ].map(({ tag, label }) => (
                      <button key={tag} className={styles.bookmarkPickerBtn}
                        onClick={() => { handleBookmark(tag); setShowBookmarkPicker(false) }}>
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Question text — supports both field names from backend */}
            {/* <h2 className={styles.question}>
              {currentQ.questionText || currentQ.question}
            </h2> */}

            {/* Hint box */}
            {hintVisible && currentQ.hint && (
              <div className={styles.hintBox} style={{ animation: 'fadeUp .25s ease' }}>
                <span className={styles.hintLabel}>💡 Hint</span>
                <span className={styles.hintText}>{currentQ.hint}</span>
                <span className={styles.hintPenalty}>−50% points on this question</span>
              </div>
            )}

            {/* Timeout message */}
            {timedOut && (
              <div className={styles.timeoutMsg}>⏰ Time&apos;s up!</div>
            )}

            {/* ── Question renderer (all 30 types) ── */}
            <QuestionRenderer
              question={currentQ}
              answered={answered}
              result={result}
              checking={checking}
              // MCQ / TF
              selectedOpt={selectedOpt}
              onMCQ={handleMCQ}
              // Multi-correct
              multiSelected={multiSelected}
              onMultiToggle={handleMultiToggle}
              onMultiSubmit={handleMultiSubmit}
              // Fill blank / text
              textAnswer={textAnswer}
              onChangeText={setTextAnswer}
              onText={handleText}
              // Arrangement
              arrangementOrder={arrangementOrder}
              onArrangementClick={handleArrangementClick}
              onArrangementSubmit={handleArrangementSubmit}
              resetArrangement={() => { if (!answered) setArrangementOrder([]) }}
              // Visual
              visualSelected={visualSelected}
              onVisual={handleVisual}
              // Verbal MCQ (RC)
              verbalMCQSelected={verbalMCQSelected}
              onVerbalMCQ={handleVerbalMCQ}
              // DI
              diSelected={diSelected}
              onDiMCQ={handleDiMCQ}
              // Code
              codeAnswer={codeAnswer}
              onChangeCode={setCodeAnswer}
              onCodeFill={handleCodeFill}
              onCodeRun={handleCodeRun}
              testResults={testResults}
              codeRunning={codeRunning}
              monacoElRef={monacoElRef}
            />

            {/* Feedback + Next/Skip/Previous */}
            <QuizFeedback
              answered={answered}
              result={result}
              timedOut={timedOut}
              currentQ={currentQ}
              streakRef={streakRef}
              hintVisible={hintVisible}
              currentIdx={currentIdx}
              total={total}
              onNext={handleNext}
              onSkip={handleSkip}
              onPrevious={handlePrevious}
            />
          </div>
        )}

        {/* Hints remaining bar */}
        {hintsAllowed > 0 && (
          <div className={styles.hintsBar}>
            {Array.from({ length: hintsAllowed }).map((_, i) => (
              <div key={i} className={`${styles.hintDot} ${i < hintsUsed ? styles.hintDotUsed : ''}`} />
            ))}
            <span className={styles.hintsBarLabel}>
              {hintsLeft > 0 ? `${hintsLeft} hint${hintsLeft > 1 ? 's' : ''} remaining` : 'No hints left'}
            </span>
          </div>
        )}

      </div>
    </div>
  )
}
