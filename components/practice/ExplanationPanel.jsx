import { useState } from 'react';
import styles from './practice.module.css';

const SECTIONS = [
  { key: 'whatAsked',       icon: '🔍', label: 'What is being asked',    color: '#4ecdc4' },
  { key: 'whatWeHave',      icon: '📦', label: 'What we have / given',   color: '#60a5fa' },
  { key: 'approach',        icon: '🧭', label: 'Recommended approach',   color: '#f5c842' },
  { key: 'stepByStep',      icon: '🪄', label: 'Step-by-step solution',  color: '#a78bfa' },
  { key: 'otherApproaches', icon: '🔀', label: 'Other approaches',       color: '#fb923c' },
];

export default function ExplanationPanel({ explanation, isCorrect, correctAnswer, userAnswer, questionType }) {
  const [openSections, setOpenSections] = useState({ whatAsked: true, stepByStep: true });

  const toggle = (key) => setOpenSections(p => ({ ...p, [key]: !p[key] }));

  if (!explanation) return null;

  return (
    <div className={styles.explanationPanel}>

      {/* Result Banner */}
      <div className={`${styles.resultBanner} ${isCorrect ? styles.resultCorrect : styles.resultWrong}`}>
        <span className={styles.resultIcon}>{isCorrect ? '✓' : '✗'}</span>
        <div className={styles.resultText}>
          <strong>{isCorrect ? 'Correct!' : 'Incorrect'}</strong>
          {!isCorrect && (
            <span className={styles.correctAns}>
              Correct answer: <em>{Array.isArray(correctAnswer) ? correctAnswer.join(', ') : correctAnswer}</em>
            </span>
          )}
        </div>
        <div className={`${styles.resultPill} ${isCorrect ? styles.pillGreen : styles.pillRed}`}>
          {isCorrect ? '+1' : '0'}
        </div>
      </div>

      {/* Explanation Sections */}
      <div className={styles.expSections}>
        {SECTIONS.map(({ key, icon, label, color }) => {
          const content = explanation[key];
          if (!content) return null;
          const isOpen = openSections[key];
          const isArray = Array.isArray(content);

          return (
            <div key={key} className={styles.expSection}>
              <button
                className={styles.expSectionHeader}
                onClick={() => toggle(key)}
                style={{ '--accent': color }}
              >
                <span className={styles.expIcon}>{icon}</span>
                <span className={styles.expLabel}>{label}</span>
                <span className={`${styles.expChevron} ${isOpen ? styles.expChevronOpen : ''}`}>›</span>
              </button>

              {isOpen && (
                <div className={styles.expBody}>
                  {isArray ? (
                    <div className={styles.approachList}>
                      {content.map((item, i) => (
                        <div key={i} className={styles.approachItem}>
                          <div className={styles.approachNum} style={{ background: `${color}20`, color }}>
                            {i + 1}
                          </div>
                          <div className={styles.approachText}>
                            {typeof item === 'object' ? (
                              <>
                                <div className={styles.approachTitle}>{item.name}</div>
                                <div className={styles.approachDesc}>{item.description}</div>
                                {item.complexity && (
                                  <div className={styles.complexityRow}>
                                    {item.complexity.time && (
                                      <span className={styles.complexityBadge} style={{ background: 'rgba(96,165,250,.1)', color: '#60a5fa' }}>
                                        ⏱ Time: {item.complexity.time}
                                      </span>
                                    )}
                                    {item.complexity.space && (
                                      <span className={styles.complexityBadge} style={{ background: 'rgba(167,139,250,.1)', color: '#a78bfa' }}>
                                        💾 Space: {item.complexity.space}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className={styles.approachDesc}>{item}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      className={styles.expContent}
                      dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br/>') }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}