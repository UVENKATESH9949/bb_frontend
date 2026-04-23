import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import Layout from '../../../components/layout/Layout';

const EXAM_DATA = {
  GOVT_EXAM: [
    { id: 'SSC_CGL', label: 'SSC CGL', icon: '🏛️', questions: 100, difficulty: 'Hard', color: '#60a5fa' },
    { id: 'SSC_CHSL', label: 'SSC CHSL', icon: '📋', questions: 75, difficulty: 'Medium', color: '#34d399' },
    { id: 'SSC_MTS', label: 'SSC MTS', icon: '📄', questions: 90, difficulty: 'Easy', color: '#34d399' },
    { id: 'RRB_NTPC', label: 'RRB NTPC', icon: '🚂', questions: 100, difficulty: 'Hard', color: '#fbbf24' },
    { id: 'RRB_GROUP_D', label: 'RRB Group D', icon: '🛤️', questions: 100, difficulty: 'Medium', color: '#fbbf24' },
    { id: 'BANKING_IBPS', label: 'IBPS PO', icon: '🏦', questions: 100, difficulty: 'Hard', color: '#a78bfa' },
    { id: 'BANKING_SBI', label: 'SBI PO', icon: '💳', questions: 100, difficulty: 'Hard', color: '#a78bfa' },
    { id: 'UPSC_CSE', label: 'UPSC CSE', icon: '⚖️', questions: 100, difficulty: 'Expert', color: '#f87171' },
  ],
  SOFTWARE_PLACEMENT: [
    { id: 'TCS_NQT', label: 'TCS NQT', icon: '💻', questions: 75, difficulty: 'Medium', color: '#60a5fa' },
    { id: 'TCS_DIGITAL', label: 'TCS Digital', icon: '🖥️', questions: 60, difficulty: 'Hard', color: '#60a5fa' },
    { id: 'INFOSYS', label: 'Infosys', icon: '🔷', questions: 65, difficulty: 'Medium', color: '#34d399' },
    { id: 'WIPRO', label: 'Wipro', icon: '🌐', questions: 60, difficulty: 'Easy', color: '#fbbf24' },
    { id: 'ACCENTURE', label: 'Accenture', icon: '🎯', questions: 60, difficulty: 'Easy', color: '#fb923c' },
    { id: 'AMAZON', label: 'Amazon', icon: '📦', questions: 80, difficulty: 'Expert', color: '#f87171' },
    { id: 'GOOGLE', label: 'Google', icon: '🔍', questions: 80, difficulty: 'Expert', color: '#f87171' },
    { id: 'ZOHO', label: 'Zoho', icon: '☁️', questions: 60, difficulty: 'Hard', color: '#a78bfa' },
  ],
  CODING: [
    { id: 'GATE_CS', label: 'GATE CS', icon: '🎓', questions: 65, difficulty: 'Expert', color: '#f87171' },
    { id: 'PLACEMENT_DSA', label: 'Placement DSA', icon: '🧩', questions: 30, difficulty: 'Hard', color: '#60a5fa' },
    { id: 'COMPETITIVE_PROGRAMMING', label: 'Competitive', icon: '🏆', questions: 10, difficulty: 'Expert', color: '#fbbf24' },
  ],
};

const CATEGORIES = [
  { id: 'GOVT_EXAM', label: 'Govt Exams', icon: '🏛️' },
  { id: 'SOFTWARE_PLACEMENT', label: 'Placement', icon: '💼' },
  { id: 'CODING', label: 'Coding', icon: '💻' },
];

const DIFFICULTY_COLORS = {
  Easy:   { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)' },
  Medium: { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)' },
  Hard:   { color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.2)' },
  Expert: { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)' },
};

