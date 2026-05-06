import { useState, useEffect } from 'react';
 import QuestionMeta from './QuestionMeta'

/* ── 5e. Sentence Arrangement ── */
export default function ArrangementQuestion({ question, selectedAnswer, onAnswer, onClickSegment, onSubmit, isMarked, onMark, showResult }) {
    // const parseJSON = (str, fallback) => { try { return JSON.parse(str) } catch { return fallback } }
  const parseJSON = (str, fallback) => { try { return JSON.parse(str) } catch { return fallback } }

const payload = question.arrangementPayload || question
const rawSegs = payload.segments || parseJSON(question.segmentsJson, []);

const SEG_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const normalizedSegs = rawSegs.map((seg, idx) =>
  typeof seg === 'string'
    ? { label: SEG_LABELS[idx], text: seg }
    : { label: seg.label || SEG_LABELS[idx], text: seg.text }
);

const correctOrder = payload.correctOrder || question.correctOrder || "";

const [items, setItems] = useState(() => {
  if (selectedAnswer) {
    return selectedAnswer.split("").map(letter => {
      const seg = normalizedSegs.find(s => s.label === letter) || { label: letter, text: letter };
      return { id: seg.label, text: seg.text, label: seg.label };
    });
  }
  return [...normalizedSegs]
    .map(seg => ({ id: seg.label, text: seg.text, label: seg.label }))
    .sort(() => Math.random() - .5);
});
  const [dragIdx, setDragIdx] = useState(null);
 
//   useEffect(() => { 
//   const fn = onAnswer || onClickSegment;
//   if (typeof fn === 'function') fn(items.map(s => s.label).join(""));
// }, [items]);

useEffect(() => {
  if (!onSubmit && typeof onAnswer === 'function') {
    onAnswer(items.map(s => s.label).join(""));
  }
}, [items]);
 
  return (
    <div>
      <QuestionMeta question={question} isMarked={isMarked} onMark={onMark} typeName={(question.questionType || question.type) === "PARA_JUMBLE" ? "PARA JUMBLE" : "ARRANGEMENT"} />
      <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.75, color: "var(--text)", marginBottom: 14 }}>{question.questionText || question.question}</div>
      {!showResult && <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>↕ Drag and drop to arrange in the correct order</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 16 }}>
        {items.map((seg, i) => {
          const correct = showResult ? (correctOrder && correctOrder[i] === seg.label) : null;
          return (
            <div key={seg.id}
              draggable={!showResult}
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragIdx === null || dragIdx === i) return;
                const next = [...items];
                const dragged = next.splice(dragIdx, 1)[0];
                next.splice(i, 0, dragged);
                setItems(next);
                setDragIdx(i);
              }}
              onDragEnd={() => setDragIdx(null)}
              style={{ display: "flex", alignItems: "center", gap: 11, background: dragIdx === i ? "rgba(59,130,246,.05)" : (showResult ? (correct ? "var(--green-bg)" : "var(--red-bg)") : "var(--surface)"), border: `1.5px solid ${dragIdx === i ? "var(--accent)" : (showResult ? (correct ? "var(--success)" : "var(--fail)") : "var(--border)")}`, borderRadius: 12, padding: "12px 14px", cursor: showResult ? "default" : "grab", fontSize: 14, color: "var(--sub)", transition: "all .18s", userSelect: "none", opacity: dragIdx === i ? .6 : 1 }}
            >
              <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#60a5fa", flexShrink: 0 }}>{seg.label}</div>
              <div style={{ flex: 1 }}>{seg.text}</div>
              {showResult && <span style={{ fontSize: 16 }}>{correct ? "✅" : "❌"}</span>}
              {!showResult && <div style={{ color: "var(--border2)", fontSize: 18, marginLeft: "auto" }}>⋮⋮</div>}
            </div>
          );
        })}
      </div>

      {!showResult && onSubmit && (
  <button
    onClick={() => {
      const orderStr = items.map(s => s.label).join("");
      onSubmit(orderStr);
    }}
    style={{
      width: '100%', padding: '13px', marginBottom: 12,
      background: 'var(--accent)', color: '#fff',
      border: 'none', borderRadius: 12, fontSize: 15,
      fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font)',
      transition: 'all .2s',
    }}
  >
    Submit Order ✓
  </button>
)}

      {showResult && correctOrder && (
        <div style={{ background: "rgba(52,211,153,.06)", border: "1px solid rgba(52,211,153,.2)", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "var(--sub)", marginBottom: 12 }}>
          ✅ Correct order: <strong style={{ color: "var(--success)" }}>{correctOrder}</strong>
        </div>
      )}
      {showResult && question.explanation && (
        <div style={{ marginTop: 14, padding: "12px 14px", background: "var(--green-bg)", border: "1px solid rgba(52,211,153,.2)", borderLeft: "3px solid var(--success)", borderRadius: "0 10px 10px 0", fontSize: 13, color: "var(--sub)", lineHeight: 1.65 }}>
          📖 {question.explanation}
        </div>
      )}
    </div>
  );
}