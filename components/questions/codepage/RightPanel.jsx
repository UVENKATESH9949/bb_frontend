import { forwardRef, useEffect } from 'react'
import MonacoEditor from './MonacoEditor'
import BottomPanel from './BottomPanel'
import { LANGUAGES, STARTER } from './constants'

const TOPBAR_H  = 50
const TOOLBAR_H = 44

const RightPanel = forwardRef(function RightPanel(
  {
    language, onLanguageChange,
    theme, onThemeChange,
    fontSize, onFontSizeChange,
    initialCode, onCodeChange,
    onRun, onSubmit,
    fullscreen,
    activeBottomTab, onBottomTabChange,
    testCases, testResults,
    running, allPassed, consoleOutput,
  },
  editorRef
) {
  useEffect(() => {
    const t = setTimeout(() => editorRef.current?.layout(), 50)
    return () => clearTimeout(t)
  }, [fullscreen])

  const handleReset = () => {
    editorRef.current?.setValue(STARTER[language] || '')
  }

  const BOTTOM_H = 250
  const editorHeight = fullscreen
    ? `calc(100vh - ${TOPBAR_H}px - ${TOOLBAR_H}px)`
    : `calc(100vh - ${TOPBAR_H}px - ${TOOLBAR_H}px - ${BOTTOM_H}px)`

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      minWidth: 0,
    }}>

      {/* Toolbar */}
      <div className="cp-editor-toolbar" style={{ height: TOOLBAR_H, flexShrink: 0 }}>
        <select className="cp-select" value={language} onChange={e => onLanguageChange(e.target.value)}>
          {LANGUAGES.map(l => (
            <option key={l.value} value={l.value}>{l.icon} {l.label}</option>
          ))}
        </select>

        <select className="cp-select" value={theme} onChange={e => onThemeChange(e.target.value)}>
          <option value="bb-dark">🌙 BrainBlitz Dark</option>
          <option value="vs-dark">VS Dark</option>
          <option value="vs">Light</option>
          <option value="hc-black">High Contrast</option>
        </select>

        <div style={{ flex: 1 }} />

        <div className="cp-font-stepper">
          <button className="cp-font-btn" onClick={() => onFontSizeChange(s => Math.max(10, s - 1))}>A−</button>
          <span className="cp-font-val">{fontSize}</span>
          <button className="cp-font-btn" onClick={() => onFontSizeChange(s => Math.min(22, s + 1))}>A+</button>
        </div>

        <button
          onClick={handleReset}
          className="cp-btn cp-btn-ghost"
          style={{ padding: '4px 10px', fontSize: 12 }}
          data-tooltip="Reset to starter code"
        >
          ↺ Reset
        </button>
      </div>

      {/* Monaco — explicit height via calc() */}
      <div style={{
        width: '100%',
        height: editorHeight,
        flexShrink: 0,
        overflow: 'hidden',
      }}>
        <MonacoEditor
          ref={editorRef}
          language={language}
          fontSize={fontSize}
          theme={theme}
          initialCode={initialCode}
          onCodeChange={onCodeChange}
          onRun={onRun}
          onSubmit={onSubmit}
        />
      </div>

      {/* Fixed bottom panel — no drag handle */}
      {!fullscreen && (
        <BottomPanel
          height={BOTTOM_H}
          activeTab={activeBottomTab}
          onTabChange={onBottomTabChange}
          testCases={testCases}
          testResults={testResults}
          running={running}
          allPassed={allPassed}
          consoleOutput={consoleOutput}
        />
      )}
    </div>
  )
})

export default RightPanel
