 import QuestionMeta from './QuestionMeta'
 import { LETTERS, parseJSON } from '../../utils/questionHelpers'
/* ── 5c. Multi-Correct ── */
export default function MultiCorrectQuestion({ question, selectedAnswer, onAnswer, isMarked, onMark, showResult }) {
  const options  = question.options || [];
  const selected = Array.isArray(selectedAnswer) ? selectedAnswer : [];
  const corrIdxs = options.map((o, i) => (o.isCorrect || o.correct) ? i : -1).filter(i => i !== -1);
 
  const toggle = (i) => {
    if (showResult) return;
    const next = selected.includes(i) ? selected.filter(x => x !== i) : [...selected, i];
    onAnswer(next.length === 0 ? null : next);
  };
 
  const getStyle = (i) => {
    const isSel = selected.includes(i);
    const base = { display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: 14, padding: "13px 16px", cursor: "pointer", width: "100%", textAlign: "left", color: "var(--sub)", fontSize: 14, fontWeight: 500, transition: "all .18s", fontFamily: "var(--font)", marginBottom: 8 };
    if (showResult) {
      const isCorrect = corrIdxs.includes(i);
      if (isCorrect && isSel)   return { ...base, borderColor: "var(--success)", background: "var(--green-bg)", color: "var(--success)", cursor: "default" };
      if (!isCorrect && isSel)  return { ...base, borderColor: "var(--fail)",    background: "var(--red-bg)",   color: "var(--fail)",    cursor: "default" };
      if (isCorrect && !isSel)  return { ...base, borderColor: "rgba(52,211,153,.4)", opacity: .7, cursor: "default" };
      return { ...base, opacity: .4, cursor: "default" };
    }
    if (isSel) return { ...base, borderColor: "var(--accent2)", background: "rgba(99,102,241,.08)", color: "var(--text)", fontWeight: 700 };
    return base;
  };
 
  return (
    <div>
      <QuestionMeta question={question} isMarked={isMarked} onMark={onMark} typeName="MULTI-CORRECT" />
      <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.75, color: "var(--text)", marginBottom: 10 }}>{question.questionText || question.question}</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16, fontStyle: "italic" }}>☑ Select all correct answers</div>
      <div>
        {options.map((opt, i) => (
          <button key={i} style={getStyle(i)} onClick={() => toggle(i)} disabled={showResult}>
            <span style={{ width: 30, height: 30, borderRadius: 8, border: `1.5px solid ${selected.includes(i) && !showResult ? "var(--accent2)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, background: selected.includes(i) && !showResult ? "var(--accent2)" : "var(--card)", color: selected.includes(i) && !showResult ? "#fff" : "var(--muted)", transition: "all .18s" }}>
              {selected.includes(i) ? "✓" : LETTERS[i]}
            </span>
            <span style={{ flex: 1 }}>{opt.optionText || opt.text || opt}</span>
          </button>
        ))}
      </div>
      {showResult && question.explanation && (
        <div style={{ marginTop: 14, padding: "12px 14px", background: "var(--green-bg)", border: "1px solid rgba(52,211,153,.2)", borderLeft: "3px solid var(--success)", borderRadius: "0 10px 10px 0", fontSize: 13, color: "var(--sub)", lineHeight: 1.65 }}>
          📖 {question.explanation}
        </div>
      )}
    </div>
  );
}