import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import api from '../../../utils/api';
import Layout from '../../../components/layout/Layout';
import { normalizeMockResponse } from '../questionNormalizer';

// ── Shared exam metadata ──────────────────────────────────────────────────────
const EXAM_META = {
  SSC_CGL:                { label: 'SSC CGL',           icon: '🏛️', color: '#60a5fa', difficulty: 'Hard',   category: 'GOVT_EXAM' },
  SSC_CHSL:               { label: 'SSC CHSL',          icon: '📋', color: '#34d399', difficulty: 'Medium', category: 'GOVT_EXAM' },
  SSC_MTS:                { label: 'SSC MTS',           icon: '📄', color: '#34d399', difficulty: 'Easy',   category: 'GOVT_EXAM' },
  RRB_NTPC:               { label: 'RRB NTPC',          icon: '🚂', color: '#fbbf24', difficulty: 'Hard',   category: 'GOVT_EXAM' },
  RRB_GROUP_D:            { label: 'RRB Group D',       icon: '🛤️', color: '#fbbf24', difficulty: 'Medium', category: 'GOVT_EXAM' },
  BANKING_IBPS:           { label: 'IBPS PO',           icon: '🏦', color: '#a78bfa', difficulty: 'Hard',   category: 'GOVT_EXAM' },
  BANKING_SBI:            { label: 'SBI PO',            icon: '💳', color: '#a78bfa', difficulty: 'Hard',   category: 'GOVT_EXAM' },
  UPSC_CSE:               { label: 'UPSC CSE',          icon: '⚖️', color: '#f87171', difficulty: 'Expert', category: 'GOVT_EXAM' },
  TCS_NQT:                { label: 'TCS NQT',           icon: '💻', color: '#60a5fa', difficulty: 'Medium', category: 'SOFTWARE_PLACEMENT' },
  TCS_DIGITAL:            { label: 'TCS Digital',       icon: '🖥️', color: '#60a5fa', difficulty: 'Hard',   category: 'SOFTWARE_PLACEMENT' },
  INFOSYS:                { label: 'Infosys',           icon: '🔷', color: '#34d399', difficulty: 'Medium', category: 'SOFTWARE_PLACEMENT' },
  WIPRO:                  { label: 'Wipro',             icon: '🌐', color: '#fbbf24', difficulty: 'Easy',   category: 'SOFTWARE_PLACEMENT' },
  ACCENTURE:              { label: 'Accenture',         icon: '🎯', color: '#fb923c', difficulty: 'Easy',   category: 'SOFTWARE_PLACEMENT' },
  AMAZON:                 { label: 'Amazon',            icon: '📦', color: '#f87171', difficulty: 'Expert', category: 'SOFTWARE_PLACEMENT' },
  GOOGLE:                 { label: 'Google',            icon: '🔍', color: '#f87171', difficulty: 'Expert', category: 'SOFTWARE_PLACEMENT' },
  ZOHO:                   { label: 'Zoho',              icon: '☁️', color: '#a78bfa', difficulty: 'Hard',   category: 'SOFTWARE_PLACEMENT' },
  GATE_CS:                { label: 'GATE CS',           icon: '🎓', color: '#f87171', difficulty: 'Expert', category: 'CODING' },
  PLACEMENT_DSA:          { label: 'Placement DSA',     icon: '🧩', color: '#60a5fa', difficulty: 'Hard',   category: 'CODING' },
  COMPETITIVE_PROGRAMMING:{ label: 'Competitive Prog.', icon: '🏆', color: '#fbbf24', difficulty: 'Expert', category: 'CODING' },
};

// ── Level config per exam ─────────────────────────────────────────────────────
// Each level: { questions, timeMinutes }
// Scales progressively: more questions & tighter time as level increases.
function generateLevels(baseQuestions) {
  // 10 levels: questions scale from ~40% of base to 100%, time is ~1 min/question shrinking slightly
  return Array.from({ length: 10 }, (_, i) => {
    const level = i + 1;
    const pct = 0.4 + (0.6 * (i / 9)); // 40% → 100%
    const questions = Math.round(baseQuestions * pct / 5) * 5; // round to nearest 5
    const timeMinutes = Math.round(questions * (1.2 - i * 0.04)); // time per question decreases slightly
    return { level, questions, timeMinutes };
  });
}

const DIFFICULTY_COLORS = {
  Easy:   { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)' },
  Medium: { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)' },
  Hard:   { color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.2)' },
  Expert: { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)' },
};

