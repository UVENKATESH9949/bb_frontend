import { useRef } from 'react'
import { BB_DARK_THEME } from '../constants'

/**
 * Handles Monaco CDN loading.
 * The actual editor is built inside MonacoEditor.jsx via buildEditor().
 */
export function useMonaco() {
  const monacoLoaded = useRef(false)

  const loadMonaco = (onReady) => {
    // Already loaded — fire callback immediately
    if (monacoLoaded.current && window.require) {
      onReady()
      return
    }
    // Script already injected (e.g. HMR reload) — wait for it
    if (document.getElementById('monaco-loader')) {
      const wait = setInterval(() => {
        if (window.require) {
          clearInterval(wait)
          monacoLoaded.current = true
          onReady()
        }
      }, 100)
      return
    }
    // First load
    const script = document.createElement('script')
    script.id  = 'monaco-loader'
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs/loader.min.js'
    script.onload = () => {
      window.require.config({
        paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' },
      })
      monacoLoaded.current = true
      onReady()
    }
    document.head.appendChild(script)
  }

  const registerTheme = (monaco) => {
    try {
      monaco.editor.defineTheme('bb-dark', BB_DARK_THEME)
    } catch (_) {
      // Theme already registered — safe to ignore
    }
  }

  return { loadMonaco, registerTheme }
}