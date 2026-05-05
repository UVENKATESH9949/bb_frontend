// SECTION 5 ── QUESTION TYPE RENDERERS
// ─────────────────────────────────────────────────────────────────────────────
 import QuestionMeta from './QuestionMeta'
 const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
/* ── 5a. MCQ ── */
export default function McqQuestion({ question, selectedAnswer, onAnswer, isMarked, onMark, showResult, hideMeta = false, showHint = false }) {
    const options = question.mcqPayload?.options || question.options || [];
  const getStyle = (i) => {
    const base = {
      display: "flex", alignItems: "center", gap: 12,
      background: "var(--surface)", border: "1.5px solid var(--border)",
      borderRadius: 14, padding: "14px 16px", cursor: "pointer", width: "100%",
      textAlign: "left", color: "var(--sub)", fontSize: 14, fontWeight: 500,
      transition: "all .18s", fontFamily: "var(--font)", marginBottom: 8,
      animation: `fadeUp ${0.1 + i * 0.05}s ease`,
    };
    if (showResult) {
      const isCorrect = options[i]?.isCorrect === true || options[i]?.correct === true;
      const isSel = selectedAnswer === i;
      if (isCorrect) return { ...base, borderColor: "var(--success)", background: "var(--green-bg)", color: "var(--success)", cursor: "default" };
      if (isSel)     return { ...base, borderColor: "var(--fail)",    background: "var(--red-bg)",   color: "var(--fail)",    cursor: "default" };
      return { ...base, opacity: .5, cursor: "default" };
    }
    if (selectedAnswer === i) return { ...base, borderColor: "var(--accent)", background: "var(--blue-bg)", color: "var(--text)", fontWeight: 700 };
    return base;
  };
 
  const letterStyle = (i) => ({
    width: 30, height: 30, borderRadius: "50%", background: "var(--card)", border: "1.5px solid var(--border)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 12, fontWeight: 800, flexShrink: 0, color: "var(--muted)", transition: "all .18s",
    ...(selectedAnswer === i && !showResult ? { background: "var(--accent)", borderColor: "var(--accent)", color: "#fff" } : {}),
    ...(showResult && (options[i]?.isCorrect || options[i]?.correct) ? { background: "var(--success)", borderColor: "var(--success)", color: "#fff" } : {}),
    ...(showResult && selectedAnswer === i && !(options[i]?.isCorrect || options[i]?.correct) ? { background: "var(--fail)", borderColor: "var(--fail)", color: "#fff" } : {}),
  });
 
  return (
    <div>
      {!hideMeta && (
        <QuestionMeta question={question} isMarked={isMarked} onMark={onMark} typeName={(question.type || "MCQ").replace(/_/g, " ").toUpperCase()} />
      )}
      {question.passageText && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderLeft: "3px solid var(--accent2)", borderRadius: 12, padding: "14px 18px", fontSize: 14, lineHeight: 1.8, color: "var(--sub)", marginBottom: 18, maxHeight: 220, overflowY: "auto" }}>
          {question.passageText}
        </div>
      )}
      {question.formulaText && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 14px", fontFamily: "var(--mono)", fontSize: 14, color: "#c4b5fd", marginBottom: 16, textAlign: "center" }}>
          {question.formulaText}
        </div>
      )}
      {(question.imageUrl || question.questionImageUrl) && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <img src={question.imageUrl || question.questionImageUrl} alt="Question" style={{ maxWidth: "100%", maxHeight: 260, objectFit: "contain", borderRadius: 12, border: "1px solid var(--border)" }} />
        </div>
      )}
      <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.75, color: "var(--text)", marginBottom: 20 }}>
        {question.questionText || question.question}
      </div>
      {question.hint && !showResult && showHint && (
        <div style={{ background: "rgba(59,130,246,.07)", border: "1px solid rgba(59,130,246,.2)", borderRadius: 10, padding: "11px 14px", fontSize: 13, color: "#93c5fd", marginBottom: 16, lineHeight: 1.6 }}>
          💡 {question.hint}
        </div>
      )}
      <div>
        {options.map((opt, i) => (
          <button key={i} style={getStyle(i)} onClick={() => !showResult && onAnswer(selectedAnswer === i ? null : i)} disabled={showResult}>
            <span style={letterStyle(i)}>{LETTERS[i]}</span>
            <span style={{ flex: 1 }}>{opt.optionText || opt.text || opt}</span>
            {showResult && (opt.isCorrect || opt.correct) && <span style={{ fontSize: 16 }}>✅</span>}
            {showResult && selectedAnswer === i && !(opt.isCorrect || opt.correct) && <span style={{ fontSize: 16 }}>❌</span>}
          </button>
        ))}
      </div>
      {selectedAnswer !== null && selectedAnswer !== undefined && !showResult && (
        <button onClick={() => onAnswer(null)} style={{ background: "none", border: "1.5px solid var(--border)", borderRadius: 10, padding: "7px 14px", fontSize: 12, color: "var(--muted)", cursor: "pointer", fontFamily: "var(--font)", transition: "all .18s", marginBottom: 12 }}>
          Clear selection
        </button>
      )}
      {showResult && question.explanation && (
        <div style={{ marginTop: 14, padding: "12px 14px", background: "var(--green-bg)", border: "1px solid rgba(52,211,153,.2)", borderLeft: "3px solid var(--success)", borderRadius: "0 10px 10px 0", fontSize: 13, color: "var(--sub)", lineHeight: 1.65 }}>
          📖 {question.explanation}
        </div>
      )}
    </div>
  );
}
