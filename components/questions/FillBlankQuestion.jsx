 import QuestionMeta from './QuestionMeta'
/* ── 5d. Fill Blank / Cloze ── */
export default function FillBlankQuestion({ question, selectedAnswer, onAnswer, onChangeText, onSubmit, textAnswer, isMarked, onMark, showResult, hideSubmit }) {  
  const blanks = question.fillBlankPayload?.blanks || question.fillBlankAnswers || [];
const isSimple = blanks.length === 0;
  const isMulti   = blanks.length > 1;
 
  const getValue = (i) => {
    if (!isMulti) return selectedAnswer || "";
    return Array.isArray(selectedAnswer) ? selectedAnswer[i] || "" : "";
  };
 
 const handleChange = (i, val) => {
    const fn = onAnswer || onChangeText;
    if (!isMulti) { 
      if (typeof fn === 'function') fn(val); 
      return; 
    }
    const cur = Array.isArray(selectedAnswer) ? [...selectedAnswer] : new Array(blanks.length).fill("");
    cur[i] = val;
    if (typeof fn === 'function') fn(cur);
  };
 
  const checkCorrect = (i) => {
    if (isSimple) return String(getValue(0)).trim().toLowerCase() === (blanks[0]?.correctAnswer || question.correctAnswer || "").trim().toLowerCase();
    const blank = blanks[i];
    const val = String(getValue(i)).trim();
    if (!blank?.correctAnswer) return false;
    return blank.caseSensitive ? val === blank.correctAnswer : val.toLowerCase() === blank.correctAnswer.toLowerCase();
  };
 
  // Cloze inline rendering
  const isCloze = (question.questionType || question.type) === "cloze_test" && question.passageText;
  const renderCloze = () => {
    if (!question.passageText) return null;
    let blankIdx = 0;
    const parts = question.passageText.split("_____");
    return (
      <div style={{ fontSize: 15, lineHeight: 2, color: "var(--sub)", marginBottom: 20 }}>
        {parts.map((part, pi) => (
          <span key={pi}>
            {part}
            {pi < parts.length - 1 && (() => {
              const bi = blankIdx++;
              const val = getValue(bi);
              const isOk = showResult ? checkCorrect(bi) : null;
              return (
                <input
                  key={bi}
                  value={val}
                  onChange={e => !showResult && handleChange(bi, e.target.value)}
                  disabled={showResult}
                  placeholder={blanks[bi]?.blankHint || `Blank ${bi+1}`}
                  style={{ display: "inline-block", verticalAlign: "middle", margin: "0 6px", background: "var(--surface)", border: "none", borderBottom: `2px solid ${showResult ? (isOk ? "var(--success)" : "var(--fail)") : "var(--accent)"}`, color: showResult ? (isOk ? "var(--success)" : "var(--fail)") : "var(--text)", fontSize: 14, fontFamily: "var(--font)", padding: "2px 6px", outline: "none", width: 110, textAlign: "center" }}
                />
              );
            })()}
          </span>
        ))}
      </div>
    );
  };
 
  return (
    <div>
      <QuestionMeta question={question} isMarked={isMarked} onMark={onMark} typeName={(question.questionType || question.type) === "cloze_test" ? "CLOZE TEST" : "FILL BLANK"} />
      <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.75, color: "var(--text)", marginBottom: 16 }}>{question.questionText || question.question}</div>
      {question.hint && !showResult && (
        <div style={{ background: "rgba(59,130,246,.07)", border: "1px solid rgba(59,130,246,.2)", borderRadius: 10, padding: "11px 14px", fontSize: 13, color: "#93c5fd", marginBottom: 16 }}>💡 {question.hint}</div>
      )}
      {isCloze ? renderCloze() : (
        <div>
          {(isSimple ? [null] : blanks).map((blank, i) => {
            const val  = getValue(i);
            const isOk = showResult ? checkCorrect(i) : null;
            return (
              <div key={i} style={{ marginBottom: 12 }}>
                {!isSimple && (
                  <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>
                    Blank {i+1}{blank?.blankHint ? ` — ${blank.blankHint}` : ""}
                  </div>
                )}
                <input
                  value={val}
                  onChange={e => !showResult && handleChange(i, e.target.value)}
                  disabled={showResult}
                  placeholder={blank?.blankHint || "Type your answer…"}
                  style={{ width: "100%", padding: "13px 16px", background: "var(--surface)", border: `1.5px solid ${showResult ? (isOk ? "var(--success)" : "var(--fail)") : "var(--border)"}`, borderRadius: 12, color: showResult ? (isOk ? "var(--success)" : "var(--fail)") : "var(--text)", fontSize: 15, fontFamily: "var(--font)", outline: "none", transition: "border-color .2s", marginBottom: 4 }}
                />
                {showResult && (
                  <div style={{ fontSize: 12, marginBottom: 6, color: isOk ? "var(--success)" : "var(--fail)" }}>
                    {isOk ? "✅ Correct!" : `Correct: ${blank?.correctAnswer || question.correctAnswer}`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {!showResult && !hideSubmit && (
        <button
          onClick={onSubmit}
          disabled={!getValue(0)?.trim()}
          style={{
            width: '100%',
            padding: '13px',
            marginTop: 8,
            marginBottom: 12,
            background: getValue(0)?.trim() ? 'var(--accent)' : 'var(--surface)',
            color: getValue(0)?.trim() ? '#fff' : 'var(--muted)',
            border: '1.5px solid var(--border)',
            borderRadius: 12,
            fontSize: 15,
            fontWeight: 700,
            cursor: getValue(0)?.trim() ? 'pointer' : 'not-allowed',
            fontFamily: 'var(--font)',
            transition: 'all .2s',
          }}
        >
          Check Answer ✓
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