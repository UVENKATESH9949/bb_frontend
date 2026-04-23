import { useState, useEffect, useRef } from 'react';import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import Layout from '../../components/layout/Layout';

function HomePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [weakAreas, setWeakAreas] = useState([]);
  const [recentMocks, setRecentMocks] = useState([]);
  const [loading, setLoading] = useState(true);
 
const sidebarRef = useRef(null);
const [thumbTop, setThumbTop] = useState('0px');
const [thumbHeight, setThumbHeight] = useState('40px');

const handleSidebarScroll = () => {
  const el = sidebarRef.current;
  if (!el) return;
  const ratio = el.scrollTop / (el.scrollHeight - el.clientHeight || 1);
  const trackH = el.clientHeight;
  const tH = Math.max(40, (el.clientHeight / el.scrollHeight) * trackH);
  const tTop = ratio * (trackH - tH);
  setThumbHeight(`${tH}px`);
  setThumbTop(`${tTop}px`);
};

useEffect(() => {
  fetchDashboardData();
}, []);

useEffect(() => {
  handleSidebarScroll();
}, [weakAreas, recentMocks]);

  const fetchDashboardData = async () => {
    try {
      const [weakRes, mockRes] = await Promise.all([
        api.get(`/mock/weak-areas?userId=${user?.id}`),
        api.get(`/mock/history?userId=${user?.id}`),
      ]);
      setWeakAreas(weakRes.data.data?.slice(0, 4) || []);
      setRecentMocks(mockRes.data.data?.slice(0, 3) || []);
    } catch {
      // use empty state — APIs not ready yet
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getLevelLabel = (level) => {
    if (level <= 2) return 'Beginner';
    if (level <= 4) return 'Learner';
    if (level <= 6) return 'Intermediate';
    if (level <= 8) return 'Advanced';
    return 'Expert';
  };

  const getLevelColor = (level) => {
    if (level <= 2) return '#60a5fa';
    if (level <= 4) return '#34d399';
    if (level <= 6) return '#fbbf24';
    if (level <= 8) return '#f97316';
    return '#a78bfa';
  };

  const formatTime = (str) => {
    if (!str) return '';
    const d = new Date(str);
    const diff = Math.floor((Date.now() - d) / 60000);
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  const stats = [
    {
      label: 'Mocks Done',
      value: user?.totalMocksAttempted ?? '—',
      icon: '📝',
      color: '#60a5fa',
      bg: 'rgba(96,165,250,0.08)',
      border: 'rgba(96,165,250,0.15)',
    },
    {
      label: 'Accuracy',
      value: recentMocks.length > 0
        ? Math.round(recentMocks.reduce((a, m) => a + (m.accuracyPercentage || 0), 0) / recentMocks.length) + '%'
        : '—',
      icon: '🎯',
      color: '#34d399',
      bg: 'rgba(52,211,153,0.08)',
      border: 'rgba(52,211,153,0.15)',
    },
    {
      label: 'Day Streak',
      value: user?.streak ?? '—',
      icon: '🔥',
      color: '#fb923c',
      bg: 'rgba(251,146,60,0.08)',
      border: 'rgba(251,146,60,0.15)',
    },
    {
      label: 'Level',
      value: user?.level ?? '—',
      icon: '⚡',
      color: getLevelColor(user?.level),
      bg: 'rgba(167,139,250,0.08)',
      border: 'rgba(167,139,250,0.15)',
    },
  ];

  const quickActions = [
    { label: 'Start Mock Test', icon: '🚀', color: '#2563eb', path: '/mock/select', primary: true },
    { label: 'View Results', icon: '📊', color: '#0d1117', path: '/mock/history', primary: false },
    { label: 'Practice Mode', icon: '🧠', color: '#0d1117', path: '/practice', primary: false },
    { label: 'Admin Panel', icon: '🔐', color: '#0d1117', path: '/admin', primary: false, adminOnly: true },
  ];

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #06090f; }

        .home-root {
          min-height: 100vh;
          background: #06090f;
          color: #f0f4ff;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── background grid ── */
        .home-bg {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(37,99,235,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(37,99,235,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        /* ── enterprise top header bar ── */
        .topbar {
          background: #080d14;
          border-bottom: 1px solid #1e293b;
          padding: 0 32px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .topbar-left { display: flex; align-items: center; gap: 32px; }

        .topbar-logo {
          display: flex; align-items: center; gap: 10px;
          font-family: 'Sora', sans-serif; font-size: 17px; font-weight: 700;
          text-decoration: none;
        }

        .topbar-logo-mark {
          width: 32px; height: 32px; border-radius: 8px;
          background: #2563eb;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 800; color: #fff;
        }

        .topbar-logo .blue { color: #60a5fa; }
        .topbar-logo .orange { color: #fb923c; }

        .topbar-nav {
          display: flex; align-items: center; gap: 4px;
        }

        .topbar-nav-link {
          font-size: 13px; font-weight: 500;
          color: #64748b; text-decoration: none;
          padding: 6px 14px; border-radius: 8px;
          transition: color 0.2s, background 0.2s;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          border: none; background: transparent;
        }

        .topbar-nav-link:hover { color: #f0f4ff; background: #0d1117; }
        .topbar-nav-link.active { color: #f0f4ff; background: #111827; }

        .topbar-right { display: flex; align-items: center; gap: 10px; }

        .topbar-notif {
          width: 34px; height: 34px; border-radius: 9px;
          background: transparent; border: 1px solid #1e293b;
          display: flex; align-items: center; justify-content: center;
          font-size: 15px; cursor: pointer; transition: border-color 0.2s;
          position: relative;
        }

        .topbar-notif:hover { border-color: #334155; background: #0d1117; }

        .notif-dot {
          position: absolute; top: 6px; right: 6px;
          width: 6px; height: 6px; border-radius: 50%;
          background: #ef4444; border: 1.5px solid #080d14;
        }

        .topbar-user {
          display: flex; align-items: center; gap: 8px;
          padding: 5px 10px 5px 6px;
          border: 1px solid #1e293b;
          border-radius: 10px;
          background: transparent;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
        }

        .topbar-user:hover { border-color: #334155; background: #0d1117; }

        .topbar-avatar {
          width: 28px; height: 28px; border-radius: 7px;
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Sora', sans-serif; font-size: 11px;
          font-weight: 700; color: #fff;
        }

        .topbar-username {
          font-size: 13px; font-weight: 500; color: #94a3b8;
          font-family: 'DM Sans', sans-serif;
          max-width: 100px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── breadcrumb ── */
        .breadcrumb-bar {
          background: #06090f;
          border-bottom: 1px solid #0f172a;
          padding: 10px 32px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #334155;
          font-family: 'DM Sans', sans-serif;
        }

        .breadcrumb-bar span { color: #475569; }
        .breadcrumb-sep { color: #1e293b; }
        .breadcrumb-active { color: #94a3b8; }

        /* ── page layout with sidebar ── */
        .page-wrapper {
          display: flex;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          gap: 0;
          position: relative;
          z-index: 1;
        }

        /* ── left sidebar ── */
        .sidebar {
  width: 200px;
  flex-shrink: 0;
  padding: 20px 16px 20px 0;
  position: sticky;
  top: 58px;
  height: calc(100vh - 58px);
  overflow-y: auto;
  border-right: 1px solid #1e293b;
  scrollbar-width: none;
}
.sidebar::-webkit-scrollbar { display: none; }
.sidebar-track {
  position: absolute;
  right: -1px;
  top: 0;
  width: 2px;
  height: 100%;
  background: #1e293b;
  border-radius: 100px;
}

.sidebar-thumb {
  position: absolute;
  right: 0;
  width: 2px;
  background: #2563eb;
  border-radius: 100px;
  transition: top 0.2s ease, height 0.2s ease;
}
.sidebar-section-label {
  font-size: 10px;
  font-weight: 600;
  color: #2563eb;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  padding: 0 8px;
  margin-bottom: 4px;
  margin-top: 22px;
  font-family: 'Sora', sans-serif;
}
.sidebar-section-label:first-child { margin-top: 0; }
.sidebar-link {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
  text-decoration: none;
  border: none;
  background: transparent;
  width: 100%;
  font-family: 'DM Sans', sans-serif;
  margin-bottom: 1px;
}
.sidebar-link:hover {
  color: #cbd5e1;
  background: #0d1117;
}
.sidebar-link.active {
  color: #f0f4ff;
  background: rgba(37,99,235,0.12);
  border-left: 2px solid #2563eb;
  padding-left: 8px;
  color: #93c5fd;
}

.sidebar-link-icon {
  font-size: 14px;
  width: 18px;
  text-align: center;
  flex-shrink: 0;
}
        .sidebar-badge {
          margin-left: auto;
          font-size: 10px;
          font-weight: 600;
          background: rgba(37,99,235,0.15);
          color: #60a5fa;
          padding: 2px 7px;
          border-radius: 100px;
          font-family: 'Sora', sans-serif;
        }

        /* ── main content ── */
        .home-content {
          flex: 1;
          min-width: 0;
          padding: 28px 0 28px 28px;
        }

        /* ── page header ── */
        .page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid #0f172a;
        }

        .page-header-left {}

        .page-greeting {
          font-size: 12px;
          color: #475569;
          margin-bottom: 4px;
          font-family: 'DM Sans', sans-serif;
        }

        .page-title {
          font-family: 'Sora', sans-serif;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.5px;
          color: #f0f4ff;
          margin-bottom: 8px;
        }

        .page-title .highlight { color: #60a5fa; }

        .hero-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

        .hero-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 100px;
          font-size: 11px; font-weight: 500; border: 1px solid;
        }

        .hero-badge-dot { width: 5px; height: 5px; border-radius: 50%; }

        .page-header-actions { display: flex; gap: 8px; align-items: center; }

        .btn-secondary-sm {
          padding: 8px 16px;
          background: #0d1117;
          border: 1px solid #1e293b;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 500;
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }

        .btn-secondary-sm:hover { border-color: #334155; color: #f0f4ff; }

        .btn-primary-sm {
          padding: 8px 16px;
          background: #2563eb;
          border: 1px solid #2563eb;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Sora', sans-serif;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }

        .btn-primary-sm:hover { background: #1d4ed8; }

        /* ── stats row ── */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }

        @media (max-width: 900px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }

        .stat-card {
          background: #0d1117;
          border: 1px solid #1e293b;
          border-radius: 12px;
          padding: 16px;
          transition: border-color 0.2s;
        }

        .stat-card:hover { border-color: #334155; }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .stat-label { font-size: 12px; color: #64748b; font-weight: 500; }

        .stat-icon-wrap {
          width: 32px; height: 32px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; border: 1px solid;
        }

        .stat-value {
          font-family: 'Sora', sans-serif;
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        /* ── section card ── */
        .section-card {
          background: #0d1117;
          border: 1px solid #1e293b;
          border-radius: 12px;
          margin-bottom: 20px;
          overflow: hidden;
        }

        .section-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 18px;
          border-bottom: 1px solid #0f172a;
        }

        .section-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #f0f4ff;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .section-card-body { padding: 16px 18px; }

        .section-link {
          font-size: 12px;
          color: #60a5fa;
          cursor: pointer;
          font-weight: 500;
          transition: opacity 0.2s;
          border: none;
          background: transparent;
          font-family: 'DM Sans', sans-serif;
        }

        .section-link:hover { opacity: 0.7; }

        /* ── level card ── */
        .level-bar-bg {
          height: 6px; background: #1e293b; border-radius: 100px;
          overflow: hidden; margin: 10px 0 6px;
        }

        .level-bar-fill {
          height: 100%; border-radius: 100px;
          transition: width 0.8s cubic-bezier(0.16,1,0.3,1);
        }

        .level-bar-labels {
          display: flex; justify-content: space-between;
          font-size: 11px; color: #475569;
        }

        .level-label {
          font-size: 11px; font-weight: 600;
          padding: 2px 9px; border-radius: 100px;
          border: 1px solid;
        }

        /* ── 2-col layout for sections ── */
        .two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        @media (max-width: 860px) {
          .two-col { grid-template-columns: 1fr; }
        }

        /* ── quick actions ── */
        .actions-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .action-btn {
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid #1e293b;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          background: #060a10;
          color: #64748b;
        }

        .action-btn:hover { border-color: #334155; color: #f0f4ff; background: #0d1117; }

        .action-btn.primary {
          background: #2563eb;
          border-color: #2563eb;
          color: #fff;
          grid-column: 1 / -1;
          justify-content: center;
          padding: 13px;
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
        }

        .action-btn.primary:hover { background: #1d4ed8; }
        .action-icon { font-size: 15px; }

        /* ── weak areas ── */
        .weak-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #0f172a;
        }

        .weak-item:last-child { border-bottom: none; padding-bottom: 0; }
        .weak-item:first-child { padding-top: 0; }

        .weak-icon {
          width: 34px; height: 34px; border-radius: 8px;
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2);
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; flex-shrink: 0;
        }

        .weak-info { flex: 1; }
        .weak-subject { font-size: 10px; color: #64748b; margin-bottom: 1px; }
        .weak-topic { font-size: 13px; font-weight: 500; color: #f0f4ff; margin-bottom: 5px; }

        .weak-bar-bg {
          height: 3px; background: #1e293b; border-radius: 100px; overflow: hidden;
        }

        .weak-bar-fill {
          height: 100%; border-radius: 100px;
          background: linear-gradient(90deg, #ef4444, #f97316);
        }

        .weak-acc {
          font-family: 'Sora', sans-serif; font-size: 12px;
          font-weight: 700; color: #ef4444; flex-shrink: 0;
        }

        /* ── recent mocks ── */
        .mock-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #0f172a;
          cursor: pointer; transition: all 0.15s;
        }

        .mock-item:last-child { border-bottom: none; padding-bottom: 0; }
        .mock-item:first-child { padding-top: 0; }
        .mock-item:hover { opacity: 0.8; }

        .mock-score-ring {
          width: 42px; height: 42px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Sora', sans-serif; font-size: 11px; font-weight: 700;
          flex-shrink: 0; border: 2px solid;
        }

        .mock-info { flex: 1; }

        .mock-exam {
          font-size: 13px; font-weight: 600; color: #f0f4ff; margin-bottom: 3px;
        }

        .mock-meta { display: flex; gap: 10px; font-size: 11px; color: #64748b; }
        .mock-meta-item { display: flex; align-items: center; gap: 3px; }
        .mock-chevron { color: #334155; font-size: 14px; }

        /* ── motivation card ── */
        .motivation-card {
          background: linear-gradient(135deg, rgba(37,99,235,0.08), rgba(124,58,237,0.06));
          border: 1px solid rgba(37,99,235,0.2);
          border-radius: 12px;
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 20px;
        }

        .motivation-icon { font-size: 28px; flex-shrink: 0; }

        .motivation-text {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #f0f4ff;
          margin-bottom: 3px;
        }

        .motivation-sub { font-size: 12px; color: #64748b; }

        /* ── empty state ── */
        .empty-state {
          text-align: center;
          color: #475569;
          font-size: 13px;
          padding: 24px 0;
        }

        .empty-icon { font-size: 24px; margin-bottom: 8px; }

        /* ── skeleton ── */
        .skeleton {
          background: linear-gradient(90deg, #0d1117 25%, #1e293b 50%, #0d1117 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 8px;
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* ── logout ── */
.logout-btn {
  width: 100%;
  padding: 8px 10px;
  background: transparent;
  color: #475569;
  border: 1px solid #1e293b;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'DM Sans', sans-serif;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.logout-btn:hover { border-color: #ef4444; color: #ef4444; }
        /* ── sidebar hidden on small ── */
        @media (max-width: 768px) {
          .sidebar { display: none; }
          .home-content { padding: 20px 0; }
          .page-header { flex-direction: column; gap: 14px; }
          .page-header-actions { width: 100%; }
          .page-wrapper { padding: 0 16px; }
          .topbar-nav { display: none; }
          .topbar { padding: 0 16px; }
          .breadcrumb-bar { padding: 8px 16px; }
        }
      `}</style>

      <div className="home-root">
        <div className="home-bg" />

        {/* ── Enterprise Top Bar ── */}
        <header className="topbar">
          <div className="topbar-left">
            <div className="topbar-logo">
              <div className="topbar-logo-mark">BB</div>
              <span className="blue">Brain</span>
              <span className="orange">Blitz</span>
            </div>
            <nav className="topbar-nav">
              <button className="topbar-nav-link active">Dashboard</button>
              <button className="topbar-nav-link" onClick={() => router.push('/mock/select')}>Mock Tests</button>
              <button className="topbar-nav-link" onClick={() => router.push('/mock/history')}>Results</button>
              <button className="topbar-nav-link" onClick={() => router.push('/practice')}>Practice</button>
              {user?.role === 'ADMIN' && (
                <button className="topbar-nav-link" onClick={() => router.push('/admin')}>Admin</button>
              )}
            </nav>
          </div>
          <div className="topbar-right">
            <div className="topbar-notif">
              🔔
              <div className="notif-dot" />
            </div>
            <div className="topbar-user">
              <div className="topbar-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <span className="topbar-username">{user?.name?.split(' ')[0] || 'Student'}</span>
            </div>
          </div>
        </header>

        {/* ── Breadcrumb ── */}
        <div className="breadcrumb-bar">
          <span>BrainBlitz</span>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-active">Dashboard</span>
        </div>

        {/* ── Page Body ── */}
        <div className="page-wrapper">

          {/* ── Left Sidebar ── */}
          <aside className="sidebar" ref={sidebarRef} onScroll={handleSidebarScroll}>
            <div className="sidebar-track">
              <div className="sidebar-thumb" style={{ top: thumbTop, height: thumbHeight }} />
            </div>
            <div className="sidebar-section-label">Main</div>
            <button className="sidebar-link active">
              <span className="sidebar-link-icon">🏠</span>
              Dashboard
            </button>
            <button className="sidebar-link" onClick={() => router.push('/mock/select')}>
              <span className="sidebar-link-icon">🚀</span>
              Start Mock
            </button>
            <button className="sidebar-link" onClick={() => router.push('/mock/history')}>
              <span className="sidebar-link-icon">📋</span>
              My Results
            </button>
            <button className="sidebar-link" onClick={() => router.push('/practice')}>
              <span className="sidebar-link-icon">🧠</span>
              Practice
            </button>

            <div className="sidebar-section-label">Insights</div>
            <button className="sidebar-link">
              <span className="sidebar-link-icon">📊</span>
              Analytics
            </button>
            <button className="sidebar-link">
              <span className="sidebar-link-icon">⚠️</span>
              Weak Areas
              {weakAreas.length > 0 && (
                <span className="sidebar-badge">{weakAreas.length}</span>
              )}
            </button>
            <button className="sidebar-link">
              <span className="sidebar-link-icon">🏆</span>
              Leaderboard
            </button>

            <div className="sidebar-section-label">Account</div>
            <button className="sidebar-link">
              <span className="sidebar-link-icon">👤</span>
              Profile
            </button>
            <button className="sidebar-link">
              <span className="sidebar-link-icon">⚙️</span>
              Settings
            </button>
            {user?.role === 'ADMIN' && (
              <button className="sidebar-link" onClick={() => router.push('/admin')}>
                <span className="sidebar-link-icon">🔐</span>
                Admin Panel
              </button>
            )}
            <button className="logout-btn" onClick={logout}>
              <span style={{ fontSize: 13 }}>🚪</span> Sign out
            </button>
          </aside>

          {/* ── Main Content ── */}
          <div className="home-content">

            {/* ── Page Header ── */}
            <div className="page-header">
              <div className="page-header-left">
                <div className="page-greeting">{getGreeting()} 👋</div>
                <div className="page-title">
                  Welcome back,{' '}
                  <span className="highlight">
                    {user?.name?.split(' ')[0] || 'Student'}!
                  </span>
                </div>
                <div className="hero-badges">
                  <div className="hero-badge" style={{
                    color: getLevelColor(user?.level),
                    borderColor: getLevelColor(user?.level) + '40',
                    background: getLevelColor(user?.level) + '10',
                  }}>
                    <div className="hero-badge-dot" style={{ background: getLevelColor(user?.level) }} />
                    Level {user?.level || 1} · {getLevelLabel(user?.level || 1)}
                  </div>
                  {user?.streak > 0 && (
                    <div className="hero-badge" style={{
                      color: '#fb923c',
                      borderColor: 'rgba(251,146,60,0.3)',
                      background: 'rgba(251,146,60,0.08)',
                    }}>
                      🔥 {user.streak} day streak
                    </div>
                  )}
                </div>
              </div>
              <div className="page-header-actions">
                <button className="btn-secondary-sm" onClick={() => router.push('/mock/history')}>
                  📊 View Results
                </button>
                <button className="btn-primary-sm" onClick={() => router.push('/mock/select')}>
                  🚀 Start Mock
                </button>
              </div>
            </div>

            {/* ── Stats Grid ── */}
            <div className="stats-grid">
              {stats.map((s, i) => (
                <div className="stat-card" key={i}>
                  <div className="stat-top">
                    <span className="stat-label">{s.label}</span>
                    <div className="stat-icon-wrap" style={{ background: s.bg, borderColor: s.border }}>
                      {s.icon}
                    </div>
                  </div>
                  <div className="stat-value" style={{ color: s.color }}>
                    {loading ? <div className="skeleton" style={{ width: 56, height: 26 }} /> : s.value}
                  </div>
                </div>
              ))}
            </div>

            {/* ── Level Progress ── */}
            <div className="section-card" style={{ marginBottom: 20 }}>
              <div className="section-card-header">
                <div className="section-card-title">
                  ⚡ Level Progress
                </div>
                <div className="level-label" style={{
                  color: getLevelColor(user?.level),
                  borderColor: getLevelColor(user?.level) + '40',
                }}>
                  {getLevelLabel(user?.level || 1)}
                </div>
              </div>
              <div className="section-card-body">
                <div className="level-bar-bg">
                  <div className="level-bar-fill" style={{
                    width: `${((user?.level || 1) / 10) * 100}%`,
                    background: `linear-gradient(90deg, ${getLevelColor(user?.level)}, ${getLevelColor(user?.level)}aa)`,
                  }} />
                </div>
                <div className="level-bar-labels">
                  <span>Level {user?.level || 1}</span>
                  <span>Level 10</span>
                </div>
              </div>
            </div>

            {/* ── Motivation Card ── */}
            <div className="motivation-card">
              <div className="motivation-icon">🎯</div>
              <div>
                <div className="motivation-text">
                  {user?.streak > 0
                    ? `${user.streak} days strong! Keep it up!`
                    : 'Start your first mock today!'}
                </div>
                <div className="motivation-sub">Consistency beats talent every time.</div>
              </div>
            </div>

            {/* ── Two-column: Quick Actions + Weak Areas ── */}
            <div className="two-col">

              {/* Quick Actions */}
              <div className="section-card">
                <div className="section-card-header">
                  <div className="section-card-title">⚡ Quick Actions</div>
                </div>
                <div className="section-card-body">
                  <div className="actions-grid">
                    {quickActions
                      .filter(a => !a.adminOnly || user?.role === 'ADMIN')
                      .map((a, i) => (
                        <button
                          key={i}
                          className={`action-btn ${a.primary ? 'primary' : ''}`}
                          onClick={() => router.push(a.path)}
                        >
                          <span className="action-icon">{a.icon}</span>
                          {a.label}
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {/* Weak Areas */}
              <div className="section-card">
                <div className="section-card-header">
                  <div className="section-card-title">⚠️ Weak Areas</div>
                  <button className="section-link">View all →</button>
                </div>
                <div className="section-card-body">
                  {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[1, 2].map(i => (
                        <div key={i} className="skeleton" style={{ height: 56 }} />
                      ))}
                    </div>
                  ) : weakAreas.length > 0 ? (
                    <div>
                      {weakAreas.map((w, i) => (
                        <div className="weak-item" key={i}>
                          <div className="weak-icon">⚠️</div>
                          <div className="weak-info">
                            <div className="weak-subject">{w.subject}</div>
                            <div className="weak-topic">{w.topic}</div>
                            <div className="weak-bar-bg">
                              <div className="weak-bar-fill" style={{ width: `${w.accuracyPercentage}%` }} />
                            </div>
                          </div>
                          <div className="weak-acc">{Math.round(w.accuracyPercentage)}%</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">✅</div>
                      No weak areas yet — take a mock test first!
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* ── Recent Mocks ── */}
            <div className="section-card">
              <div className="section-card-header">
                <div className="section-card-title">📋 Recent Mocks</div>
                <button className="section-link" onClick={() => router.push('/mock/history')}>
                  View all →
                </button>
              </div>
              <div className="section-card-body">
                {loading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[1, 2].map(i => (
                      <div key={i} className="skeleton" style={{ height: 64 }} />
                    ))}
                  </div>
                ) : recentMocks.length > 0 ? (
                  <div>
                    {recentMocks.map((m, i) => {
                      const acc = Math.round(m.accuracyPercentage || 0);
                      const color = acc >= 75 ? '#34d399' : acc >= 50 ? '#fbbf24' : '#ef4444';
                      return (
                        <div className="mock-item" key={i}
                          onClick={() => router.push(`/mock/${m.id}/result`)}>
                          <div className="mock-score-ring"
                            style={{ color, borderColor: color + '40' }}>
                            {acc}%
                          </div>
                          <div className="mock-info">
                            <div className="mock-exam">{m.examType?.replace(/_/g, ' ')}</div>
                            <div className="mock-meta">
                              <span className="mock-meta-item">📝 {m.totalQuestions} Qs</span>
                              <span className="mock-meta-item">✅ {m.correct} correct</span>
                              <span className="mock-meta-item">🕐 {formatTime(m.startTime)}</span>
                            </div>
                          </div>
                          <div className="mock-chevron">›</div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">📝</div>
                    No mocks taken yet. Start your first mock!
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function HomePageWrapper() {
  return (
    <ProtectedRoute>
      <HomePage />
    </ProtectedRoute>
  );
}