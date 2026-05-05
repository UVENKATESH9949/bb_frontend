// pages/admin/questions/new.js
// Add Question — dynamic form that changes based on selected question type
// Wired to all /api/admin/questions/* create endpoints

import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/admin/AdminLayout';
import {
  createMcqQuestion, createFillBlankQuestion, createArrangementQuestion,
  createImageQuestion, createCodingQuestion, createCodeSnippetQuestion,
  createWritingQuestion, createQuestionGroup, uploadImage, uploadAudio,
} from '../../../services/adminService';
import {
  EXAM_CATEGORIES, EXAM_TYPES, DIFFICULTY_LEVELS, QUESTION_TYPES,
  QUESTION_TYPE_GROUPS, LANGUAGES, PROGRAMMING_LANGUAGES,
} from '../../../utils/adminConstants';
import { buildQuestionPayload, validateQuestionForm } from '../../../utils/adminQuestionPayloads';
import styles from '../../../styles/admin/QuestionForm.module.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const groupedTypes = QUESTION_TYPE_GROUPS.map(group => ({
  group,
  types: QUESTION_TYPES.filter(t => t.group === group),
}));

function getEndpointForType(qType) {
  return QUESTION_TYPES.find(t => t.value === qType)?.endpoint || 'mcq';
}

const isMcqLike = (t) => ['MCQ', 'MULTI_CORRECT', 'SYNONYM_ANTONYM', 'ERROR_SPOTTING'].includes(t);
const isFillBlank = (t) => ['FILL_BLANK', 'TEXT_ANSWER'].includes(t);
const isArrangement = (t) => ['SENTENCE_ARRANGEMENT', 'PARA_JUMBLE'].includes(t);
const isImage = (t) => ['MIRROR_IMAGE', 'WATER_IMAGE', 'IMAGE_MCQ', 'IMAGE_OPTIONS', 'PATTERN_MATRIX', 'ODD_ONE_OUT', 'FIGURE_SERIES'].includes(t);
const isCoding = (t) => ['CODE_WRITE', 'CODE_DEBUG'].includes(t);
const isSnippet = (t) => ['CODE_OUTPUT', 'CODE_FILL', 'SQL_OUTPUT', 'FLOWCHART_MCQ'].includes(t);
const isGroup = (t) => ['READING_COMPREHENSION', 'CLOZE_TEST', 'TABLE_DI', 'BAR_CHART_DI', 'PIE_CHART_DI', 'LINE_GRAPH_DI', 'CASELET_DI'].includes(t);
const isWriting = (t) => ['EMAIL_WRITE', 'ESSAY_WRITE', 'SPEECH_ROUND', 'LISTENING_COMP'].includes(t);

// ─── Sub-components ───────────────────────────────────────────────────────────

