import { useState, useEffect } from 'react';
import styles from './practice.module.css';

// ── MCQ ───────────────────────────────────────────────────────────────────────
function MCQQuestion({ question, onAnswer, answered }) {
  const [selected, setSelected] = useState(null);

  const handleSelect = (opt) => {
    if (answered) return;
    setSelected(opt);
    onAnswer(opt);
  };

  const isCorrect = (opt) => answered && opt === question.correct;
  const isWrong   = (opt) => answered && opt === selected && opt !== question.correct;

  return (
    <div className={styles.optionsList}>
      {question.options.map((opt, i) => (
        <button
          key={i}
          className={`${styles.optionBtn}
            ${selected === opt ? styles.optionSelected : ''}
            ${isCorrect(opt) ? styles.optionCorrect : ''}
            ${isWrong(opt)   ? styles.optionWrong   : ''}`}
          onClick={() => handleSelect(opt)}
          disabled={answered}
        >
          <span className={styles.optionKey}>{String.fromCharCode(65 + i)}</span>
          <span className={styles.optionText}>{opt}</span>
          {isCorrect(opt) && <span className={styles.optionMark}>✓</span>}
          {isWrong(opt)   && <span className={styles.optionMark}>✗</span>}
        </button>
      ))}
    </div>
  );
}

// ── TRUE / FALSE ──────────────────────────────────────────────────────────────
function TrueFalseQuestion({ question, onAnswer, answered }) {
  const [selected, setSelected] = useState(null);

  const handleSelect = (val) => {
    if (answered) return;
    setSelected(val);
    onAnswer(val);
  };

  return (
    <div className={styles.tfRow}>
      {['True', 'False'].map(val => {
        const isCorrect = answered && val === question.correct;
        const isWrong   = answered && val === selected && val !== question.correct;
        return (
          <button
            key={val}
            className={`${styles.tfBtn}
              ${selected === val ? styles.tfSelected : ''}
              ${isCorrect ? styles.optionCorrect : ''}
              ${isWrong   ? styles.optionWrong   : ''}`}
            onClick={() => handleSelect(val)}
            disabled={answered}
          >
            <span className={styles.tfIcon}>{val === 'True' ? '✓' : '✗'}</span>
            {val}
          </button>
        );
      })}
    </div>
  );
}

// ── MULTI CORRECT ─────────────────────────────────────────────────────────────
function MultiCorrectQuestion({ question, onAnswer, answered }) {
  const [selected, setSelected] = useState([]);

  const toggle = (opt) => {
    if (answered) return;
    setSelected(prev =>
      prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]
    );
  };

  const handleSubmit = () => onAnswer(selected);

  const correctSet = new Set(Array.isArray(question.correct) ? question.correct : [question.correct]);

  return (
    <div>
      <div className={styles.multiHint}>Select all that apply</div>
      <div className={styles.optionsList}>
        {question.options.map((opt, i) => {
          const isSelected = selected.includes(opt);
          const isCorrect  = answered && correctSet.has(opt);
          const isWrong    = answered && isSelected && !correctSet.has(opt);
          const isMissed   = answered && !isSelected && correctSet.has(opt);

          return (
            <button
              key={i}
              className={`${styles.optionBtn}
                ${isSelected ? styles.optionSelected : ''}
                ${isCorrect  ? styles.optionCorrect  : ''}
                ${isWrong    ? styles.optionWrong    : ''}
                ${isMissed   ? styles.optionMissed   : ''}`}
              onClick={() => toggle(opt)}
              disabled={answered}
            >
              <span className={`${styles.optionKey} ${isSelected ? styles.optionKeyChecked : ''}`}>
                {isSelected ? '✓' : String.fromCharCode(65 + i)}
              </span>
              <span className={styles.optionText}>{opt}</span>
            </button>
          );
        })}
      </div>
      {!answered && (
        <button
          className={styles.submitAnswerBtn}
          onClick={handleSubmit}
          disabled={selected.length === 0}
        >
          Submit Answer
        </button>
      )}
    </div>
  );
}

