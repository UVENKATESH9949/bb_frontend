export function NotesTab({ notes, onNotesChange }) {
  return (
    <>
      <div className="cp-section-label">📝 Personal Notes</div>
      <textarea
        value={notes || ''}
        onChange={e => onNotesChange?.(e.target.value)}
        placeholder="Write your notes, approach ideas, observations here… Auto-saved."
        style={{
          width: '100%', minHeight: 220,
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '12px 14px',
          color: 'var(--text-primary)', fontSize: 13, lineHeight: 1.7,
          fontFamily: 'var(--font-code)', resize: 'vertical',
          outline: 'none',
        }}
      />
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
        Notes are saved locally in your browser.
      </div>
    </>
  )
}