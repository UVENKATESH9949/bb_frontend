// pages/admin/questions/index.js
// Question List — paginated, filterable, bulk actions
// Wired to: GET /api/admin/questions (all filters + pagination)

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/admin/AdminLayout';
import {
  getQuestions, updateQuestionStatus, bulkUpdateQuestionStatus,
  deleteQuestion, bulkDeleteQuestions,
} from '../../../services/adminService';
import {
  EXAM_CATEGORIES, EXAM_TYPES, DIFFICULTY_LEVELS, QUESTION_TYPES,
  LANGUAGES, getLabel, difficultyColor,
} from '../../../utils/adminConstants';
import styles from '../../../styles/admin/Questions.module.css';

const PAGE_SIZE = 20;

// ─── Filter Bar ───────────────────────────────────────────────────────────────
function FilterBar({ filters, onChange, onReset }) {
  const examTypesForCategory = filters.examCategory
    ? EXAM_TYPES.filter(e => e.category === filters.examCategory)
    : EXAM_TYPES;

  return (
    <div className={styles.filterBar}>
      <select
        className={styles.filterSelect}
        value={filters.examCategory || ''}
        onChange={e => onChange('examCategory', e.target.value || undefined)}
      >
        <option value="">All Categories</option>
        {EXAM_CATEGORIES.map(c => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </select>

      <select
        className={styles.filterSelect}
        value={filters.examType || ''}
        onChange={e => onChange('examType', e.target.value || undefined)}
      >
        <option value="">All Exams</option>
        {examTypesForCategory.map(e => (
          <option key={e.value} value={e.value}>{e.label}</option>
        ))}
      </select>

      <select
        className={styles.filterSelect}
        value={filters.questionType || ''}
        onChange={e => onChange('questionType', e.target.value || undefined)}
      >
        <option value="">All Types</option>
        {QUESTION_TYPES.map(t => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>

      <select
        className={styles.filterSelect}
        value={filters.difficultyLevel || ''}
        onChange={e => onChange('difficultyLevel', e.target.value || undefined)}
      >
        <option value="">All Difficulty</option>
        {DIFFICULTY_LEVELS.map(d => (
          <option key={d.value} value={d.value}>{d.label}</option>
        ))}
      </select>

      <select
        className={styles.filterSelect}
        value={filters.language || ''}
        onChange={e => onChange('language', e.target.value || undefined)}
      >
        <option value="">All Languages</option>
        {LANGUAGES.map(l => (
          <option key={l.value} value={l.value}>{l.label}</option>
        ))}
      </select>

      <select
        className={styles.filterSelect}
        value={filters.isActive === undefined ? '' : String(filters.isActive)}
        onChange={e => onChange('isActive', e.target.value === '' ? undefined : e.target.value === 'true')}
      >
        <option value="">All Status</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>

      <select
        className={styles.filterSelect}
        value={filters.isAiGenerated === undefined ? '' : String(filters.isAiGenerated)}
        onChange={e => onChange('isAiGenerated', e.target.value === '' ? undefined : e.target.value === 'true')}
      >
        <option value="">All Sources</option>
        <option value="false">Manual</option>
        <option value="true">AI Generated</option>
      </select>

      <button className={styles.resetBtn} onClick={onReset}>✕ Reset</button>
    </div>
  );
}

// ─── Question Row ─────────────────────────────────────────────────────────────
function QuestionRow({ q, selected, onSelect, onToggleStatus, onDelete, onEdit }) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    await onToggleStatus(q.id, !q.isActive);
    setToggling(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete question #${q.id}? This cannot be undone.`)) return;
    setDeleting(true);
    await onDelete(q.id);
    setDeleting(false);
  };

  return (
    <tr className={`${styles.qRow} ${selected ? styles.qRowSelected : ''}`}>
      <td className={styles.tdCheck}>
        <input type="checkbox" checked={selected} onChange={() => onSelect(q.id)} />
      </td>
      <td className={styles.tdId}>#{q.id}</td>
      <td className={styles.tdQuestion}>
        <div className={styles.qText}>{q.questionText || '—'}</div>
        <div className={styles.qMeta}>
          {q.subject && <span className={styles.tag}>{q.subject}</span>}
          {q.topic   && <span className={styles.tag}>{q.topic}</span>}
          {q.isAiGenerated && <span className={`${styles.tag} ${styles.tagAi}`}>🤖 AI</span>}
        </div>
      </td>
      <td className={styles.tdType}>
        <span className={styles.typeBadge}>
          {getLabel(QUESTION_TYPES, q.questionType) || q.questionType}
        </span>
      </td>
      <td className={styles.tdExam}>
        <div className={styles.examText}>{getLabel(EXAM_TYPES, q.examType) || q.examType || '—'}</div>
        <div className={styles.catText}>{q.examCategory || ''}</div>
      </td>
      <td className={styles.tdDiff}>
        <span
          className={styles.diffBadge}
          style={{ color: difficultyColor(q.difficultyLevel), borderColor: difficultyColor(q.difficultyLevel) + '44' }}
        >
          {q.difficultyLevel?.replace('LEVEL_', 'L') || '—'}
        </span>
      </td>
      <td className={styles.tdStatus}>
        <button
          className={`${styles.statusToggle} ${q.isActive ? styles.statusActive : styles.statusInactive}`}
          onClick={handleToggle}
          disabled={toggling}
        >
          {toggling ? '…' : q.isActive ? '● Active' : '○ Inactive'}
        </button>
      </td>
      <td className={styles.tdActions}>
        <button className={styles.btnEdit}   onClick={() => onEdit(q.id)}   title="Edit">✏️</button>
        <button className={styles.btnDelete} onClick={handleDelete} disabled={deleting} title="Delete">
          {deleting ? '…' : '🗑️'}
        </button>
      </td>
    </tr>
  );
}

// ─── Bulk Toolbar ─────────────────────────────────────────────────────────────
function BulkToolbar({ count, onActivate, onDeactivate, onDelete, onClear }) {
  if (count === 0) return null;
  return (
    <div className={styles.bulkBar}>
      <span className={styles.bulkCount}>{count} selected</span>
      <button className={styles.bulkBtn} onClick={onActivate}>✓ Activate</button>
      <button className={styles.bulkBtn} onClick={onDeactivate}>✕ Deactivate</button>
      <button className={`${styles.bulkBtn} ${styles.bulkDanger}`} onClick={onDelete}>🗑️ Delete</button>
      <button className={styles.bulkClear} onClick={onClear}>Clear</button>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, total, size, onChange }) {
  const start = page * size + 1;
  const end   = Math.min((page + 1) * size, total);

  return (
    <div className={styles.pagination}>
      <span className={styles.pageInfo}>
        Showing {start}–{end} of {total} questions
      </span>
      <div className={styles.pageButtons}>
        <button disabled={page === 0}            onClick={() => onChange(0)}           className={styles.pageBtn}>«</button>
        <button disabled={page === 0}            onClick={() => onChange(page - 1)}    className={styles.pageBtn}>‹</button>
        {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
          let p = i;
          if (totalPages > 7 && page > 3) p = page - 3 + i;
          if (p >= totalPages) return null;
          return (
            <button
              key={p}
              className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`}
              onClick={() => onChange(p)}
            >{p + 1}</button>
          );
        })}
        <button disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}    className={styles.pageBtn}>›</button>
        <button disabled={page >= totalPages - 1} onClick={() => onChange(totalPages-1)} className={styles.pageBtn}>»</button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function QuestionListPage() {
  const router = useRouter();

  const [questions, setQuestions] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages]  = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({});
  const [selected, setSelected] = useState(new Set());

  const fetchQuestions = useCallback(async (p = page, f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: p,
        size: PAGE_SIZE,
        sortBy: 'createdAt',
        sortDir: 'desc',
        ...f,
      };
      const res = await getQuestions(params);
      const data = res.data?.data;
      setQuestions(data?.content || []);
      setTotalElements(data?.totalElements || 0);
      setTotalPages(data?.totalPages || 0);
    } catch (err) {
      setError('Failed to load questions. Check that your backend is running on port 8081.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchQuestions(page, filters); }, [page]);

  const applyFilter = (key, value) => {
    const newFilters = { ...filters };
    if (value === undefined || value === '') delete newFilters[key];
    else newFilters[key] = value;
    setFilters(newFilters);
    setPage(0);
    fetchQuestions(0, newFilters);
  };

  const resetFilters = () => {
    setFilters({});
    setPage(0);
    fetchQuestions(0, {});
  };

  // Selection
  const toggleSelect = (id) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const toggleAll = () => {
    if (selected.size === questions.length) setSelected(new Set());
    else setSelected(new Set(questions.map(q => q.id)));
  };

  // Actions
  const handleToggleStatus = async (id, isActive) => {
    try {
      await updateQuestionStatus(id, isActive);
      setQuestions(prev => prev.map(q => q.id === id ? { ...q, isActive } : q));
    } catch { alert('Failed to update status'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteQuestion(id);
      setQuestions(prev => prev.filter(q => q.id !== id));
      setTotalElements(t => t - 1);
    } catch { alert('Failed to delete question'); }
  };

  const handleBulkActivate   = async () => {
    await bulkUpdateQuestionStatus([...selected], true);
    setQuestions(prev => prev.map(q => selected.has(q.id) ? { ...q, isActive: true } : q));
    setSelected(new Set());
  };

  const handleBulkDeactivate = async () => {
    await bulkUpdateQuestionStatus([...selected], false);
    setQuestions(prev => prev.map(q => selected.has(q.id) ? { ...q, isActive: false } : q));
    setSelected(new Set());
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selected.size} questions? This cannot be undone.`)) return;
    await bulkDeleteQuestions([...selected]);
    setQuestions(prev => prev.filter(q => !selected.has(q.id)));
    setTotalElements(t => t - selected.size);
    setSelected(new Set());
  };

  return (
    <AdminLayout title="Questions">
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Question Bank</h2>
          <p className={styles.pageSub}>
            {loading ? 'Loading…' : `${totalElements.toLocaleString()} questions total`}
          </p>
        </div>
        <button
          className={styles.addBtn}
          onClick={() => router.push('/admin/questions/new')}
        >
          + Add Question
        </button>
      </div>

      {/* Filters */}
      <FilterBar filters={filters} onChange={applyFilter} onReset={resetFilters} />

      {/* Bulk toolbar */}
      <BulkToolbar
        count={selected.size}
        onActivate={handleBulkActivate}
        onDeactivate={handleBulkDeactivate}
        onDelete={handleBulkDelete}
        onClear={() => setSelected(new Set())}
      />

      {/* Table */}
      <div className={styles.tableWrap}>
        {error && (
          <div className={styles.errorBanner}>
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner} />
            <span>Loading questions…</span>
          </div>
        ) : questions.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>❓</div>
            <div className={styles.emptyTitle}>No questions found</div>
            <div className={styles.emptySub}>
              {Object.keys(filters).length > 0
                ? 'Try clearing some filters'
                : 'Add your first question to get started'}
            </div>
            <button
              className={styles.addBtn}
              onClick={() => router.push('/admin/questions/new')}
              style={{ marginTop: 12 }}
            >
              + Add Question
            </button>
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thCheck}>
                  <input
                    type="checkbox"
                    checked={selected.size === questions.length && questions.length > 0}
                    onChange={toggleAll}
                  />
                </th>
                <th>ID</th>
                <th>Question</th>
                <th>Type</th>
                <th>Exam</th>
                <th>Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.map(q => (
                <QuestionRow
                  key={q.id}
                  q={q}
                  selected={selected.has(q.id)}
                  onSelect={toggleSelect}
                  onToggleStatus={handleToggleStatus}
                  onDelete={handleDelete}
                  onEdit={(id) => router.push(`/admin/questions/${id}/edit`)}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={totalElements}
          size={PAGE_SIZE}
          onChange={(p) => { setPage(p); setSelected(new Set()); }}
        />
      )}
    </AdminLayout>
  );
}