function MockSelectPage() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState('GOVT_EXAM');
  const [hoveredExam, setHoveredExam] = useState(null);

  const exams = EXAM_DATA[activeCategory] || [];

  const handleExamClick = (exam) => {
    router.push(`/mock/select/${exam.id}`);
  };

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

        /* top bar */
        .topbar {
          background: #080d14; border-bottom: 1px solid #1e293b;
          padding: 0 16px; height: 52px;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; z-index: 100;
        }
        .topbar-left { display: flex; align-items: center; gap: 10px; }
        .back-btn {
          width: 32px; height: 32px; border-radius: 8px;
          background: transparent; border: 1px solid #1e293b;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #64748b; font-size: 15px; transition: all 0.2s;
        }
        .back-btn:hover { border-color: #334155; color: #f0f4ff; background: #0d1117; }
        .topbar-logo { display: flex; align-items: center; gap: 8px; font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; }
        .topbar-logo-mark { width: 28px; height: 28px; border-radius: 7px; background: #2563eb; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #fff; }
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
        .breadcrumb-active { color: #94a3b8; }

        /* page */
        .page-wrapper { max-width: 1100px; margin: 0 auto; padding: 20px 16px 40px; position: relative; z-index: 1; }

        .page-header {
          display: flex; align-items: flex-start; justify-content: space-between;
          padding-bottom: 16px; border-bottom: 1px solid #0f172a;
          margin-bottom: 16px; gap: 10px;
        }
        .page-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 800; margin-bottom: 4px; letter-spacing: -0.4px; color: #f0f4ff; }
        .page-sub { font-size: 12px; color: #475569; line-height: 1.5; }
        .meta-pill {
          font-size: 11px; font-weight: 500; padding: 4px 10px;
          border-radius: 100px; border: 1px solid #1e293b;
          background: #0d1117; color: #64748b; white-space: nowrap;
        }

        /* tabs */
        .tabs-wrapper { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; gap: 10px; }
        .tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; flex: 1; }
        .tabs::-webkit-scrollbar { display: none; }
        .tab {
          display: flex; align-items: center; gap: 5px;
          padding: 6px 12px; border-radius: 8px; border: 1px solid #1e293b;
          background: #0d1117; font-size: 12px; font-weight: 500; color: #64748b;
          cursor: pointer; transition: all 0.2s; white-space: nowrap; flex-shrink: 0;
        }
        .tab:hover { border-color: #334155; color: #94a3b8; }
        .tab.active { background: rgba(37,99,235,0.12); border-color: rgba(37,99,235,0.35); color: #60a5fa; }
        .tab-count { font-size: 10px; font-weight: 600; background: rgba(37,99,235,0.2); color: #60a5fa; padding: 1px 5px; border-radius: 100px; }
        .exam-count-label { font-size: 11px; color: #334155; white-space: nowrap; flex-shrink: 0; }

        /* exam grid */
        .exam-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
        @media (max-width: 1024px) { .exam-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 640px)  { .exam-grid { grid-template-columns: repeat(2, 1fr); } }

        .exam-card {
          background: #0d1117; border: 1px solid #1e293b;
          border-radius: 12px; padding: 14px 12px;
          cursor: pointer; transition: all 0.22s cubic-bezier(0.34,1.56,0.64,1);
          position: relative; overflow: hidden;
          display: flex; flex-direction: column; gap: 8px;
        }
        .exam-card:hover {
          border-color: #2563eb;
          background: rgba(37,99,235,0.07);
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(37,99,235,0.15);
        }
        .exam-card-arrow {
          position: absolute; top: 10px; right: 10px;
          width: 20px; height: 20px; border-radius: 50%;
          background: rgba(37,99,235,0.15); border: 1px solid rgba(37,99,235,0.3);
          display: flex; align-items: center; justify-content: center;
          font-size: 9px; color: #60a5fa;
          opacity: 0; transform: translateX(-4px);
          transition: all 0.2s;
        }
        .exam-card:hover .exam-card-arrow { opacity: 1; transform: translateX(0); }
        .exam-card-top { display: flex; align-items: center; justify-content: space-between; }
        .exam-icon { font-size: 20px; }
        .exam-difficulty {
          display: inline-flex; align-items: center;
          padding: 2px 6px; border-radius: 6px;
          font-size: 9px; font-weight: 600; border: 1px solid; white-space: nowrap;
        }
        .exam-name { font-family: 'Sora', sans-serif; font-size: 12px; font-weight: 700; color: #f0f4ff; line-height: 1.3; }
        .exam-meta { display: flex; align-items: center; gap: 6px; }
        .exam-meta-item { font-size: 10px; color: #475569; display: flex; align-items: center; gap: 3px; }
        .exam-levels-hint {
          font-size: 10px; color: #2563eb; font-weight: 500;
          display: flex; align-items: center; gap: 3px;
          padding-top: 4px; border-top: 1px solid #0f172a;
          opacity: 0; transition: opacity 0.2s;
        }
        .exam-card:hover .exam-levels-hint { opacity: 1; }
      `}</style>

      <div className="root">
        <div className="bg" />

        <header className="topbar">
          <div className="topbar-left">
            <div className="back-btn" onClick={() => router.back()}>←</div>
            <div className="topbar-logo">
              <div className="topbar-logo-mark">BB</div>
              <span className="blue">Brain</span><span className="orange">Blitz</span>
            </div>
            <span className="topbar-sep">›</span>
            <span className="topbar-title">Mock Tests</span>
          </div>
        </header>

        <div className="breadcrumb-bar">
          <span>BrainBlitz</span>
          <span className="breadcrumb-sep">›</span>
          <span>Mock Tests</span>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-active">Select Exam</span>
        </div>

        <div className="page-wrapper">
          <div className="page-header">
            <div>
              <div className="page-title">Choose your exam 🎯</div>
              <div className="page-sub">Select an exam to view level-wise mock tests</div>
            </div>
            <span className="meta-pill">📝 {exams.length} exams</span>
          </div>

          <div className="tabs-wrapper">
            <div className="tabs">
              {CATEGORIES.map(c => (
                <div
                  key={c.id}
                  className={`tab ${activeCategory === c.id ? 'active' : ''}`}
                  onClick={() => setActiveCategory(c.id)}
                >
                  {c.icon} {c.label}
                  {activeCategory === c.id && <span className="tab-count">{EXAM_DATA[c.id].length}</span>}
                </div>
              ))}
            </div>
            <span className="exam-count-label">{exams.length} exams</span>
          </div>

          <div className="exam-grid">
            {exams.map(exam => {
              const diff = DIFFICULTY_COLORS[exam.difficulty];
              return (
                <div
                  key={exam.id}
                  className="exam-card"
                  onClick={() => handleExamClick(exam)}
                  onMouseEnter={() => setHoveredExam(exam.id)}
                  onMouseLeave={() => setHoveredExam(null)}
                >
                  <div className="exam-card-arrow">›</div>
                  <div className="exam-card-top">
                    <span className="exam-icon">{exam.icon}</span>
                    <div className="exam-difficulty" style={{ color: diff.color, background: diff.bg, borderColor: diff.border }}>
                      {exam.difficulty}
                    </div>
                  </div>
                  <div className="exam-name">{exam.label}</div>
                  <div className="exam-meta">
                    <span className="exam-meta-item">📝 {exam.questions} Qs</span>
                    <span className="exam-meta-item">🏆 10 Levels</span>
                  </div>
                  <div className="exam-levels-hint">
                    ▶ View level-wise mocks
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function MockSelectWrapper() {
  return (
    <ProtectedRoute>
      <MockSelectPage />
    </ProtectedRoute>
  );
}