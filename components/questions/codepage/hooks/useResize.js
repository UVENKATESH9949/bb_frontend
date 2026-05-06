import { useState, useEffect, useRef } from 'react'

export function useResize() {
  const [leftWidth,   setLeftWidth]  = useState(42)
  const [isDraggingH, setIsDraggingH] = useState(false)
  const containerRef   = useRef(null)
  const isDraggingHRef = useRef(false)

  useEffect(() => {
    const onMove = (e) => {
      if (isDraggingHRef.current && containerRef.current) {
        const rect   = containerRef.current.getBoundingClientRect()
        const newPct = ((e.clientX - rect.left) / rect.width) * 100
        setLeftWidth(Math.min(65, Math.max(22, newPct)))
      }
    }
    const onUp = () => {
      isDraggingHRef.current = false
      setIsDraggingH(false)
      document.body.style.cursor     = ''
      document.body.style.userSelect = ''
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup',   onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup',   onUp)
    }
  }, [])

  const startHDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    isDraggingHRef.current = true
    setIsDraggingH(true)
    document.body.style.cursor     = 'col-resize'
    document.body.style.userSelect = 'none'
  }

  return {
    leftWidth,
    isDraggingH,
    startHDrag,
    containerRef,
  }
}