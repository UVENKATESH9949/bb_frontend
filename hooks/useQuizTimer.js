import { useState, useEffect, useRef, useCallback } from 'react'

const fmtTime = (secs) => {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * useQuizTimer
 * @param {number} durationSecs  - total seconds (e.g. mock.durationMinutes * 60)
 * @param {Function} onExpire    - called when timer hits 0
 * @returns {{ display, remaining, pct, isWarning, isDanger, start, stop, reset }}
 */
export function useQuizTimer(durationSecs, onExpire) {
  const [remaining, setRemaining] = useState(durationSecs)
  const [running,   setRunning]   = useState(false)
  const intervalRef = useRef(null)

  const start = useCallback(() => setRunning(true),  [])
  const stop  = useCallback(() => setRunning(false), [])
  const reset = useCallback(() => {
    setRunning(false)
    setRemaining(durationSecs)
  }, [durationSecs])

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setRunning(false)
          onExpire?.()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running])

  const pct       = durationSecs > 0 ? (remaining / durationSecs) * 100 : 100
  const isWarning = remaining <= durationSecs * 0.25 && remaining > durationSecs * 0.1
  const isDanger  = remaining <= durationSecs * 0.1

  return {
    display: fmtTime(remaining),
    remaining,
    pct,
    isWarning,
    isDanger,
    start,
    stop,
    reset,
  }
}
