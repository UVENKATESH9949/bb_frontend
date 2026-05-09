import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import api from '../../utils/api'
import { STARTER } from '../../components/questions/codepage/constants'
import { useTimer } from '../../components/questions/codepage/hooks/useTimer'
import { useResize } from '../../components/questions/codepage/hooks/useResize'
import TopBar from '../../components/questions/codepage/TopBar'
import LeftPanel from '../../components/questions/codepage/LeftPanel'
import RightPanel from '../../components/questions/codepage/RightPanel'
import ShortcutsModal from '../../components/questions/codepage/ShortcutsModal'

export default function CodePage() {
  const router = useRouter()
  const { questionId } = router.query

  const [question, setQuestion] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,     setError]     = useState('')
  const [language,    setLanguage]    = useState('python')
  const [theme,       setTheme]       = useState('bb-dark')
  const [fontSize,    setFontSize]    = useState(14)
  const [initialCode, setInitialCode] = useState('')
  const [running,       setRunning]       = useState(false)
  const [submitting,    setSubmitting]    = useState(false)
  const [submitted,     setSubmitted]     = useState(false)
  const [testResults,   setTestResults]   = useState([])
  const [consoleOutput, setConsoleOutput] = useState('')
  const [allPassed,     setAllPassed]     = useState(null)
  const [activeLeftTab,   setActiveLeftTab]   = useState('description')
  const [activeBottomTab, setActiveBottomTab] = useState('testcases')
  const [fullscreen,      setFullscreen]      = useState(false)
  const [showShortcuts,   setShowShortcuts]   = useState(false)
  const [notes,       setNotes]       = useState('')
  const [submissions, setSubmissions] = useState([])
  const [hintText,    setHintText]    = useState('')
  const [hintLoading, setHintLoading] = useState(false)

  const { timeLeft, formatTime } = useTimer(question)
  const { leftWidth, isDraggingH, startHDrag, containerRef } = useResize()
  const editorRef = useRef(null)

  useEffect(() => {
    if (!questionId) return
    ;(async () => {
      try {
        const res = await api.get(`/questions/${questionId}`)
        const payload = res.data?.data || res.data
        setQuestion(payload)
        initCode(payload)
      } catch {
        setError('Failed to load question')
      } finally {
        setLoading(false)
      }
    })()
  }, [questionId])

  const initCode = (q) => {
    const lang = q.codeLanguage || 'python'
    setLanguage(lang)
    // Use saved codeSnippet if exists, otherwise fall back to STARTER
    const code = q.codeSnippet
      ? q.codeSnippet
      : (STARTER[lang] || '')
    setInitialCode(code)
  }

  const handleLanguageChange = (lang) => {
    setLanguage(lang)
    // Only reset to STARTER if no custom snippet exists
    if (question?.type === 'code_write' && !question?.codeSnippet) {
      editorRef.current?.setValue(STARTER[lang] || '')
    }
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F11') { e.preventDefault(); setFullscreen(f => !f) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleRun = async () => {
    const code = editorRef.current?.getValue() || ''
    if (!code.trim() || running) return
    setRunning(true)
    setTestResults([])
    setConsoleOutput('')
    setActiveBottomTab('results')
    try {
      const res = await api.post('/code/run', { code, language, questionId: question.id || question._id })
      setTestResults(res.data.results || [])
      setAllPassed(res.data.allPassed)
      const out = (res.data.results || [])
        .map(r => r.actual ? `[${r.label}] ${r.actual}` : '')
        .filter(Boolean).join('\n')
      setConsoleOutput(out)
    } catch (err) {
      setTestResults([{ label: 'Error', passed: false, error: err.response?.data?.error || 'Execution failed' }])
      setAllPassed(false)
    } finally {
      setRunning(false)
    }
  }

  const handleSubmit = async () => {
    const code = editorRef.current?.getValue() || ''
    if (!code.trim() || submitting) return
    setSubmitting(true)
    setActiveBottomTab('results')
    try {
      const res = await api.post('/code/run', { code, language, questionId: question.id || question._id })
      setTestResults(res.data.results || [])
      setAllPassed(res.data.allPassed)
      setSubmitted(true)
      const passed = (res.data.results || []).filter(r => r.passed).length
      setSubmissions(prev => [{
        time:    new Date().toLocaleTimeString(),
        lang:    language,
        passed,
        total:   (res.data.results || []).length,
        verdict: res.data.allPassed ? 'Accepted' : 'Wrong Answer',
      }, ...prev])
      await api.post('/questions/check', { questionId: question.id || question._id, answer: res.data.allPassed })
    } catch (err) {
      setTestResults([{ label: 'Error', passed: false, error: err.response?.data?.error || 'Submission failed' }])
      setAllPassed(false)
    } finally {
      setSubmitting(false)
    }
  }

  const handleHint = async () => {
    if (hintLoading) return
    setHintLoading(true)
    setHintText('')
    setActiveLeftTab('hints')
    try {
      await new Promise(r => setTimeout(r, 700))
      setHintText(
        question?.hint ||
        'Try breaking the problem into smaller subproblems. Consider edge cases like empty inputs and boundary values.'
      )
    } finally {
      setHintLoading(false)
    }
  }

  if (loading) return (
    <div className="cp-center-state">
      <div className="cp-spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
      <div style={{ fontSize: 14 }}>Loading question…</div>
    </div>
  )

  if (error) return (
    <div className="cp-center-state">
      <div style={{ fontSize: 38 }}>⚠️</div>
      <div style={{ color: 'var(--red)', fontSize: 15 }}>{error}</div>
      <button onClick={() => router.back()} className="cp-btn cp-btn-run">← Go back</button>
    </div>
  )

  return (
    <div className="cp-page" style={fullscreen ? { position: 'fixed', inset: 0, zIndex: 9999 } : {}}>

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}

      <TopBar
        question={question}
        timeLeft={timeLeft}
        formatTime={formatTime}
        running={running}
        submitting={submitting}
        submitted={submitted}
        hintLoading={hintLoading}
        fullscreen={fullscreen}
        onBack={() => router.back()}
        onRun={handleRun}
        onSubmit={handleSubmit}
        onHint={handleHint}
        onToggleFullscreen={() => setFullscreen(f => !f)}
        onShowShortcuts={() => setShowShortcuts(true)}
      />

      <div ref={containerRef} className="cp-main">

        <LeftPanel
          width={`${leftWidth}%`}
          activeTab={activeLeftTab}
          onTabChange={setActiveLeftTab}
          question={question}
          testResults={testResults}
          submissions={submissions}
          submitted={submitted}
          hintText={hintText}
          hintLoading={hintLoading}
          notes={notes}
          onNotesChange={setNotes}
        />

        <div
          className={`cp-drag-h ${isDraggingH ? 'dragging' : ''}`}
          onMouseDown={startHDrag}
        />

        <RightPanel
          ref={editorRef}
          language={language}            onLanguageChange={handleLanguageChange}
          theme={theme}                  onThemeChange={setTheme}
          fontSize={fontSize}            onFontSizeChange={setFontSize}
          initialCode={initialCode}
          onCodeChange={() => {}}
          onRun={handleRun}
          onSubmit={handleSubmit}
          fullscreen={fullscreen}
          activeBottomTab={activeBottomTab}
          onBottomTabChange={setActiveBottomTab}
          testCases={question?.testCases}
          testResults={testResults}
          running={running}
          allPassed={allPassed}
          consoleOutput={consoleOutput}
        />

      </div>
    </div>
  )
}