function FormRow({ label, required, children, hint }) {
  return (
    <div className={styles.formRow}>
      <label className={styles.label}>
        {label}{required && <span className={styles.req}>*</span>}
        {hint && <span className={styles.hint}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function BaseFields({ form, onChange }) {
  const examTypesForCategory = form.examCategory
    ? EXAM_TYPES.filter(e => e.category === form.examCategory)
    : EXAM_TYPES;

  return (
    <>
      <FormRow label="Question Text" required>
        <textarea
          className={styles.textarea}
          value={form.questionText || ''}
          onChange={e => onChange('questionText', e.target.value)}
          rows={3}
          placeholder="Enter the question text…"
        />
      </FormRow>

      <div className={styles.grid3}>
        <FormRow label="Exam Category" required>
          <select className={styles.select} value={form.examCategory || ''}
            onChange={e => { onChange('examCategory', e.target.value); onChange('examType', ''); }}>
            <option value="">Select category</option>
            {EXAM_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </FormRow>

        <FormRow label="Exam Type" required>
          <select className={styles.select} value={form.examType || ''}
            onChange={e => onChange('examType', e.target.value)}>
            <option value="">Select exam</option>
            {examTypesForCategory.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
          </select>
        </FormRow>

        <FormRow label="Difficulty" required>
          <select className={styles.select} value={form.difficultyLevel || ''}
            onChange={e => onChange('difficultyLevel', e.target.value)}>
            <option value="">Select level</option>
            {DIFFICULTY_LEVELS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </FormRow>
      </div>

      <div className={styles.grid3}>
        <FormRow label="Subject" required hint="e.g. English, Data Interpretation">
          <input className={styles.input} value={form.subject || ''}
            onChange={e => onChange('subject', e.target.value)}
            placeholder="English" />
        </FormRow>

        <FormRow label="Topic" required hint="e.g. Reading Comprehension, Table DI">
          <input className={styles.input} value={form.topic || ''}
            onChange={e => onChange('topic', e.target.value)}
            placeholder="Reading Comprehension" />
        </FormRow>

        <FormRow label="Language" required>
          <select className={styles.select} value={form.language || 'ENGLISH'}
            onChange={e => onChange('language', e.target.value)}>
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </FormRow>
      </div>

      <div className={styles.grid3}>
        <FormRow label="Marks">
          <input type="number" className={styles.input} value={form.marks || 1}
            onChange={e => onChange('marks', Number(e.target.value))} min={0} step={0.5} />
        </FormRow>
        <FormRow label="Negative Marks">
          <input type="number" className={styles.input} value={form.negativeMarks || 0}
            onChange={e => onChange('negativeMarks', Number(e.target.value))} min={0} step={0.25} />
        </FormRow>
        <FormRow label="Time Limit (sec)" hint="0 = no limit">
          <input type="number" className={styles.input} value={form.timeLimitSeconds || 0}
            onChange={e => onChange('timeLimitSeconds', Number(e.target.value))} min={0} />
        </FormRow>
      </div>

    </>
  );
}

function McqFields({ form, onChange }) {
  const options = form.options || [
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
  ];

  const updateOption = (i, key, val) => {
    const updated = options.map((o, idx) =>
      idx === i ? { ...o, [key]: val } : o
    );
    onChange('options', updated);
  };

  const addOption = () => onChange('options', [...options, { optionText: '', isCorrect: false }]);
  const removeOption = (i) => onChange('options', options.filter((_, idx) => idx !== i));

  const isMulti = form.questionType === 'MULTI_CORRECT';

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>
        Answer Options
        <span className={styles.sectionHint}>
          {isMulti ? 'Multiple correct answers allowed' : 'Select one correct answer'}
        </span>
      </div>
      <div className={styles.optionList}>
        {options.map((opt, i) => (
          <div key={i} className={`${styles.optionRow} ${opt.isCorrect ? styles.optionCorrect : ''}`}>
            <span className={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
            <input
              className={styles.optionInput}
              value={opt.optionText}
              onChange={e => updateOption(i, 'optionText', e.target.value)}
              placeholder={`Option ${String.fromCharCode(65 + i)}`}
            />
            <label className={styles.correctLabel}>
              <input
                type={isMulti ? 'checkbox' : 'radio'}
                name="correct"
                checked={opt.isCorrect}
                onChange={e => {
                  if (!isMulti) {
                    onChange('options', options.map((o, idx) => ({ ...o, isCorrect: idx === i })));
                  } else {
                    updateOption(i, 'isCorrect', e.target.checked);
                  }
                }}
              />
              Correct
            </label>
            {options.length > 2 && (
              <button className={styles.removeBtn} onClick={() => removeOption(i)}>✕</button>
            )}
          </div>
        ))}
      </div>
      <button className={styles.addOptionBtn} onClick={addOption}>+ Add Option</button>
    </div>
  );
}

function TrueFalseFields({ form, onChange }) {
  const options = [
    { optionText: 'True', isCorrect: form.correctAnswer === 'True' },
    { optionText: 'False', isCorrect: form.correctAnswer === 'False' },
  ];

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Correct Answer</div>
      {options.map((opt, i) => (
        <div key={i} className={`${styles.optionRow} ${opt.isCorrect ? styles.optionCorrect : ''}`}>
          <span className={styles.optionLetter}>{opt.optionText}</span>
          <label className={styles.correctLabel}>
            <input
              type="radio"
              name="trueFalseCorrect"
              checked={opt.isCorrect}
              onChange={() => {
                onChange('correctAnswer', opt.optionText);
                onChange('options', options.map(o => ({
                  optionText: o.optionText,
                  isCorrect: o.optionText === opt.optionText,
                })));
              }}
            />
            This is correct
          </label>
        </div>
      ))}
    </div>
  );
}

function FillBlankFields({ form, onChange }) {
  const answers = form.correctAnswers || [''];
  const update = (i, val) => {
    const a = [...answers];
    a[i] = val;
    onChange('correctAnswers', a);
  };

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Correct Answers
        <span className={styles.sectionHint}>Add all accepted answers (case sensitivity depends on backend)</span>
      </div>
      {answers.map((a, i) => (
        <div key={i} className={styles.answerRow}>
          <input className={styles.input} value={a}
            onChange={e => update(i, e.target.value)}
            placeholder={`Answer ${i + 1}`} />
          {answers.length > 1 && (
            <button className={styles.removeBtn}
              onClick={() => onChange('correctAnswers', answers.filter((_, idx) => idx !== i))}>
              ✕
            </button>
          )}
        </div>
      ))}
      <button className={styles.addOptionBtn}
        onClick={() => onChange('correctAnswers', [...answers, ''])}>
        + Add Answer
      </button>
      <FormRow label="Case Sensitive?" hint="If true, 'Hello' ≠ 'hello'">
        <label className={styles.checkLabel}>
          <input type="checkbox" checked={form.isCaseSensitive || false}
            onChange={e => onChange('isCaseSensitive', e.target.checked)} />
          Yes, case sensitive
        </label>
      </FormRow>
    </div>
  );
}

function ArrangementFields({ form, onChange }) {
  const items = form.items || ['', '', '', ''];
  const update = (i, val) => {
    const a = [...items]; a[i] = val;
    onChange('items', a);
  };

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Items to Arrange
        <span className={styles.sectionHint}>Enter in correct order — students will see them shuffled</span>
      </div>
      {items.map((item, i) => (
        <div key={i} className={styles.answerRow}>
          <span className={styles.optionLetter}>{i + 1}</span>
          <input className={styles.optionInput} value={item}
            onChange={e => update(i, e.target.value)}
            placeholder={`Item ${i + 1} (correct position)`} />
          {items.length > 2 && (
            <button className={styles.removeBtn}
              onClick={() => onChange('items', items.filter((_, idx) => idx !== i))}>
              ✕
            </button>
          )}
        </div>
      ))}
      <button className={styles.addOptionBtn}
        onClick={() => onChange('items', [...items, ''])}>
        + Add Item
      </button>

      <FormRow label="Correct Order" required hint="e.g. BADC — the correct sequence of item numbers">
        <input className={styles.input} value={form.correctOrder || ''}
          onChange={e => onChange('correctOrder', e.target.value.toUpperCase())}
          placeholder="BADC" maxLength={10} />
      </FormRow>

    </div>
  );
}

function ImageOptionFields({ imageOptions = [], onChange, allowText = false }) {
  const options = imageOptions.length ? imageOptions : [{}, {}, {}, {}];

  const updateOption = (index, key, value) => {
    onChange(options.map((option, idx) =>
      idx === index ? { ...option, [key]: value } : option
    ));
  };

  const setCorrect = (index) => {
    onChange(options.map((option, idx) => ({ ...option, isCorrect: idx === index })));
  };

  const addOption = () => onChange([...options, {}]);
  const removeOption = (index) => onChange(options.filter((_, idx) => idx !== index));

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Image Options <span className={styles.sectionHint}>Provide at least 2 options and mark the correct one</span></div>
      {options.map((option, i) => (
        <div key={i} className={styles.optionRow}>
          <span className={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
          <input className={styles.optionInput}
            value={option?.imageUrl || option?.optionImageUrl || ''}
            onChange={e => updateOption(i, 'imageUrl', e.target.value)}
            placeholder="Option image URL" />
          {allowText && (
            <input className={styles.optionInput}
              value={option?.optionText || ''}
              onChange={e => updateOption(i, 'optionText', e.target.value)}
              placeholder="Optional label" />
          )}
          <label className={styles.correctLabel}>
            <input
              type="radio"
              name="imageCorrect"
              checked={option?.isCorrect || false}
              onChange={() => setCorrect(i)}
            />
            Correct
          </label>
          {options.length > 2 && (
            <button className={styles.removeBtn} onClick={() => removeOption(i)}>✕</button>
          )}
        </div>
      ))}
      <button className={styles.addOptionBtn} onClick={addOption}>+ Add Image Option</button>
    </div>
  );
}

function ImageFields({ form, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      onChange('imageUrl', res.data?.data?.imageUrl);
    } catch { alert('Upload failed'); }
    finally { setUploading(false); }
  };

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Image Question Details</div>
      <FormRow label="Image URL" hint="Upload below or paste Cloudinary URL">
        <input className={styles.input} value={form.imageUrl || ''}
          onChange={e => onChange('imageUrl', e.target.value)}
          placeholder="https://res.cloudinary.com/..." />
      </FormRow>
      <div className={styles.uploadRow}>
        <label className={styles.uploadBtn}>
          {uploading ? 'Uploading…' : '📤 Upload Image'}
          <input type="file" accept="image/*" onChange={handleUpload} hidden />
        </label>
        {form.imageUrl && (
          <img src={form.imageUrl} alt="preview" className={styles.imgPreview} />
        )}
      </div>

      {(form.questionType === 'MIRROR_IMAGE' || form.questionType === 'WATER_IMAGE') && (
        <FormRow label="Answer Image URL" hint="The reflected/transformed result image">
          <input className={styles.input} value={form.answerImageUrl || ''}
            onChange={e => onChange('answerImageUrl', e.target.value)}
            placeholder="https://res.cloudinary.com/..." />
        </FormRow>
      )}

      {['IMAGE_OPTIONS', 'MIRROR_IMAGE', 'WATER_IMAGE', 'PATTERN_MATRIX'].includes(form.questionType) && (
        <ImageOptionFields
          imageOptions={form.imageOptions || []}
          onChange={(value) => onChange('imageOptions', value)}
          allowText={form.questionType === 'IMAGE_OPTIONS'}
        />
      )}

      {form.questionType === 'PATTERN_MATRIX' && (
        <div className={styles.sectionBox}>
          <div className={styles.sectionTitle}>3×3 Matrix <span className={styles.sectionHint}>Position 9 = the "?" — enter the correct answer image here</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem' }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i}>
                <label className={styles.label} style={{ fontSize: '11px' }}>
                  {i === 8 ? '? (answer)' : `Cell ${i + 1}`}
                </label>
                <input className={styles.input}
                  value={(form.matrixImages || [])[i] || ''}
                  onChange={e => {
                    const imgs = [...(form.matrixImages || Array(9).fill(''))];
                    imgs[i] = e.target.value;
                    onChange('matrixImages', imgs);
                  }}
                  placeholder="Image URL" style={{ fontSize: '11px' }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {(form.questionType === 'ODD_ONE_OUT' || form.questionType === 'FIGURE_SERIES') && (
        <div className={styles.sectionBox}>
          <div className={styles.sectionTitle}>Figure Images <span className={styles.sectionHint}>Enter in order; mark the odd one / last in series</span></div>
          {(form.figureImages || ['', '', '', '']).map((url, i) => (
            <div key={i} className={styles.optionRow}>
              <span className={styles.optionLetter}>{i + 1}</span>
              <input className={styles.optionInput} value={url}
                onChange={e => {
                  const imgs = [...(form.figureImages || ['', '', '', ''])];
                  imgs[i] = e.target.value; onChange('figureImages', imgs);
                }} placeholder="Image URL" />
              <label className={styles.correctLabel}>
                <input type="radio" name="figCorrect" checked={form.correctFigureIndex === i}
                  onChange={() => onChange('correctFigureIndex', i)} />
                {form.questionType === 'ODD_ONE_OUT' ? 'Odd one' : 'Answer'}
              </label>
            </div>
          ))}
          <button className={styles.addOptionBtn}
            onClick={() => onChange('figureImages', [...(form.figureImages || ['', '', '', '']), ''])}>
            + Add Figure
          </button>
        </div>
      )}

      {(isMcqLike(form.questionType) || form.questionType === 'IMAGE_MCQ') && (
        <McqFields form={form} onChange={onChange} />
      )}
    </div>
  );
}

function CodingFields({ form, onChange }) {
  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Coding Question Details</div>
      <FormRow label="Problem Statement" required>
        <textarea className={styles.textarea}
          value={form.problemStatement || form.questionText || ''}
          onChange={e => {
            onChange('problemStatement', e.target.value);
            onChange('questionText', e.target.value);
          }}
          rows={4} placeholder="Describe the coding problem clearly..." />
      </FormRow>
      <FormRow label="Input Format">
        <textarea className={styles.textarea}
          value={form.inputFormat || ''}
          onChange={e => onChange('inputFormat', e.target.value)}
          rows={2} placeholder="Input format..." />
      </FormRow>
      <FormRow label="Output Format">
        <textarea className={styles.textarea}
          value={form.outputFormat || ''}
          onChange={e => onChange('outputFormat', e.target.value)}
          rows={2} placeholder="Output format..." />
      </FormRow>
      <FormRow label="Constraints">
        <textarea className={styles.textarea}
          value={form.constraints || ''}
          onChange={e => onChange('constraints', e.target.value)}
          rows={3} placeholder="Constraints, ranges, edge cases..." />
      </FormRow>
      <FormRow label="Supported Languages">
        <div className={styles.checkGrid}>
          {PROGRAMMING_LANGUAGES.map(lang => (
            <label key={lang.value} className={styles.checkLabel}>
              <input
                type="checkbox"
                checked={(form.supportedLanguages || []).includes(lang.value)}
                onChange={e => {
                  const langs = form.supportedLanguages || [];
                  onChange('supportedLanguages', e.target.checked
                    ? [...langs, lang.value]
                    : langs.filter(l => l !== lang.value)
                  );
                }}
              />
              {lang.label}
            </label>
          ))}
        </div>
      </FormRow>
      <div className={styles.grid3}>
        <FormRow label="Expected Time Complexity" hint="e.g. O(n log n)">
          <input className={styles.input} value={form.timeComplexity || ''}
            onChange={e => onChange('timeComplexity', e.target.value)}
            placeholder="O(n log n)" />
        </FormRow>
        <FormRow label="Expected Space Complexity" hint="e.g. O(n)">
          <input className={styles.input} value={form.spaceComplexity || ''}
            onChange={e => onChange('spaceComplexity', e.target.value)}
            placeholder="O(n)" />
        </FormRow>
      </div>

      {form.questionType === 'CODE_DEBUG' && (
        <FormRow label="Buggy Code" required hint="The broken code shown to the student">
          <textarea className={`${styles.textarea} ${styles.codeArea}`}
            value={form.buggyCode || ''}
            onChange={e => onChange('buggyCode', e.target.value)}
            rows={6} placeholder="// code with the bug..." />
        </FormRow>
      )}
      <FormRow label="Starter Code (optional)">
        <textarea className={`${styles.textarea} ${styles.codeArea}`}
          value={form.starterCode || ''}
          onChange={e => onChange('starterCode', e.target.value)}
          rows={6} placeholder="// starter code shown in editor" />
      </FormRow>
      <FormRow label="Solution Code">
        <textarea className={`${styles.textarea} ${styles.codeArea}`}
          value={form.solutionCode || ''}
          onChange={e => onChange('solutionCode', e.target.value)}
          rows={6} placeholder="// model solution" />
      </FormRow>
      <div className={styles.infoBox}>
        💡 After saving, go to <strong>Question Detail → Test Cases</strong> to add test cases via{' '}
        <code>POST /api/admin/questions/{'{id}'}/testcases</code>
      </div>
    </div>
  );
}

function SnippetFields({ form, onChange }) {
  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Code Snippet</div>
      <FormRow label="Code to Display" required>
        <textarea className={`${styles.textarea} ${styles.codeArea}`}
          value={form.codeSnippet || ''}
          onChange={e => onChange('codeSnippet', e.target.value)}
          rows={8} placeholder="// paste the code snippet here" />
      </FormRow>
      <FormRow label="Programming Language">
        <select className={styles.select} value={form.programmingLanguage || ''}
          onChange={e => onChange('programmingLanguage', e.target.value)}>
          <option value="">Select language</option>
          {PROGRAMMING_LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
      </FormRow>
      {(form.questionType === 'CODE_OUTPUT' || form.questionType === 'SQL_OUTPUT') && (
        <FormRow label="Expected Output Notes" hint="Optional admin note; scoring is still driven by options">
          <textarea className={`${styles.textarea} ${styles.codeArea}`}
            value={form.expectedOutput || ''}
            onChange={e => onChange('expectedOutput', e.target.value)}
            rows={4} placeholder="Output the program prints..." />
        </FormRow>
      )}

      {form.questionType === 'SQL_OUTPUT' && (
        <>
          <FormRow label="SQL Table Data JSON" hint="Dataset shown with the SQL question">
            <textarea className={`${styles.textarea} ${styles.codeArea}`}
              value={form.sqlTableDataJson || ''}
              onChange={e => onChange('sqlTableDataJson', e.target.value)}
              rows={5} placeholder='{"headers":["id","name"],"rows":[[1,"A"]]}' />
          </FormRow>
          <FormRow label="SQL Query">
            <textarea className={`${styles.textarea} ${styles.codeArea}`}
              value={form.sqlQuery || ''}
              onChange={e => onChange('sqlQuery', e.target.value)}
              rows={4} placeholder="SELECT * FROM users;" />
          </FormRow>
        </>
      )}

      {form.questionType === 'FLOWCHART_MCQ' && (
        <FormRow label="Flowchart Image" hint="Upload the flowchart image">
          <input className={styles.input} value={form.flowchartImageUrl || ''}
            onChange={e => onChange('flowchartImageUrl', e.target.value)}
            placeholder="https://res.cloudinary.com/..." />
          {/* reuse same upload pattern as ImageFields */}
        </FormRow>
      )}

      {form.questionType === 'CODE_FILL' ? (
        <>
          <FormRow label="Blank Line Number" required hint="Line number where the code is missing">
            <input type="number" className={styles.input}
              value={form.blankLineNumber || 1}
              onChange={e => onChange('blankLineNumber', Number(e.target.value))}
              min={1} />
          </FormRow>
          <FillBlankFields form={form} onChange={onChange} />
        </>
      ) : (
        <McqFields form={form} onChange={onChange} />
      )}

    </div>
  );
}

function WritingFields({ form, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAudio(file);
      onChange('audioUrl', res.data?.data?.audioUrl);
    } catch { alert('Audio upload failed'); }
    finally { setUploading(false); }
  };

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>Writing / Speech Details</div>
      <FormRow label="Prompt / Instructions" hint="What should the student write or say?">
        <textarea className={styles.textarea}
          value={form.prompt || ''}
onChange={e => onChange('prompt', e.target.value)}
          rows={3} placeholder="Write a formal email to your manager requesting leave…" />
      </FormRow>
      <div className={styles.grid3}>
        <FormRow label="Min Words">
          <input type="number" className={styles.input} value={form.minWords || 0}
            onChange={e => onChange('minWords', Number(e.target.value))} min={0} />
        </FormRow>
        <FormRow label="Max Words">
          <input type="number" className={styles.input} value={form.maxWords || 300}
            onChange={e => onChange('maxWords', Number(e.target.value))} min={0} />
        </FormRow>
        {form.questionType === 'SPEECH_ROUND' && (
          <FormRow label="Speaking Time (sec)">
            <input type="number" className={styles.input} value={form.speechDurationSeconds || 120}
onChange={e => onChange('speechDurationSeconds', Number(e.target.value))} />
          </FormRow>
        )}
      </div>
      {form.questionType === 'LISTENING_COMP' && (
        <FormRow label="Audio File" hint="Upload audio for listening comprehension">
          <div className={styles.uploadRow}>
            <label className={styles.uploadBtn}>
              {uploading ? 'Uploading…' : '🎵 Upload Audio'}
              <input type="file" accept="audio/*" onChange={handleAudioUpload} hidden />
            </label>
            {form.audioUrl && <span className={styles.audioUrl}>✅ {form.audioUrl}</span>}
          </div>
        </FormRow>
      )}
      <FormRow label="Evaluation Rubric" hint="Criteria for AI/manual evaluation (Phase 3)">
        <textarea className={styles.textarea}
          value={form.evaluationRubric || ''}
          onChange={e => onChange('evaluationRubric', e.target.value)}
          rows={2} placeholder="Grade on: tone, grammar, format, word count…" />
      </FormRow>
      // Add after evaluationRubric FormRow
<FormRow label="Max Score">
  <input type="number" className={styles.input} value={form.maxScore || 0}
    onChange={e => onChange('maxScore', Number(e.target.value))} min={0} />
</FormRow>

<FormRow label="Grading Type">
  <select className={styles.select} value={form.gradingType || 'MANUAL'}
    onChange={e => onChange('gradingType', e.target.value)}>
    <option value="MANUAL">Manual</option>
    <option value="AI_GRADED">AI Graded</option>
    <option value="AUTO">Auto</option>
  </select>
</FormRow>

{form.questionType === 'SPEECH_ROUND' && (
  <FormRow label="Max File Size (MB)">
    <input type="number" className={styles.input} value={form.maxFileSizeMb || 10}
      onChange={e => onChange('maxFileSizeMb', Number(e.target.value))} min={1} />
  </FormRow>
)}

{form.questionType === 'LISTENING_COMP' && (
  <FormRow label="Transcript URL" hint="Cloudinary URL of transcript file">
    <input className={styles.input} value={form.transcriptUrl || ''}
      onChange={e => onChange('transcriptUrl', e.target.value)}
      placeholder="https://res.cloudinary.com/..." />
  </FormRow>
)}

      {form.questionType === 'SPEECH_ROUND' && (
        <FormRow label="Speech Topic Title" hint="Short label shown to student before speaking">
          <input className={styles.input} value={form.topicTitle || ''}
            onChange={e => onChange('topicTitle', e.target.value)}
            placeholder="My Favourite Season" />
        </FormRow>
      )}

      {(form.questionType === 'EMAIL_WRITE' || form.questionType === 'ESSAY_WRITE') && (
        <FormRow label="Sample Answer" hint="Model answer shown after submission; used for AI evaluation">
          <textarea className={styles.textarea}
            value={form.sampleAnswer || ''}
            onChange={e => onChange('sampleAnswer', e.target.value)}
            rows={5} placeholder="Dear Manager, I am writing to request…" />
        </FormRow>
      )}

      {form.questionType === 'LISTENING_COMP' && form.audioUrl && (
        <FormRow label="Audio Transcript (optional)" hint="For fallback accessibility and admin review">
          <textarea className={styles.textarea}
            value={form.audioTranscript || ''}
            onChange={e => onChange('audioTranscript', e.target.value)}
            rows={4} placeholder="Transcript of the audio..." />
        </FormRow>
      )}

      <FormRow label="Writing Type">
        <input className={styles.input}
          value={
            form.questionType === 'EMAIL_WRITE' ? 'FORMAL_MAIL' :
              form.questionType === 'ESSAY_WRITE' ? 'ESSAY' :
                form.questionType === 'SPEECH_ROUND' ? 'SPEECH' :
                  form.questionType === 'LISTENING_COMP' ? 'LISTENING' : ''
          }
          readOnly />
      </FormRow>

    </div>

  );
}

function ExplanationFields({ form, onChange }) {
  const explanation = form.questionExplanation || {
    whatIsAsked: '', whatIsGiven: '', whatApproach: '', howToSolve: '', methods: []
  };

  const updateField = (key, val) =>
    onChange('questionExplanation', { ...explanation, [key]: val });

  const methods = explanation.methods || [];

  const updateMethod = (i, key, val) => {
    const updated = methods.map((m, idx) => idx === i ? { ...m, [key]: val } : m);
    updateField('methods', updated);
  };

  const addMethod = () =>
    updateField('methods', [...methods, { title: '', description: '', displayOrder: methods.length + 1, isActive: true }]);

  const removeMethod = (i) =>
    updateField('methods', methods.filter((_, idx) => idx !== i));

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionTitle}>
        Explanation <span className={styles.req}>*</span>
      </div>

      {/* Layer 1 — Fixed breakdown */}
      <FormRow label="What is Asked" required>
        <textarea className={styles.textarea} rows={2}
          value={explanation.whatIsAsked || ''}
          onChange={e => updateField('whatIsAsked', e.target.value)}
          placeholder="What the question is asking for…" />
      </FormRow>

      <FormRow label="What is Given">
        <textarea className={styles.textarea} rows={2}
          value={explanation.whatIsGiven || ''}
          onChange={e => updateField('whatIsGiven', e.target.value)}
          placeholder="Data, values, conditions provided…" />
      </FormRow>

      <FormRow label="What Approach to Use">
        <textarea className={styles.textarea} rows={2}
          value={explanation.whatApproach || ''}
          onChange={e => updateField('whatApproach', e.target.value)}
          placeholder="Which method or concept to apply…" />
      </FormRow>

      <FormRow label="How to Solve" required>
        <textarea className={styles.textarea} rows={4}
          value={explanation.howToSolve || ''}
          onChange={e => updateField('howToSolve', e.target.value)}
          placeholder="Full step-by-step execution… (Markdown + LaTeX supported)" />
      </FormRow>

      {/* Layer 2 — Dynamic methods */}
      <div className={styles.sectionTitle} style={{ marginTop: '1rem' }}>
        Solution Methods
        <span className={styles.sectionHint}>Add alternate approaches (e.g. Vedic Math, Elimination)</span>
      </div>

      {methods.map((method, i) => (
        <div key={i} className={styles.sectionBox} style={{ marginBottom: '0.75rem' }}>
          <div className={styles.optionRow}>
            <span className={styles.optionLetter}>{i + 1}</span>
            <input className={styles.optionInput}
              value={method.title}
              onChange={e => updateMethod(i, 'title', e.target.value)}
              placeholder="Method title (e.g. Shortcut Method)" />
            <label className={styles.checkLabel}>
              <input type="checkbox"
                checked={method.isActive}
                onChange={e => updateMethod(i, 'isActive', e.target.checked)} />
              Active
            </label>
            <button className={styles.removeBtn} onClick={() => removeMethod(i)}>✕</button>
          </div>
          <textarea className={styles.textarea} rows={3}
            style={{ marginTop: '0.5rem' }}
            value={method.description}
            onChange={e => updateMethod(i, 'description', e.target.value)}
            placeholder="Full solution using this method… (Markdown + LaTeX supported)" />
        </div>
      ))}

      <button className={styles.addOptionBtn} onClick={addMethod}>+ Add Method</button>
    </div>
  );
}


// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AddQuestionPage() {
  const router = useRouter();
const [form, setForm] = useState({ questionType: 'MCQ', language: 'ENGLISH', marks: 1, negativeMarks: 0 });
const [saving, setSaving] = useState(false);
const [error, setError] = useState(null);
const [success, setSuccess] = useState(null);
const [createdGroupId, setCreatedGroupId] = useState(null); // ← add here

  const onChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    const validationError = validateQuestionForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError(null);

    try {
      const endpoint = getEndpointForType(form.questionType);

      let payload;
      if (endpoint === 'groups') {
        payload = {
          groupType: form.questionType,
          title: form.groupTitle,
          examType: form.examType,
          subject: form.subject,
          topic: form.topic,
          language: form.language || 'ENGLISH',
          isActive: form.isActive !== false,
          instructions: form.instructions || null,
          instructionsHindi: form.instructionsHindi || null,
          passageText: form.passageText || null,
          passageTextHindi: form.passageTextHindi || null,
          tableDataJson: form.tableDataJson || null,
          chartDataJson: form.chartDataJson || null,
          chartImageUrl: form.chartImageUrl || null,
          blankCount: form.blankCount || null,
        };
      } else {
        payload = buildQuestionPayload(form);
      }
      let res;
      if (endpoint === 'mcq') res = await createMcqQuestion(payload);
      else if (endpoint === 'fill-blank') res = await createFillBlankQuestion(payload);
      else if (endpoint === 'arrangement') res = await createArrangementQuestion(payload);
      else if (endpoint === 'image') res = await createImageQuestion(payload);
      else if (endpoint === 'coding') res = await createCodingQuestion(payload);
      else if (endpoint === 'code-snippet') res = await createCodeSnippetQuestion(payload);
      else if (endpoint === 'writing') res = await createWritingQuestion(payload);
      else if (endpoint === 'groups') res = await createQuestionGroup(payload);
      else res = await createMcqQuestion(payload);

const id = res.data?.data?.id || res.data?.data?.group?.id;
const successLabel = endpoint === 'groups' ? 'Question group' : 'Question';
setSuccess(`✅ ${successLabel} #${id} created successfully!`);
if (endpoint === 'groups') {
  setCreatedGroupId(id);  // store group id, no redirect
} else {
  setTimeout(() => router.push('/admin/questions'), 1500);
}
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create question. Check your backend.');
    } finally {
      setSaving(false);
    }
  };

  const qType = form.questionType;

  return (
    <AdminLayout title="Add Question">
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Add New Question</h2>
          <p className={styles.pageSub}>All 30 question types supported</p>
        </div>
        <button className={styles.backBtn} onClick={() => router.back()}>← Back</button>
      </div>

      <div className={styles.formWrap}>
        {/* Question Type Selector */}
        <div className={styles.typeSelector}>
          <div className={styles.typeSelectorTitle}>Question Type</div>
          {groupedTypes.map(({ group, types }) => (
            <div key={group} className={styles.typeGroup}>
              <div className={styles.typeGroupLabel}>{group}</div>
              <div className={styles.typeChips}>
                {types.map(t => (
                  <button
                    key={t.value}
                    className={`${styles.typeChip} ${form.questionType === t.value ? styles.typeChipActive : ''}`}
                    onClick={() => onChange('questionType', t.value)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Base Fields */}
        <div className={styles.formSection}>
          <BaseFields form={form} onChange={onChange} />

          <div className={styles.grid3}>
            <FormRow label="Tags" hint="Comma-separated: e.g. blood-relations, easy, 2024">
              <input className={styles.input} value={form.tags || ''}
                onChange={e => onChange('tags', e.target.value)}
                placeholder="tag1, tag2" />
            </FormRow>
            <FormRow label="Publish?">
              <label className={styles.checkLabel}>
                <input type="checkbox" checked={form.isActive !== false}
                  onChange={e => onChange('isActive', e.target.checked)} />
                Active / Visible to students
              </label>
            </FormRow>
          </div>
        </div>

        {/* Type-specific fields */}
        {isMcqLike(qType) && <div className={styles.formSection}><McqFields form={form} onChange={onChange} /></div>}
        {/* {isMcqLike(qType) && <div className={styles.formSection}><McqFields form={form} onChange={onChange} /></div>} */}
        {qType === 'TRUE_FALSE' && (
          <div className={styles.formSection}>
            <TrueFalseFields form={form} onChange={onChange} />
          </div>
        )}

        {isFillBlank(qType) && <div className={styles.formSection}><FillBlankFields form={form} onChange={onChange} /></div>}
        {isArrangement(qType) && <div className={styles.formSection}><ArrangementFields form={form} onChange={onChange} /></div>}
        {isImage(qType) && <div className={styles.formSection}><ImageFields form={form} onChange={onChange} /></div>}
        {isCoding(qType) && <div className={styles.formSection}><CodingFields form={form} onChange={onChange} /></div>}
        {isSnippet(qType) && <div className={styles.formSection}><SnippetFields form={form} onChange={onChange} /></div>}
        {isWriting(qType) && <div className={styles.formSection}><WritingFields form={form} onChange={onChange} /></div>}
        {isGroup(qType) && (
          <div className={styles.formSection}>
            <div className={styles.sectionBox}>
              <div className={styles.sectionTitle}>Group / Passage</div>

              <FormRow label="Group Title" required hint="e.g. 'Passage on Climate Change' or 'Bar Chart: Sales 2023'">
                <input className={styles.input} value={form.groupTitle || ''}
                  onChange={e => onChange('groupTitle', e.target.value)} />
              </FormRow>

              <FormRow label="Instructions" hint="Shown above the group e.g. 'Read the passage and answer Q1–5'">
                <textarea className={styles.textarea} rows={2}
                  value={form.instructions || ''}
                  onChange={e => onChange('instructions', e.target.value)}
                  placeholder="Read the following passage and answer the questions below." />
              </FormRow>

              <FormRow label="Instructions (Hindi)" hint="Optional bilingual instructions">
                <textarea className={styles.textarea} rows={2}
                  value={form.instructionsHindi || ''}
                  onChange={e => onChange('instructionsHindi', e.target.value)}
                  placeholder="निम्नलिखित गद्यांश पढ़ें और प्रश्नों के उत्तर दें।" />
              </FormRow>

              {/* Chart image URL — for chart DI types */}
              {['BAR_CHART_DI', 'PIE_CHART_DI', 'LINE_GRAPH_DI'].includes(qType) && (
                <>
                  <FormRow label="Chart Image URL" hint="Optional — upload a static chart image instead of Chart.js JSON">
                    <input className={styles.input} value={form.chartImageUrl || ''}
                      onChange={e => onChange('chartImageUrl', e.target.value)}
                      placeholder="https://res.cloudinary.com/..." />
                  </FormRow>

                  <FormRow label="Chart Data JSON" required hint="Chart.js compatible JSON — labels, datasets, title">
                    <textarea className={`${styles.textarea} ${styles.codeArea}`} rows={8}
                      value={form.chartDataJson || ''}
                      onChange={e => onChange('chartDataJson', e.target.value)}
                      placeholder={qType === 'PIE_CHART_DI'
                        ? `{\n  "labels": ["Coal","Oil","Gas"],\n  "data": [35, 28, 20],\n  "title": "Energy Production 2023"\n}`
                        : `{\n  "labels": ["2020","2021","2022"],\n  "datasets": [{"label": "Sales","data": [400,500,600]}],\n  "xAxisLabel": "Year",\n  "yAxisLabel": "Amount (Crores)",\n  "title": "Sales 2020–2022"\n}`
                      } />
                  </FormRow>
                </>
              )}

              {/* Table JSON — TABLE_DI only */}
              {qType === 'TABLE_DI' && (
                <FormRow label="Table Data JSON" required hint='{"headers":["Year","Sales"],"rows":[["2020","400"]],"unit":"in Crores","caption":"..."}'>
                  <textarea className={`${styles.textarea} ${styles.codeArea}`} rows={8}
                    value={form.tableDataJson || ''}
                    onChange={e => onChange('tableDataJson', e.target.value)}
                    placeholder={'{\n  "headers": ["Year","Production","Export"],\n  "rows": [["2020","1200","400"],["2021","1350","450"]],\n  "unit": "in thousand tonnes",\n  "caption": "Wheat production data"\n}'} />
                </FormRow>
              )}

              {/* Passage text — RC, Cloze, Caselet */}
              {['READING_COMPREHENSION', 'CLOZE_TEST', 'CASELET_DI'].includes(qType) && (
                <>
                  <FormRow label="Passage Text" required hint={qType === 'CLOZE_TEST' ? 'Use ___ for each blank' : 'Full passage text'}>
                    <textarea className={styles.textarea} rows={8}
                      value={form.passageText || ''}
                      onChange={e => onChange('passageText', e.target.value)}
                      placeholder={
                        qType === 'CLOZE_TEST'
                          ? 'She went to the ___ and bought some ___.'
                          : 'Paste the RC passage or caselet paragraph here…'
                      } />
                  </FormRow>

                  <FormRow label="Passage Text (Hindi)" hint="Optional bilingual passage">
                    <textarea className={styles.textarea} rows={6}
                      value={form.passageTextHindi || ''}
                      onChange={e => onChange('passageTextHindi', e.target.value)}
                      placeholder="हिंदी अनुवाद यहाँ दर्ज करें…" />
                  </FormRow>
                </>
              )}

              {/* Blank count — CLOZE_TEST only */}
              {qType === 'CLOZE_TEST' && (
                <FormRow label="Blank Count" required hint="How many ___ blanks are in the passage">
                  <input type="number" className={styles.input}
                    value={form.blankCount || 1}
                    onChange={e => onChange('blankCount', Number(e.target.value))}
                    min={1} max={20} />
                </FormRow>
              )}

              <div className={styles.infoBox}>
                💡 After saving the group, use <strong>Add Questions to Group</strong> via{' '}
                <code>POST /api/admin/questions/groups/{'{groupId}'}/questions</code>
              </div>
            </div>
          </div>
        )}

        {/* Explanation — required for all question types */}
        {!isGroup(qType) && (
          <div className={styles.formSection}>
            <ExplanationFields form={form} onChange={onChange} />
          </div>
        )}

        {/* Submit */}
        {error && <div className={styles.errorBox}>⚠️ {error}</div>}
{success && createdGroupId && (
  <div className={styles.infoBox} style={{ marginTop: '0.5rem' }}>
    <span>Group created! </span>
    <button
      className={styles.submitBtn}
      onClick={() => router.push(`/admin/questions/groups/${createdGroupId}/add-question`)}
    >
      ➕ Add Questions to this Group
    </button>
    <button
      className={styles.cancelBtn}
      style={{ marginLeft: '0.5rem' }}
      onClick={() => router.push('/admin/questions')}
    >
      Back to Questions
    </button>
  </div>
)}
        <div className={styles.submitRow}>
          <button className={styles.cancelBtn} onClick={() => router.push('/admin/questions')}>Cancel</button>
          <button className={styles.submitBtn} onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving…' : '💾 Save Question'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
