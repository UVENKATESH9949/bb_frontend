// pages/admin/patterns.js
// Exam Patterns — CRUD for exam round patterns
// Wired to: /api/admin/exam-patterns/*

import { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  getPatternsByExamType, createExamPattern,
  updateExamPattern, deactivateExamPattern,
} from '../../services/adminService';
import { EXAM_TYPES, EXAM_CATEGORIES, getLabel } from '../../utils/adminConstants';
import styles from '../../styles/admin/Patterns.module.css';

const EMPTY_FORM = {
  examType: '', roundName: '', subject: '', topic: '',
  questionsCount: 10, marksPerQuestion: 1, negativeMarks: 0,
  timeLimitMinutes: 60, isCompulsory: true, isActive: true,
};

function PatternForm({ form, onChange, onSave, onCancel, saving, error }) {
  return (
    <div className={styles.formCard}>
      <div className={styles.formTitle}>{form.id ? 'Edit Pattern' : 'Create Pattern'}</div>

      <div className={styles.grid2}>
        <div className={styles.formRow}>
          <label className={styles.label}>Exam Type *</label>
          <select className={styles.select} value={form.examType} onChange={e => onChange('examType', e.target.value)}>
            <option value="">Select exam</option>
            {EXAM_TYPES.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
          </select>
        </div>
        <div className={styles.formRow}>
          <label className={styles.label}>Round Name *</label>
          <input className={styles.input} value={form.roundName}
            onChange={e => onChange('roundName', e.target.value)}
            placeholder="e.g. Aptitude Round, Verbal Ability" />
        </div>
      </div>

      <div className={styles.grid2}>
        <div className={styles.formRow}>
          <label className={styles.label}>Subject</label>
          <input className={styles.input} value={form.subject}
            onChange={e => onChange('subject', e.target.value)}
            placeholder="e.g. Quantitative Aptitude" />
        </div>
        <div className={styles.formRow}>
          <label className={styles.label}>Topic</label>
          <input className={styles.input} value={form.topic}
            onChange={e => onChange('topic', e.target.value)}
            placeholder="e.g. Number Series" />
        </div>
      </div>

      <div className={styles.grid4}>
        <div className={styles.formRow}>
          <label className={styles.label}>Questions Count</label>
          <input type="number" className={styles.input} value={form.questionsCount}
            onChange={e => onChange('questionsCount', Number(e.target.value))} min={1} />
        </div>
        <div className={styles.formRow}>
          <label className={styles.label}>Marks / Question</label>
          <input type="number" className={styles.input} value={form.marksPerQuestion}
            onChange={e => onChange('marksPerQuestion', Number(e.target.value))} min={0} step={0.5} />
        </div>
        <div className={styles.formRow}>
          <label className={styles.label}>Negative Marks</label>
          <input type="number" className={styles.input} value={form.negativeMarks}
            onChange={e => onChange('negativeMarks', Number(e.target.value))} min={0} step={0.25} />
        </div>
        <div className={styles.formRow}>
          <label className={styles.label}>Time Limit (min)</label>
          <input type="number" className={styles.input} value={form.timeLimitMinutes}
            onChange={e => onChange('timeLimitMinutes', Number(e.target.value))} min={0} />
        </div>
      </div>

      <div className={styles.checkRow}>
        <label className={styles.checkLabel}>
          <input type="checkbox" checked={form.isCompulsory}
            onChange={e => onChange('isCompulsory', e.target.checked)} />
          Compulsory round
        </label>
        <label className={styles.checkLabel}>
          <input type="checkbox" checked={form.isActive}
            onChange={e => onChange('isActive', e.target.checked)} />
          Active
        </label>
      </div>

      {error && <div className={styles.errorBox}>⚠️ {error}</div>}

      <div className={styles.btnRow}>
        <button className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
        <button className={styles.saveBtn} onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : form.id ? 'Update Pattern' : 'Create Pattern'}
        </button>
      </div>
    </div>
  );
}