// ── FILL IN THE BLANK ─────────────────────────────────────────────────────────
function FillBlankQuestion({ question, onAnswer, answered }) {
  const [value, setValue] = useState('');

  // question.text uses ___ as placeholder
  const parts = question.text ? question.text.split('___') : ['', ''];

  const handleSubmit = () => {
    if (value.trim()) onAnswer(value.trim());
  };

  const isCorrect = answered &&
    value.trim().toLowerCase() === (question.correct || '').toLowerCase();

  return (
    <div className={styles.fillBlankWrap}>
      <div className={styles.fillSentence}>
        {parts[0]}
        <input
          className={`${styles.fillInput} ${answered ? (isCorrect ? styles.fillCorrect : styles.fillWrong) : ''}`}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !answered && handleSubmit()}
          placeholder="type answer..."
          disabled={answered}
        />
        {parts[1]}
      </div>
      {answered && !isCorrect && (
        <div className={styles.fillCorrectAnswer}>
          Correct answer: <strong>{question.correct}</strong>
        </div>
      )}
      {!answered && (
        <button
          className={styles.submitAnswerBtn}
          onClick={handleSubmit}
          disabled={!value.trim()}
        >
          Submit
        </button>
      )}
    </div>
  );
}

// ── TEXT ANSWER ───────────────────────────────────────────────────────────────
function TextAnswerQuestion({ question, onAnswer, answered }) {
  const [value, setValue] = useState('');

  return (
    <div className={styles.textAnswerWrap}>
      <textarea
        className={styles.textAnswerInput}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Write your answer here..."
        rows={5}
        disabled={answered}
      />
      {!answered && (
        <button
          className={styles.submitAnswerBtn}
          onClick={() => onAnswer(value)}
          disabled={!value.trim()}
        >
          Submit Answer
        </button>
      )}
      {answered && question.correct && (
        <div className={styles.textModelAnswer}>
          <div className={styles.modelAnswerLabel}>Model Answer</div>
          <div className={styles.modelAnswerText}>{question.correct}</div>
        </div>
      )}
    </div>
  );
}

// ── ARRANGEMENT ───────────────────────────────────────────────────────────────
function ArrangementQuestion({ question, onAnswer, answered }) {
  const [items, setItems] = useState(() =>
    question.items ? [...question.items].sort(() => Math.random() - 0.5) : []
  );
  const [dragIdx, setDragIdx] = useState(null);

  const handleDragStart = (i) => setDragIdx(i);
  const handleDrop = (i) => {
    if (dragIdx === null || dragIdx === i) return;
    const next = [...items];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(i, 0, moved);
    setItems(next);
    setDragIdx(null);
  };

  const handleSubmit = () => onAnswer(items);

  const correctOrder = question.correct || [];
  const isOrderCorrect = answered &&
    items.every((item, i) => item === correctOrder[i]);

  return (
    <div className={styles.arrangementWrap}>
      <div className={styles.arrangementHint}>Drag to arrange in correct order</div>
      <div className={styles.arrangementList}>
        {items.map((item, i) => {
          const isCorrectPos = answered && item === correctOrder[i];
          const isWrongPos   = answered && item !== correctOrder[i];
          return (
            <div
              key={item}
              draggable={!answered}
              onDragStart={() => handleDragStart(i)}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(i)}
              className={`${styles.arrangementItem}
                ${isCorrectPos ? styles.optionCorrect : ''}
                ${isWrongPos   ? styles.optionWrong   : ''}`}
            >
              <span className={styles.arrangementHandle}>⠿</span>
              <span className={styles.arrangementNum}>{i + 1}</span>
              <span className={styles.arrangementText}>{item}</span>
            </div>
          );
        })}
      </div>
      {answered && !isOrderCorrect && (
        <div className={styles.correctOrderWrap}>
          <div className={styles.correctOrderLabel}>Correct order:</div>
          {correctOrder.map((item, i) => (
            <div key={i} className={styles.correctOrderItem}>
              <span className={styles.arrangementNum}>{i + 1}</span> {item}
            </div>
          ))}
        </div>
      )}
      {!answered && (
        <button className={styles.submitAnswerBtn} onClick={handleSubmit}>
          Submit Order
        </button>
      )}
    </div>
  );
}

