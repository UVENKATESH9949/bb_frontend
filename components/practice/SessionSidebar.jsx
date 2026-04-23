import styles from './practice.module.css';

export default function SessionSidebar({ topics, currentTopic, onTopicSelect, progress, isOpen, onClose }) {
  return (
    <>
      {isOpen && <div className={styles.sidebarOverlay} onClick={onClose} />}
      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarTitle}>Topics</span>
          <button className={styles.sidebarClose} onClick={onClose}>✕</button>
        </div>

        <div className={styles.topicList}>
          {topics.map((topic, idx) => {
            const p = progress[topic] || { answered: 0, total: 0, correct: 0 };
            const pct = p.total > 0 ? Math.round((p.answered / p.total) * 100) : 0;
            const isActive = topic === currentTopic;

            return (
              <button
                key={topic}
                className={`${styles.topicItem} ${isActive ? styles.topicActive : ''}`}
                onClick={() => { onTopicSelect(topic); onClose(); }}
              >
                <div className={styles.topicTop}>
                  <span className={styles.topicNum}>{idx + 1}</span>
                  <span className={styles.topicName}>{topic}</span>
                  {p.answered > 0 && (
                    <span className={styles.topicBadge}>
                      {p.correct}/{p.answered}
                    </span>
                  )}
                </div>
                <div className={styles.topicBar}>
                  <div
                    className={styles.topicBarFill}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className={styles.topicMeta}>
                  {p.total > 0 ? `${p.answered}/${p.total} done` : 'Not started'}
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}