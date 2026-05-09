// SECTION 7 ── START SCREEN
// ─────────────────────────────────────────────────────────────────────────────
 
const TYPE_ICONS = {
  mcq: "🔤", true_false: "✅", fill_blank: "✍️", text: "📝", multi_correct: "☑️",
  mirror_image: "🪞", water_image: "💧", image_mcq: "🖼️", image_options: "🖼️",
  pattern_matrix: "🔢", odd_one_out: "🔍", figure_series: "📐",
  reading_comprehension: "📖", sentence_arrangement: "🔀", para_jumble: "🔀",
  error_spotting: "🔍", cloze_test: "📝", synonym_antonym: "📚",
  table_di: "📊", bar_chart_di: "📊", pie_chart_di: "📊",
  line_graph_di: "📊", caselet_di: "📊",
  code_output: "💻", code_write: "💻", code_debug: "🐛",
  code_fill: "💻", sql_output: "🗄️", flowchart_mcq: "📊", writing: "✍️",
};
 
function StartScreen({ mock, questions, onStart }) {
  const title      = mock?.title || "Quiz";
  const desc       = mock?.description || "";
  const duration   = mock?.durationMinutes || mock?.duration || 30;
  const totalMarks = questions.reduce((s, q) => s + (q.marks ?? q.points ?? 4), 0);
  const negMarks   = questions.some(q => (q.negativeMarks ?? 0) > 0);
  const types      = [...new Set(questions.map(q => q.type || "mcq"))];
 
  // Subject breakdown
  const subjects = {};
  questions.forEach(q => {
    const s = q.subject || "General";
    subjects[s] = (subjects[s] || 0) + 1;
  });
 
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 16px", background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 520, animation: "fadeUp .4s ease" }}>
 
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 32 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg,#2563eb,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#fff", fontSize: 14 }}>BB</div>
          <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "-.02em" }}>Brain<span style={{ color: "var(--accent)" }}>Blitz</span></span>
        </div>
 
        {/* Card */}
        <div style={{ background: "var(--card)", border: "1.5px solid var(--border)", borderRadius: 24, padding: "34px 28px" }}>
          <div style={{ fontSize: "2.5rem", textAlign: "center", marginBottom: 14 }}>⚡</div>
          <h1 style={{ fontSize: "1.7rem", fontWeight: 900, textAlign: "center", marginBottom: 8, letterSpacing: "-.02em" }}>{title}</h1>
          {desc && <p style={{ fontSize: 14, color: "var(--muted)", textAlign: "center", marginBottom: 22, lineHeight: 1.7 }}>{desc}</p>}
 
          {/* Meta chips */}
          <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
            {[
              { icon: "📝", val: `${questions.length} Questions` },
              { icon: "⏱", val: `${duration} min` },
              { icon: "🏆", val: `${totalMarks} Marks` },
              ...(negMarks ? [{ icon: "⚠️", val: "Neg. Marking" }] : []),
            ].map(({ icon, val }) => (
              <span key={val} style={{ padding: "6px 14px", borderRadius: 99, fontSize: 12, fontWeight: 700, border: "1.5px solid var(--border)", background: "var(--surface)", color: "var(--sub)" }}>
                {icon} {val}
              </span>
            ))}
          </div>
 
          {/* Question types */}
          {types.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 22 }}>
              {types.map(t => (
                <span key={t} style={{ padding: "4px 12px", borderRadius: 99, fontSize: 11, border: "1px solid rgba(96,165,250,.2)", background: "rgba(96,165,250,.06)", color: "#60a5fa" }}>
                  {TYPE_ICONS[t] || "❓"} {t.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          )}
 
          {/* Subject breakdown */}
          {Object.keys(subjects).length > 1 && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "14px 16px", marginBottom: 22 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 10 }}>Subject Breakdown</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {Object.entries(subjects).map(([s, cnt]) => (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--sub)" }}>
                    <span style={{ fontWeight: 700, color: "var(--accent)" }}>{cnt}</span> {s}
                  </div>
                ))}
              </div>
            </div>
          )}
 
          {/* Instructions */}
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "16px 18px", marginBottom: 26, textAlign: "left" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 12 }}>Instructions</div>
            {[
              ["✅", "All questions carry marks. Check +/− marks per question."],
              ["🔖", "Use Mark for Review to flag questions and revisit later."],
              ["📋", "Tap the grid icon to jump to any question instantly."],
              ["⏱", "Timer counts down — quiz auto-submits when time is up."],
              ...(negMarks ? [["⚠️", "Wrong answers carry negative marks. Leave blank if unsure."]] : []),
            ].map(([icon, txt]) => (
              <div key={txt} style={{ display: "flex", gap: 10, fontSize: 13, color: "var(--sub)", marginBottom: 8, lineHeight: 1.5 }}>
                <span style={{ flexShrink: 0 }}>{icon}</span><span>{txt}</span>
              </div>
            ))}
          </div>
 
          <button onClick={onStart} style={{ width: "100%", padding: 16, borderRadius: 14, background: "linear-gradient(135deg, #2563eb, #4f46e5)", border: "none", color: "#fff", fontSize: "1rem", fontWeight: 900, cursor: "pointer", fontFamily: "var(--font)", transition: "all .2s", letterSpacing: ".02em" }}
            onMouseOver={e => e.currentTarget.style.filter = "brightness(1.1)"}
            onMouseOut={e => e.currentTarget.style.filter = ""}
          >
            Start Quiz →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StartScreenPage() {
  return null;
}