export default function ExamPatternsPage() {
  const [selectedExam, setSelectedExam] = useState('');
  const [patterns, setPatterns]         = useState([]);
  const [loading, setLoading]           = useState(false);
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [saving, setSaving]             = useState(false);
  const [error, setError]               = useState(null);

  const fetchPatterns = async (examType) => {
    if (!examType) return;
    setLoading(true);
    try {
      const res = await getPatternsByExamType(examType);
      setPatterns(res.data?.data || []);
    } catch { setPatterns([]); }
    finally { setLoading(false); }
  };

  const onChange = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSave = async () => {
    if (!form.examType || !form.roundName) { setError('Exam type and round name are required'); return; }
    setSaving(true); setError(null);
    try {
      if (form.id) {
        const res = await updateExamPattern(form.id, form);
        setPatterns(prev => prev.map(p => p.id === form.id ? res.data?.data : p));
      } else {
        const res = await createExamPattern(form);
        setPatterns(prev => [...prev, res.data?.data]);
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this pattern?')) return;
    await deactivateExamPattern(id);
    setPatterns(prev => prev.filter(p => p.id !== id));
  };

  return (
    <AdminLayout title="Exam Patterns">
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Exam Patterns</h2>
          <p className={styles.pageSub}>Define question counts, marks, and rounds per exam type</p>
        </div>
        <button className={styles.addBtn} onClick={() => { setForm(EMPTY_FORM); setShowForm(true); }}>
          + Create Pattern
        </button>
      </div>

      {showForm && (
        <PatternForm
          form={form} onChange={onChange}
          onSave={handleSave} onCancel={() => setShowForm(false)}
          saving={saving} error={error}
        />
      )}

      {/* Exam selector */}
      <div className={styles.examSelector}>
        <label className={styles.selectorLabel}>Select Exam to View Patterns:</label>
        <select className={styles.select} value={selectedExam}
          onChange={e => { setSelectedExam(e.target.value); fetchPatterns(e.target.value); }}>
          <option value="">Choose an exam type</option>
          {EXAM_TYPES.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
        </select>
      </div>

      {/* Pattern list */}
      {loading ? (
        <div className={styles.loading}>Loading patterns…</div>
      ) : selectedExam && patterns.length === 0 ? (
        <div className={styles.emptyState}>No patterns found for {getLabel(EXAM_TYPES, selectedExam)}. Create one!</div>
      ) : patterns.length > 0 && (
        <div className={styles.patternGrid}>
          {patterns.map(p => (
            <div key={p.id} className={`${styles.patternCard} ${!p.isActive ? styles.patternInactive : ''}`}>
              <div className={styles.patternHeader}>
                <span className={styles.patternRound}>{p.roundName}</span>
                <div className={styles.patternBadges}>
                  {p.isCompulsory && <span className={styles.compulsoryBadge}>Compulsory</span>}
                  {!p.isActive    && <span className={styles.inactiveBadge}>Inactive</span>}
                </div>
              </div>
              <div className={styles.patternStats}>
                <div className={styles.pStat}><div className={styles.pStatNum}>{p.questionsCount}</div><div className={styles.pStatLabel}>Questions</div></div>
                <div className={styles.pStat}><div className={styles.pStatNum}>{p.marksPerQuestion}</div><div className={styles.pStatLabel}>Marks/Q</div></div>
                <div className={styles.pStat}><div className={styles.pStatNum}>{p.negativeMarks || 0}</div><div className={styles.pStatLabel}>Neg. Marks</div></div>
                <div className={styles.pStat}><div className={styles.pStatNum}>{p.timeLimitMinutes || '—'}</div><div className={styles.pStatLabel}>Minutes</div></div>
              </div>
              {(p.subject || p.topic) && (
                <div className={styles.patternMeta}>
                  {p.subject && <span className={styles.metaTag}>{p.subject}</span>}
                  {p.topic   && <span className={styles.metaTag}>{p.topic}</span>}
                </div>
              )}
              <div className={styles.patternActions}>
                <button className={styles.editBtn} onClick={() => { setForm({ ...p }); setShowForm(true); }}>✏️ Edit</button>
                <button className={styles.deactivateBtn} onClick={() => handleDeactivate(p.id)}>🗑️ Deactivate</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}