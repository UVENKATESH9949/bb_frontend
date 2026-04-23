/**
 * components/quiz/QuizNavigator.jsx
 * Numbered dot row above question card. Shows answered/wrong/skipped/current state.
 * Used by: pages/quiz/session.js
 *
 * Props:
 *   questions     — array of question objects
 *   currentIdx    — active question index
 *   qStateRef     — ref holding { [idx]: { answered, result } }
 *   countdownDone — boolean: don't show until countdown finishes
 *   onJump        — (idx) => void
 */
export default function QuizNavigator({ questions, currentIdx, qStateRef, countdownDone, onJump }) {
  if (!countdownDone || questions.length <= 1) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 0', marginBottom: 8 }}>
      {questions.map((q, i) => {
        const state      = qStateRef.current[i]
        const isCurrent  = i === currentIdx
        const isAnswered = state?.answered
        const isCorrect  = state?.result?.isCorrect
        const canJump    = i !== currentIdx &&
                           (i < currentIdx || qStateRef.current[i] !== undefined)

        let bg     = 'var(--surface)'
        let border = 'var(--border)'
        let color  = 'var(--muted)'

        if (isCurrent) {
          bg = 'var(--accent)'; border = 'var(--accent)'; color = '#fff'
        } else if (isAnswered && isCorrect) {
          bg = 'rgba(61,220,132,.15)'; border = 'var(--success)'; color = 'var(--success)'
        } else if (isAnswered && !isCorrect) {
          bg = 'rgba(255,71,87,.1)'; border = 'var(--fail)'; color = 'var(--fail)'
        } else if (i < currentIdx) {
          bg = 'rgba(128,128,128,.1)'; border = 'var(--border)'; color = 'var(--muted)'
        }

        return (
          <button
            key={i}
            onClick={() => canJump && onJump(i)}
            disabled={!canJump}
            title={
              isCurrent                               ? `Current — Q${i + 1}` :
              i > currentIdx && !qStateRef.current[i] ? `Q${i + 1} — not visited yet` :
              isAnswered && isCorrect                 ? `Q${i + 1} — Correct ✅` :
              isAnswered && !isCorrect                ? `Q${i + 1} — Wrong ❌` :
              i > currentIdx                          ? `Q${i + 1} — Jump forward` :
                                                        `Q${i + 1} — Skipped`
            }
            style={{
              width: 28, height: 28, borderRadius: '50%',
              border: `1.5px solid ${border}`,
              background: bg, color,
              fontSize: '.72rem', fontWeight: 700,
              cursor: canJump ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all .15s',
              opacity: (i > currentIdx && !qStateRef.current[i]) ? 0.35 : 1,
              fontFamily: 'inherit',
            }}
          >
            {i + 1}
          </button>
        )
      })}
    </div>
  )
}
