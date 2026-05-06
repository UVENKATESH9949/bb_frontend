import { useEffect } from 'react'
import { SHORTCUTS } from './constants'

export default function ShortcutsModal({ onClose }) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="cp-modal-backdrop" onClick={onClose}>
      <div className="cp-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
            ⌨️ Keyboard Shortcuts
          </div>
          <button onClick={onClose} className="cp-btn cp-btn-ghost" style={{ padding: '4px 10px' }}>✕</button>
        </div>

        {/* Shortcut rows */}
        {SHORTCUTS.map((s, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 0',
              borderBottom: i < SHORTCUTS.length - 1 ? '1px solid var(--border)' : 'none',
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.action}</span>
            <span className="cp-kbd">{s.keys}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
