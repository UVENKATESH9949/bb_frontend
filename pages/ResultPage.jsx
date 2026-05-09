// SECTION 8 ── RESULT PAGE
// ─────────────────────────────────────────────────────────────────────────────
 
function ResultPage({ result, questions, qTimes, mockTitle, onRetry, onHome }) {
  const { score, correct, incorrect, unattempted, total, pct, detail } = result;
  const [showReview, setShowReview] = useState(false);
 
  const stars   = pct >= 80 ? 3 : pct >= 60 ? 2 : pct >= 40 ? 1 : 0;
  const grades  = ["😓", "🙁", "😊", "🌟"];
  const titles  = ["Keep Practicing!", "Good Effort!", "Well Done!", "Outstanding!"];
  const msgs    = [
    "Every attempt is a step forward. Review your mistakes and try again!",
    "You're making progress. Focus on weak areas to improve.",
    "Solid performance! A little more focus and you'll ace it.",
    "Exceptional! You've mastered this topic.",
  ];
 
  const totalMs  = Object.values(qTimes || {}).reduce((a, b) => a + b, 0);
  const totalSecs= Math.round(totalMs / 1000);
  const avgSecs  = total > 0 ? Math.round(totalSecs / total) : 0;
 
  const wrongDetail = detail.filter(d => d.status === "incorrect");
 
  // Donut progress ring
  const radius    = 54;
  const circ      = 2 * Math.PI * radius;
  const offset    = circ - (pct / 100) * circ;
  const ringColor = pct >= 70 ? "var(--success)" : pct >= 40 ? "var(--warn)" : "var(--fail)";
 
  return (
    <div style={{ minHeight: "100vh", padding: "32px 16px 60px", background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 560, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>
 
        {/* Hero card */}
        <div style={{ background: "var(--card)", border: "1.5px solid var(--border)", borderRadius: 24, padding: "30px 24px", textAlign: "center", animation: "fadeUp .35s ease" }}>
          <div style={{ fontSize: "3rem", marginBottom: 10, animation: "bounce 1s ease 2" }}>{grades[stars]}</div>
          <h1 style={{ fontSize: "1.7rem", fontWeight: 900, marginBottom: 6, letterSpacing: "-.02em" }}>{titles[stars]}</h1>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 24, lineHeight: 1.6 }}>{msgs[stars]}</p>
 
          {/* Score ring */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <svg width={130} height={130} viewBox="0 0 130 130">
              <circle cx={65} cy={65} r={radius} fill="none" stroke="var(--border)" strokeWidth={10} />
              <circle cx={65} cy={65} r={radius} fill="none" stroke={ringColor} strokeWidth={10}
                strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
                transform="rotate(-90 65 65)" style={{ transition: "stroke-dashoffset 1s ease" }} />
              <text x={65} y={60} textAnchor="middle" fill="var(--text)" fontSize={24} fontWeight={900} fontFamily="var(--font)">{pct}%</text>
              <text x={65} y={79} textAnchor="middle" fill="var(--muted)" fontSize={12} fontFamily="var(--font)">accuracy</text>
            </svg>
          </div>
 
          {/* Stars */}
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 22, fontSize: "1.8rem" }}>
            {[1,2,3].map(s => <span key={s} style={{ opacity: s <= stars ? 1 : .25, transition: `opacity .3s ${s * .15}s` }}>{s <= stars ? "⭐" : "☆"}</span>)}
          </div>
 
          {/* Stats grid */}
          <div style={{ display: "flex", border: "1.5px solid var(--border)", borderRadius: 14, overflow: "hidden", marginBottom: 20 }}>
            {[
              { val: score,       label: "Score",        color: "var(--accent)" },
              { val: correct,     label: "Correct",      color: "var(--success)" },
              { val: incorrect,   label: "Wrong",        color: "var(--fail)" },
              { val: unattempted, label: "Skipped",      color: "var(--muted)" },
            ].map(({ val, label, color }, i, arr) => (
              <div key={label} style={{ flex: 1, padding: "14px 8px", borderRight: i < arr.length - 1 ? "1.5px solid var(--border)" : "none", textAlign: "center" }}>
                <div style={{ fontSize: "1.4rem", fontWeight: 900, color }}>{val}</div>
                <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 3, textTransform: "uppercase", letterSpacing: ".05em" }}>{label}</div>
              </div>
            ))}
          </div>
 
          {/* Time stats */}
          {totalSecs > 0 && (
            <div style={{ display: "flex", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden", marginBottom: 22 }}>
              {[
                { val: `${Math.floor(totalSecs/60)}m ${totalSecs%60}s`, label: "Total time" },
                { val: `${avgSecs}s`,  label: "Avg per Q" },
                { val: avgSecs < 20 ? "🚀 Fast" : avgSecs < 45 ? "👍 Good" : "🐢 Slow", label: "Speed" },
              ].map(({ val, label }, i, arr) => (
                <div key={label} style={{ flex: 1, padding: "12px 8px", borderRight: i < arr.length - 1 ? "1px solid var(--border)" : "none", textAlign: "center" }}>
                  <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#60a5fa" }}>{val}</div>
                  <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
          )}
 
          {/* Buttons */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={onHome} style={{ flex: 1, minWidth: 100, padding: "13px 16px", borderRadius: 12, fontSize: ".9rem", fontWeight: 700, border: "1.5px solid var(--border)", background: "var(--surface)", color: "var(--text)", cursor: "pointer", fontFamily: "var(--font)", transition: "all .2s" }}>
              🏠 Home
            </button>
            <button onClick={() => setShowReview(v => !v)} style={{ flex: 1, minWidth: 100, padding: "13px 16px", borderRadius: 12, fontSize: ".9rem", fontWeight: 700, border: "1.5px solid var(--border2)", background: "var(--surface)", color: "var(--sub)", cursor: "pointer", fontFamily: "var(--font)", transition: "all .2s" }}>
              📖 Review
            </button>
            <button onClick={onRetry} style={{ flex: 2, padding: "13px 16px", borderRadius: 12, fontSize: ".9rem", fontWeight: 900, background: "linear-gradient(135deg, #2563eb, #4f46e5)", border: "none", color: "#fff", cursor: "pointer", fontFamily: "var(--font)", transition: "all .2s" }}>
              🔄 Retry Quiz
            </button>
          </div>
        </div>
 
        {/* Review section */}
        {showReview && (
          <div style={{ background: "var(--card)", border: "1.5px solid var(--border)", borderRadius: 22, padding: 24, animation: "fadeUp .35s ease" }}>
            <div style={{ fontWeight: 900, fontSize: "1.05rem", marginBottom: 6 }}>📖 Question Review</div>
            <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 18, lineHeight: 1.5 }}>Review all questions with correct answers and explanations.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {detail.map((d, i) => {
                const q     = d.q;
                const ans   = d.ans;
                const bg    = d.status === "correct" ? "var(--green-bg)" : d.status === "incorrect" ? "var(--red-bg)" : "transparent";
                const bdr   = d.status === "correct" ? "rgba(52,211,153,.2)" : d.status === "incorrect" ? "rgba(248,113,113,.2)" : "var(--border)";
 
                const ansLabel = (() => {
                  if (ans === null || ans === undefined) return "Not answered";
                  if (Array.isArray(ans)) return ans.map(a => LETTERS[a] || a).join(", ");
                  const opts = q.options || [];
                  if (typeof ans === "number" && opts[ans]) return `${LETTERS[ans]}: ${opts[ans].optionText || opts[ans].text || opts[ans]}`;
                  return String(ans);
                })();
 
                return (
                  <div key={i} style={{ background: "var(--surface)", border: `1.5px solid ${bdr}`, borderRadius: 14, padding: "14px 16px", transition: "all .2s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{ width: 24, height: 24, borderRadius: "50%", background: bg, border: `1px solid ${bdr}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0, color: d.status === "correct" ? "var(--success)" : d.status === "incorrect" ? "var(--fail)" : "var(--muted)" }}>
                        {i+1}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: ".88rem", lineHeight: 1.5, color: "var(--sub)", flex: 1 }}>{q.questionText || q.question}</div>
                    </div>
                    {d.status !== "unattempted" && (
                      <div style={{ fontSize: ".82rem", color: d.status === "correct" ? "var(--success)" : "var(--fail)", marginBottom: 4 }}>
                        {d.status === "correct" ? "✅ Correct" : `❌ Your answer: ${ansLabel}`}
                      </div>
                    )}
                    {d.status === "unattempted" && <div style={{ fontSize: ".82rem", color: "var(--muted)" }}>⏭ Skipped</div>}
                    {q.explanation && (
                      <div style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--border)", fontStyle: "italic", lineHeight: 1.5 }}>
                        💡 {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ResultPageRoute() {
  return null;
}