// ── IMAGE QUESTION ────────────────────────────────────────────────────────────
function ImageQuestion({ question, onAnswer, answered }) {
  const [selected, setSelected] = useState(null);

  const handleSelect = (opt) => {
    if (answered) return;
    setSelected(opt);
    onAnswer(opt);
  };

  return (
    <div className={styles.imageQuestionWrap}>
      {question.image && (
        <div className={styles.questionImageWrap}>
          <img src={question.image} alt="Question" className={styles.questionImage} />
        </div>
      )}
      {question.options && (
        <div className={styles.imageOptions}>
          {question.options.map((opt, i) => {
            const isImg = opt.startsWith?.('http') || opt.startsWith?.('/');
            const isCorrect = answered && opt === question.correct;
            const isWrong   = answered && opt === selected && opt !== question.correct;

            return (
              <button
                key={i}
                className={`${styles.imageOptBtn}
                  ${selected === opt ? styles.optionSelected : ''}
                  ${isCorrect ? styles.optionCorrect : ''}
                  ${isWrong   ? styles.optionWrong   : ''}`}
                onClick={() => handleSelect(opt)}
                disabled={answered}
              >
                {isImg
                  ? <img src={opt} alt={`Option ${i + 1}`} className={styles.optionImage} />
                  : <><span className={styles.optionKey}>{String.fromCharCode(65 + i)}</span>{opt}</>
                }
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── CODE OUTPUT ───────────────────────────────────────────────────────────────
function CodeOutputQuestion({ question, onAnswer, answered }) {
  const [value, setValue] = useState('');

  const isCorrect = answered &&
    value.trim() === (question.correct || '').trim();

  return (
    <div className={styles.codeQuestionWrap}>
      <div className={styles.codeBlock}>
        <div className={styles.codeBlockHeader}>
          <span className={styles.codeLang}>{question.language || 'code'}</span>
        </div>
        <pre className={styles.codePre}><code>{question.code}</code></pre>
      </div>
      <div className={styles.codeOutputLabel}>What is the output?</div>
      <input
        className={`${styles.codeOutputInput} ${answered ? (isCorrect ? styles.fillCorrect : styles.fillWrong) : ''}`}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Enter expected output..."
        disabled={answered}
        onKeyDown={e => e.key === 'Enter' && !answered && value.trim() && onAnswer(value.trim())}
      />
      {answered && !isCorrect && (
        <div className={styles.fillCorrectAnswer}>
          Correct output: <strong>{question.correct}</strong>
        </div>
      )}
      {!answered && (
        <button
          className={styles.submitAnswerBtn}
          onClick={() => onAnswer(value.trim())}
          disabled={!value.trim()}
        >
          Submit
        </button>
      )}
    </div>
  );
}

// ── READING COMPREHENSION / DI ─────────────────────────────────────────────
function PassageQuestion({ question, onAnswer, answered }) {
  const [selected, setSelected] = useState(null);

  const handleSelect = (opt) => {
    if (answered) return;
    setSelected(opt);
    onAnswer(opt);
  };

  const isCorrect = (opt) => answered && opt === question.correct;
  const isWrong   = (opt) => answered && opt === selected && opt !== question.correct;

  return (
    <div className={styles.passageWrap}>
      {question.passage && (
        <div className={styles.passageBox}>
          <div className={styles.passageLabel}>Passage</div>
          <div className={styles.passageText}>{question.passage}</div>
        </div>
      )}
      {question.chartData && (
        <div className={styles.chartPlaceholder}>
          📊 Chart / DI data will render here
        </div>
      )}
      <div className={styles.passageQuestion}>{question.questionText || question.question}</div>
      <div className={styles.optionsList}>
        {(question.options || []).map((opt, i) => (
          <button
            key={i}
            className={`${styles.optionBtn}
              ${selected === opt ? styles.optionSelected : ''}
              ${isCorrect(opt) ? styles.optionCorrect : ''}
              ${isWrong(opt)   ? styles.optionWrong   : ''}`}
            onClick={() => handleSelect(opt)}
            disabled={answered}
          >
            <span className={styles.optionKey}>{String.fromCharCode(65 + i)}</span>
            <span className={styles.optionText}>{opt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── WRITING QUESTION ──────────────────────────────────────────────────────────
function WritingQuestion({ question, onAnswer, answered }) {
  const [value, setValue] = useState('');

  return (
    <div className={styles.writingWrap}>
      {question.prompt && (
        <div className={styles.writingPrompt}>{question.prompt}</div>
      )}
      {question.wordLimit && (
        <div className={styles.writingMeta}>
          Word limit: <strong>{question.wordLimit}</strong> words
          {' · '}Current: <strong>{value.trim().split(/\s+/).filter(Boolean).length}</strong>
        </div>
      )}
      <textarea
        className={styles.writingInput}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Write your response here..."
        rows={8}
        disabled={answered}
      />
      {!answered && (
        <button
          className={styles.submitAnswerBtn}
          onClick={() => onAnswer(value)}
          disabled={!value.trim()}
        >
          Submit
        </button>
      )}
    </div>
  );
}

// ── MAIN RENDERER ─────────────────────────────────────────────────────────────
const TYPE_MAP = {
  mcq:                    MCQQuestion,
  true_false:             TrueFalseQuestion,
  multi_correct:          MultiCorrectQuestion,
  fill_blank:             FillBlankQuestion,
  text_answer:            TextAnswerQuestion,
  sentence_arrangement:   ArrangementQuestion,
  para_jumble:            ArrangementQuestion,
  image_mcq:              ImageQuestion,
  mirror_image:           ImageQuestion,
  water_image:            ImageQuestion,
  image_options:          ImageQuestion,
  pattern_matrix:         ImageQuestion,
  odd_one_out:            ImageQuestion,
  figure_series:          ImageQuestion,
  code_output:            CodeOutputQuestion,
  sql_output:             CodeOutputQuestion,
  reading_comprehension:  PassageQuestion,
  error_spotting:         PassageQuestion,
  cloze_test:             PassageQuestion,
  synonym_antonym:        MCQQuestion,
  table_di:               PassageQuestion,
  bar_chart_di:           PassageQuestion,
  pie_chart_di:           PassageQuestion,
  line_graph_di:          PassageQuestion,
  caselet_di:             PassageQuestion,
  mail_writing:           WritingQuestion,
  essay_writing:          WritingQuestion,
  report_writing:         WritingQuestion,
  speech_round:           WritingQuestion,
};

export default function QuestionCard({
  question, questionNumber, totalQuestions,
  onAnswer, onNext, onPrev, onSkip,
  answered, isFirst, isLast,
  bookmarked, onBookmark,
  onShowHint, hintVisible, hint,
}) {
  const QuestionComponent = TYPE_MAP[question?.type] || MCQQuestion;

  const typeLabel = question?.type?.replace(/_/g, ' ').toUpperCase() || 'MCQ';
  const difficultyColor = {
    easy:   '#4ecdc4',
    medium: '#f5c842',
    hard:   '#ff6b6b',
  }[question?.difficulty] || '#94a3b8';

  return (
    <div className={styles.questionCard}>
      {/* Card Header */}
      <div className={styles.qCardHeader}>
        <div className={styles.qMeta}>
          <span className={styles.qTypeBadge}>{typeLabel}</span>
          <span className={styles.qDiffBadge} style={{ background: `${difficultyColor}20`, color: difficultyColor }}>
            {question?.difficulty || 'medium'}
          </span>
        </div>
        <div className={styles.qActions}>
          <button
            className={`${styles.qActionBtn} ${bookmarked ? styles.qActionActive : ''}`}
            onClick={onBookmark}
            title="Bookmark"
          >
            {bookmarked ? '🔖' : '📌'}
          </button>
          {hint && (
            <button
              className={`${styles.qActionBtn} ${hintVisible ? styles.qActionActive : ''}`}
              onClick={onShowHint}
              title="Hint"
            >
              💡
            </button>
          )}
        </div>
      </div>

      {/* Hint */}
      {hintVisible && hint && (
        <div className={styles.hintBox}>
          <span className={styles.hintIcon}>💡</span>
          {hint}
        </div>
      )}

      {/* Question Text */}
      <div className={styles.questionText}>{question?.question}</div>

      {/* Question Component */}
      <div className={styles.questionBody}>
        <QuestionComponent
          question={question}
          onAnswer={onAnswer}
          answered={answered}
        />
      </div>

      {/* Navigation */}
      <div className={styles.qNavRow}>
        <button
          className={styles.qNavBtn}
          onClick={onPrev}
          disabled={isFirst}
        >
          ← Prev
        </button>
        {!answered && (
          <button className={styles.qSkipBtn} onClick={onSkip}>
            Skip →
          </button>
        )}
        {answered && (
          <button
            className={styles.qNextBtn}
            onClick={onNext}
          >
            {isLast ? 'Finish Session' : 'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}