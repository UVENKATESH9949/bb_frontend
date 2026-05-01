import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../../../../components/admin/AdminLayout';
import { addQuestionToGroup, getQuestionGroup } from '../../../../../services/adminService';
import { useEffect } from 'react';
import {
  EXAM_CATEGORIES, EXAM_TYPES, DIFFICULTY_LEVELS, LANGUAGES,
} from '../../../../../utils/adminConstants';
import styles from '../../../../../styles/admin/QuestionForm.module.css';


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

export default function AddQuestionToGroupPage() {
  const router = useRouter();
  const { groupId } = router.query;

  const [form, setForm] = useState({
    questionType: 'MCQ',
    language: 'ENGLISH',
    marks: 1,
    negativeMarks: 0,
    options: [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
    ],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [addedCount, setAddedCount] = useState(0);

  useEffect(() => {
    if (!groupId) return;
    getQuestionGroup(groupId)
      .then(res => {
        const g = res.data?.data;
        if (!g) return;
        setForm(prev => ({
          ...prev,
          examType: g.examType || '',
          subject: g.subject || '',
          topic: g.topic || '',
          language: g.language || 'ENGLISH',
          // derive examCategory from group's examType
          examCategory: EXAM_TYPES.find(e => e.value === g.examType)?.category || '',
        }));
      })
      .catch(() => { }); // silently fail if group not found
  }, [groupId]);

  const onChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const examTypesForCategory = form.examCategory
    ? EXAM_TYPES.filter(e => e.category === form.examCategory)
    : EXAM_TYPES;

  const updateOption = (i, key, val) => {
    const updated = form.options.map((o, idx) =>
      idx === i ? { ...o, [key]: val } : o
    );
    onChange('options', updated);
  };

  const addOption = () => onChange('options', [...form.options, { optionText: '', isCorrect: false }]);
  const removeOption = (i) => onChange('options', form.options.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    // Basic validation
    if (!form.questionText?.trim()) return setError('Question text is required.');
    if (!form.examCategory) return setError('Exam category is required.');
    if (!form.examType) return setError('Exam type is required.');
    if (!form.difficultyLevel) return setError('Difficulty level is required.');
    if (!form.subject?.trim()) return setError('Subject is required.');
    if (form.options.length < 2) return setError('At least 2 options are required.');
    if (!form.options.some(o => o.isCorrect)) return setError('Mark at least one correct answer.');

    setSaving(true);
    setError(null);

    try {
      const payload = {
        questionText: form.questionText,
        questionType: 'MCQ',
        examCategory: form.examCategory,
        examType: form.examType,
        subject: form.subject,
        topic: form.topic || null,
        difficultyLevel: form.difficultyLevel,
        language: form.language || 'ENGLISH',
        marks: form.marks || 1,
        negativeMarks: form.negativeMarks || 0,
        options: form.options.map((o, index) => ({
          optionText: o.optionText,
          isCorrect: o.isCorrect,
          optionOrder: index + 1,
        })),
        questionExplanation: form.questionExplanation || null,
        isAiGenerated: false,
      };

      await addQuestionToGroup(groupId, payload);

      setAddedCount(prev => prev + 1);
      setSuccess(`✅ Question #${addedCount + 1} added successfully!`);

      // Reset form but keep exam fields for convenience
      setForm(prev => ({
        questionType: 'MCQ',
        language: prev.language,
        examCategory: prev.examCategory,
        examType: prev.examType,
        difficultyLevel: prev.difficultyLevel,
        subject: prev.subject,
        topic: prev.topic,
        marks: prev.marks,
        negativeMarks: prev.negativeMarks,
        options: [
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
        ],
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add question.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Add Question to Group">
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Add Questions to Group #{groupId}</h2>
          <p className={styles.pageSub}>
            {addedCount > 0 ? `${addedCount} question(s) added so far` : 'Add MCQ questions to this group'}
          </p>
        </div>
        <button className={styles.backBtn} onClick={() => router.push('/admin/questions')}>
          ← Back to Questions
        </button>
      </div>

      <div className={styles.formWrap}>

        {/* Question Text */}
        <div className={styles.formSection}>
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
            <FormRow label="Exam Category">
              <input className={styles.input} value={form.examCategory || ''} readOnly
                style={{ opacity: 0.6, cursor: 'not-allowed' }} />
            </FormRow>

            <FormRow label="Exam Type">
              <input className={styles.input} value={form.examType || ''} readOnly
                style={{ opacity: 0.6, cursor: 'not-allowed' }} />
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
            <FormRow label="Subject">
              <input className={styles.input} value={form.subject || ''} readOnly
                style={{ opacity: 0.6, cursor: 'not-allowed' }} />
            </FormRow>
            <FormRow label="Topic">
              <input className={styles.input} value={form.topic || ''} readOnly
                style={{ opacity: 0.6, cursor: 'not-allowed' }} />
            </FormRow>
            <FormRow label="Language">
              <input className={styles.input} value={form.language || ''} readOnly
                style={{ opacity: 0.6, cursor: 'not-allowed' }} />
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
          </div>
        </div>

        {/* Options */}
        <div className={styles.formSection}>
          <div className={styles.sectionBox}>
            <div className={styles.sectionTitle}>
              Answer Options
              <span className={styles.sectionHint}>Select one correct answer</span>
            </div>
            <div className={styles.optionList}>
              {form.options.map((opt, i) => (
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
                      type="radio"
                      name="correct"
                      checked={opt.isCorrect}
                      onChange={() =>
                        onChange('options', form.options.map((o, idx) => ({ ...o, isCorrect: idx === i })))
                      }
                    />
                    Correct
                  </label>
                  {form.options.length > 2 && (
                    <button className={styles.removeBtn} onClick={() => removeOption(i)}>✕</button>
                  )}
                </div>
              ))}
            </div>
            <button className={styles.addOptionBtn} onClick={addOption}>+ Add Option</button>
          </div>
        </div>

        {/* Explanation */}
        <div className={styles.formSection}>
          <div className={styles.sectionBox}>
            <div className={styles.sectionTitle}>Explanation</div>
            <FormRow label="How to Solve" required>
              <textarea className={styles.textarea} rows={4}
                value={form.questionExplanation?.howToSolve || ''}
                onChange={e => onChange('questionExplanation', {
                  ...form.questionExplanation,
                  howToSolve: e.target.value,
                })}
                placeholder="Step-by-step solution…" />
            </FormRow>
          </div>
        </div>

        {/* Feedback */}
        {error && <div className={styles.errorBox}>⚠️ {error}</div>}
        {success && <div className={styles.successBox}>{success}</div>}

        <div className={styles.submitRow}>
          <button className={styles.cancelBtn}
            onClick={() => router.push('/admin/questions')}>
            Done — Back to Questions
          </button>
          <button className={styles.submitBtn} onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving…' : '➕ Add Question'}
          </button>
        </div>

      </div>
    </AdminLayout>
  );
}