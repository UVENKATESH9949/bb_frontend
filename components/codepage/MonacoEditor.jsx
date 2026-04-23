import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { useMonaco } from '../hooks/useMonaco'
import { LANGUAGES } from '../constants'

/**
 * MonacoEditor
 * Exposes getValue() and setValue(v) via ref so parent can read/write code
 * without passing the whole editor instance up.
 */
const MonacoEditor = forwardRef(function MonacoEditor(
  { language, fontSize, theme, initialCode, onCodeChange, onRun, onSubmit },
  ref
) {
  const containerRef = useRef(null)
  const editorRef    = useRef(null)
  const { loadMonaco, registerTheme } = useMonaco()

  // ── Expose getValue / setValue to parent ──
  useImperativeHandle(ref, () => ({
    getValue:  ()  => editorRef.current?.getValue() ?? '',
    setValue:  (v) => editorRef.current?.setValue(v),
    layout:    ()  => editorRef.current?.layout(),
    focus:     ()  => editorRef.current?.focus(),
  }))

  // ── Build editor on mount ──
  useEffect(() => {
    loadMonaco(buildEditor)
    return () => {
      editorRef.current?.dispose()
      editorRef.current = null
    }
  }, []) // eslint-disable-line

  const buildEditor = () => {
    const tryBuild = () => {
      if (!window.require || !containerRef.current) {
        setTimeout(tryBuild, 150)
        return
      }
      window.require(['vs/editor/editor.main'], (monaco) => {
        if (!containerRef.current) return
        registerTheme(monaco)

        // Dispose previous instance (hot reload safety)
        editorRef.current?.dispose()

        editorRef.current = monaco.editor.create(containerRef.current, {
          value:               initialCode || '',
          language:            LANGUAGES.find(l => l.value === language)?.monacoLang || 'python',
          theme:               'bb-dark',
          fontSize:            fontSize || 14,
          minimap:             { enabled: false },
          scrollBeyondLastLine:false,
          automaticLayout:     true,   // ← key fix: handles all resize cases
          lineNumbers:         'on',
          padding:             { top: 18, bottom: 18 },
          tabSize:             4,
          wordWrap:            'off',
          folding:             true,
          renderLineHighlight: 'line',
          cursorBlinking:      'phase',
          smoothScrolling:     true,
          roundedSelection:    true,
          formatOnPaste:       true,
          quickSuggestions:    true,
          glyphMargin:         false,
          lineDecorationsWidth:8,
          scrollbar:           { verticalScrollbarSize: 5, horizontalScrollbarSize: 5 },
        })

        // ── onChange ──
        editorRef.current.onDidChangeModelContent(() => {
          onCodeChange?.(editorRef.current.getValue())
        })

        // ── Ctrl+Enter → Run ──
        editorRef.current.addCommand(
          monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
          () => onRun?.()
        )
        // ── Ctrl+Shift+Enter → Submit ──
        editorRef.current.addCommand(
          monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
          () => onSubmit?.()
        )
      })
    }
    setTimeout(tryBuild, 200)
  }

  // ── Sync language ──
  useEffect(() => {
    if (!editorRef.current || !window.monaco) return
    const model = editorRef.current.getModel()
    if (!model) return
    const ml = LANGUAGES.find(l => l.value === language)?.monacoLang || 'python'
    window.monaco.editor.setModelLanguage(model, ml)
  }, [language])

  // ── Sync font size ──
  useEffect(() => {
    editorRef.current?.updateOptions({ fontSize })
  }, [fontSize])

  // ── Sync theme ──
  useEffect(() => {
    if (!window.monaco) return
    // 'bb-dark' is our custom theme; others are built-in
    window.monaco.editor.setTheme(theme === 'bb-dark' ? 'bb-dark' : theme)
  }, [theme])

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%' }}
    />
  )
})

export default MonacoEditor