const LEVEL_COLORS = [
  '#34d399', '#34d399',   // 1–2  easy-green
  '#60a5fa', '#60a5fa',   // 3–4  blue
  '#fbbf24', '#fbbf24',   // 5–6  amber
  '#f97316', '#f97316',   // 7–8  orange
  '#f87171', '#ef4444',   // 9–10 red
];

// ── Page ─────────────────────────────────────────────────────────────────────
function ExamLevelsPage() {
  const router = useRouter();
  const { examId } = router.query;
  const { user } = useAuth();

  const [starting, setStarting] = useState(null); // level number being started
  const [error, setError] = useState('');

  const exam = EXAM_META[examId];
  if (!exam) {
    // still loading or invalid
    return (
      <Layout>
        <div style={{ minHeight: '100vh', background: '#06090f', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontFamily: 'sans-serif' }}>
          {examId ? 'Unknown exam.' : 'Loading…'}
        </div>
      </Layout>
    );
  }

  // derive base questions from a rough lookup (same as EXAM_DATA in select page)
  const BASE_QUESTIONS = {
    SSC_CGL: 100, SSC_CHSL: 75, SSC_MTS: 90, RRB_NTPC: 100, RRB_GROUP_D: 100,
    BANKING_IBPS: 100, BANKING_SBI: 100, UPSC_CSE: 100,
    TCS_NQT: 75, TCS_DIGITAL: 60, INFOSYS: 65, WIPRO: 60, ACCENTURE: 60,
    AMAZON: 80, GOOGLE: 80, ZOHO: 60,
    GATE_CS: 65, PLACEMENT_DSA: 30, COMPETITIVE_PROGRAMMING: 10,
  };

  const levels = generateLevels(BASE_QUESTIONS[examId] || 50);
  const diff = DIFFICULTY_COLORS[exam.difficulty];

  const handleStartLevel = async (levelObj) => {
  setStarting(levelObj.level)
  setError('')
  try {
    const res = await api.post(`/mock/start?userId=${user?.id}`, {
      examType: examId,
      mockSource: 'DB',
      totalQuestions: levelObj.questions,
    })
    const sessionData = res.data?.data
    const normalized = normalizeMockResponse(res.data)
    // Store full session so play page can use it directly
    sessionStorage.setItem('mockState', JSON.stringify({
      attempt: normalized.attempt,
      test: normalized.test,
    }))
    router.push(`/mock/${sessionData.id}/MockTestInstructionsPage`)
  } catch (err) {
    setError(err.response?.data?.message || 'Failed to start mock.')
    setStarting(null)
  }
}

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .root { min-height: 100vh; background: #06090f; color: #f0f4ff; font-family: 'DM Sans', sans-serif; }
        .bg {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(37,99,235,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(37,99,235,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        /* ── top bar ── */
        .topbar {
          background: #080d14; border-bottom: 1px solid #1e293b;
          padding: 0 16px; height: 52px;
          display: flex; align-items: center; gap: 10px;
          position: sticky; top: 0; z-index: 100;
        }
        .back-btn {
          width: 32px; height: 32px; border-radius: 8px;
          background: transparent; border: 1px solid #1e293b;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #64748b; font-size: 15px; transition: all 0.2s; flex-shrink: 0;
        }
        .back-btn:hover { border-color: #334155; color: #f0f4ff; background: #0d1117; }
        .topbar-logo { display: flex; align-items: center; gap: 8px; font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; }
        .topbar-logo-mark { width: 28px; height: 28px; border-radius: 7px; background: #2563eb; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #fff; flex-shrink: 0; }
        .topbar-logo .blue { color: #60a5fa; }
        .topbar-logo .orange { color: #fb923c; }
        .topbar-title { font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 600; color: #64748b; }
        .topbar-sep { color: #1e293b; font-size: 14px; }

        /* breadcrumb */
        .breadcrumb-bar {
          background: #06090f; border-bottom: 1px solid #0f172a;
          padding: 8px 16px; display: flex; align-items: center; gap: 5px;
          font-size: 11px; color: #334155; overflow-x: auto; white-space: nowrap;
        }
        .breadcrumb-bar::-webkit-scrollbar { display: none; }
        .breadcrumb-bar span { color: #475569; }
        .breadcrumb-sep { color: #1e293b; }
        .breadcrumb-link { color: #475569; cursor: pointer; transition: color 0.15s; }
        .breadcrumb-link:hover { color: #60a5fa; }
        .breadcrumb-active { color: #94a3b8; }

        /* page */
        .page-wrapper { max-width: 860px; margin: 0 auto; padding: 20px 16px 48px; position: relative; z-index: 1; }

        /* ── exam hero ── */
        .exam-hero {
          background: #0d1117; border: 1px solid #1e293b;
          border-radius: 14px; padding: 18px 20px;
          display: flex; align-items: center; gap: 14px;
          margin-bottom: 20px;
          position: relative; overflow: hidden;
        }
        .exam-hero-glow {
          position: absolute; top: -40px; right: -40px;
          width: 140px; height: 140px; border-radius: 50%;
          pointer-events: none;
          filter: blur(50px); opacity: 0.12;
        }
        .exam-hero-icon {
          width: 52px; height: 52px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 26px; flex-shrink: 0;
          border: 1px solid #1e293b; background: #080d14;
        }
        .exam-hero-info { flex: 1; min-width: 0; }
        .exam-hero-label { font-size: 10px; color: #475569; margin-bottom: 3px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
        .exam-hero-name { font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 800; color: #f0f4ff; letter-spacing: -0.4px; margin-bottom: 6px; }
        .exam-hero-tags { display: flex; gap: 6px; flex-wrap: wrap; }
        .exam-hero-tag {
          font-size: 10px; font-weight: 500;
          padding: 3px 8px; border-radius: 6px;
          border: 1px solid #1e293b; background: #080d14; color: #64748b;
        }
        .exam-hero-stats {
          display: flex; gap: 16px; flex-shrink: 0;
        }
        .hero-stat { text-align: center; }
        .hero-stat-val { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 800; color: #f0f4ff; }
        .hero-stat-label { font-size: 9px; color: #475569; margin-top: 1px; }
        .hero-stat-divider { width: 1px; background: #1e293b; align-self: stretch; }

        /* ── section header ── */
        .section-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 10px;
        }
        .section-title { font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 700; color: #94a3b8; }
        .section-badge {
          font-size: 10px; color: #334155;
          background: #0d1117; border: 1px solid #1e293b;
          padding: 3px 8px; border-radius: 100px;
        }

        /* ── error ── */
        .error-box {
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
          border-radius: 10px; padding: 11px 14px;
          font-size: 13px; color: #fca5a5; margin-bottom: 14px; text-align: center;
        }

        /* ── level list ── */
        .level-list { display: flex; flex-direction: column; gap: 8px; }

        .level-row {
          background: #0d1117; border: 1px solid #1e293b;
          border-radius: 12px; padding: 14px 16px;
          display: flex; align-items: center; gap: 14px;
          cursor: pointer; transition: all 0.18s;
          position: relative; overflow: hidden;
        }
        .level-row:hover { border-color: #334155; background: #0f1520; transform: translateX(3px); }

        .level-number-wrap {
          width: 38px; height: 38px; border-radius: 10px;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          border: 1px solid; flex-shrink: 0;
          font-family: 'Sora', sans-serif;
        }
        .level-num-label { font-size: 7px; font-weight: 600; opacity: 0.7; text-transform: uppercase; letter-spacing: 0.3px; }
        .level-num-val { font-size: 16px; font-weight: 800; line-height: 1; }

        .level-info { flex: 1; min-width: 0; }
        .level-title { font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 700; color: #f0f4ff; margin-bottom: 4px; }
        .level-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .level-meta-item {
          font-size: 11px; color: #475569;
          display: flex; align-items: center; gap: 4px;
        }
        .level-meta-sep { color: #1e293b; font-size: 10px; }

        .level-progress-track {
          width: 64px; flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 3px;
        }
        .level-bar-wrap { width: 64px; height: 4px; background: #1e293b; border-radius: 100px; overflow: hidden; }
        .level-bar { height: 100%; border-radius: 100px; transition: width 0.3s; }
        .level-bar-label { font-size: 9px; color: #334155; }

        .start-btn {
          padding: 8px 16px; border-radius: 9px;
          background: #2563eb; color: #fff;
          border: none; font-family: 'Sora', sans-serif;
          font-size: 12px; font-weight: 600;
          cursor: pointer; transition: all 0.18s;
          display: flex; align-items: center; gap: 5px;
          white-space: nowrap; flex-shrink: 0;
        }
        .start-btn:hover:not(:disabled) { background: #1d4ed8; transform: scale(1.03); }
        .start-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .start-btn.loading { background: #1e3a8a; }

        .spinner {
          width: 12px; height: 12px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff; border-radius: 50%;
          animation: spin 0.7s linear infinite; flex-shrink: 0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 600px) {
          .exam-hero-stats { display: none; }
          .level-progress-track { display: none; }
          .level-row { padding: 12px 12px; gap: 10px; }
        }
      `}</style>

      <div className="root">
        <div className="bg" />

        {/* Top Bar */}
        <header className="topbar">
          <div className="back-btn" onClick={() => router.push('/mock/select')}>←</div>
          <div className="topbar-logo">
            <div className="topbar-logo-mark">BB</div>
            <span className="blue">Brain</span><span className="orange">Blitz</span>
          </div>
          <span className="topbar-sep">›</span>
          <span className="topbar-title">{exam.label}</span>
        </header>

        {/* Breadcrumb */}
        <div className="breadcrumb-bar">
          <span>BrainBlitz</span>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-link" onClick={() => router.push('/mock/select')}>Mock Tests</span>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-link" onClick={() => router.push('/mock/select')}>Select Exam</span>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-active">{exam.label} — Levels</span>
        </div>

        <div className="page-wrapper">

          {/* Exam Hero */}
          <div className="exam-hero">
            <div
              className="exam-hero-glow"
              style={{ background: exam.color }}
            />
            <div className="exam-hero-icon">{exam.icon}</div>
            <div className="exam-hero-info">
              <div className="exam-hero-label">Mock Test Series</div>
              <div className="exam-hero-name">{exam.label}</div>
              <div className="exam-hero-tags">
                <span
                  className="exam-hero-tag"
                  style={{
                    color: DIFFICULTY_COLORS[exam.difficulty].color,
                    borderColor: DIFFICULTY_COLORS[exam.difficulty].border,
                    background: DIFFICULTY_COLORS[exam.difficulty].bg,
                  }}
                >
                  {exam.difficulty}
                </span>
                <span className="exam-hero-tag">10 Levels</span>
                <span className="exam-hero-tag">{exam.category.replace('_', ' ')}</span>
              </div>
            </div>
            <div className="exam-hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-val">10</div>
                <div className="hero-stat-label">Levels</div>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <div className="hero-stat-val">{levels[9].questions}</div>
                <div className="hero-stat-label">Max Qs</div>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <div className="hero-stat-val">{levels[9].timeMinutes}m</div>
                <div className="hero-stat-label">Max Time</div>
              </div>
            </div>
          </div>

          {error && <div className="error-box">{error}</div>}

          {/* Level List */}
          <div className="section-header">
            <span className="section-title">LEVEL-WISE MOCKS</span>
            <span className="section-badge">Select a level to begin</span>
          </div>

          <div className="level-list">
            {levels.map((lvl) => {
              const lc = LEVEL_COLORS[lvl.level - 1];
              const isStarting = starting === lvl.level;
              const progressPct = Math.round((lvl.level / 10) * 100);

              return (
                <div key={lvl.level} className="level-row">
                  {/* Level Number Badge */}
                  <div
                    className="level-number-wrap"
                    style={{
                      borderColor: `${lc}33`,
                      background: `${lc}0f`,
                      color: lc,
                    }}
                  >
                    <span className="level-num-label">LVL</span>
                    <span className="level-num-val">{lvl.level}</span>
                  </div>

                  {/* Info */}
                  <div className="level-info">
                    <div className="level-title">Level {lvl.level} Mock</div>
                    <div className="level-meta">
                      <span className="level-meta-item">
                        📝 <strong style={{ color: '#94a3b8' }}>{lvl.questions}</strong> Questions
                      </span>
                      <span className="level-meta-sep">·</span>
                      <span className="level-meta-item">
                        ⏱️ <strong style={{ color: '#94a3b8' }}>{lvl.timeMinutes}</strong> min
                      </span>
                      <span className="level-meta-sep">·</span>
                      <span className="level-meta-item" style={{ color: lc }}>
                        {'★'.repeat(Math.ceil(lvl.level / 2))}{'☆'.repeat(5 - Math.ceil(lvl.level / 2))}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar (visual only for now) */}
                  <div className="level-progress-track">
                    <div className="level-bar-wrap">
                      <div
                        className="level-bar"
                        style={{ width: `${progressPct}%`, background: lc }}
                      />
                    </div>
                    <span className="level-bar-label">Difficulty {progressPct}%</span>
                  </div>

                  {/* Start button */}
                  <button
                    className={`start-btn ${isStarting ? 'loading' : ''}`}
                    onClick={() => handleStartLevel(lvl)}
                    disabled={starting !== null}
                  >
                    {isStarting
                      ? <><div className="spinner" /> Starting…</>
                      : <>▶ Start</>}
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </Layout>
  );
}

export default function ExamLevelsWrapper() {
  return (
    <ProtectedRoute>
      <ExamLevelsPage />
    </ProtectedRoute>
  );
}
