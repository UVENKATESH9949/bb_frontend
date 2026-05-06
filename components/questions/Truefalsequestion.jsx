 import QuestionMeta from './QuestionMeta'
 import { LETTERS, parseJSON } from '../../utils/questionHelpers'

/* ── 5b. True / False ── */
export default function TrueFalseQuestion({ question, selectedAnswer, onAnswer, isMarked, onMark, showResult }) {
  const options = question.mcqPayload?.options || question.options || [{ optionText: "True" }, { optionText: "False" }];
  const corrIdxs = options.map((o, i) => (o.isCorrect || o.correct) ? i : -1).filter(i => i !== -1);
 
  const btnStyle = (i) => {
    const base = { flex: 1, padding: 18, borderRadius: 14, fontSize: 15, fontWeight: 700, border: "1.5px solid var(--border)", background: "var(--surface)", color: "var(--sub)", cursor: "pointer", fontFamily: "var(--font)", transition: "all .18s" };
    if (showResult) {
      if (corrIdxs.includes(i)) return { ...base, borderColor: "var(--success)", background: "var(--green-bg)", color: "var(--success)", cursor: "default" };
      if (selectedAnswer === i) return { ...base, borderColor: "var(--fail)",    background: "var(--red-bg)",   color: "var(--fail)",    cursor: "default" };
      return { ...base, opacity: .4, cursor: "default" };
    }
    if (selectedAnswer === i) return { ...base, borderColor: "var(--accent)", background: "var(--blue-bg)", color: "var(--text)" };
    return base;
  };
 
  return (
    <div>
      <QuestionMeta question={question} isMarked={isMarked} onMark={onMark} typeName="TRUE / FALSE" />
      <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.75, color: "var(--text)", marginBottom: 20 }}>
        {question.questionText || question.question}
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        {options.map((opt, i) => (
          <button key={i} style={btnStyle(i)} onClick={() => !showResult && onAnswer(i)} disabled={showResult}>
            {i === 0 ? "✅ " : "❌ "}{opt.optionText || opt.text || (i === 0 ? "True" : "False")}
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