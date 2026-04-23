export default function QuestionMeta({ question, isMarked, onMark, typeName }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12
    }}>
      
      {/* LEFT: Question Type */}
      <div style={{
        fontSize: 12,
        fontWeight: 700,
        color: "var(--accent)",
        background: "var(--blue-bg)",
        padding: "4px 10px",
        borderRadius: 6
      }}>
        {typeName}
      </div>

      {/* RIGHT: Mark Button */}
      <button
        onClick={onMark}
        style={{
          fontSize: 12,
          padding: "4px 10px",
          borderRadius: 6,
          border: "1px solid var(--border)",
          background: isMarked ? "var(--accent)" : "transparent",
          color: isMarked ? "#fff" : "var(--muted)",
          cursor: "pointer"
        }}
      >
        {isMarked ? "★ Marked" : "☆ Mark"}
      </button>

    </div>
  );
}