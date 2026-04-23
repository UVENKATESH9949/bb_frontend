import { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { getDashboardStats } from '../../services/adminService';
import styles from '../../styles/admin/Dashboard.module.css';
import { Users, Brain, BarChart3, Activity } from "lucide-react";
import { PlusCircle, UploadCloud, FileDown, LayoutList, } from "lucide-react";

function StatCard({ icon, label, value, sub, accent, loading }) {
  return (
    <div className={styles.statCard} style={{ '--accent': accent }}>
      <div className={styles.statIcon}>{icon}</div>
      <div className={styles.statBody}>
        <div className={styles.statValue}>
          {loading ? <span className={styles.skeleton}>--</span> : (value ?? '-')}
        </div>
        <div className={styles.statLabel}>{label}</div>
        {sub && <div className={styles.statSub}>{sub}</div>}
      </div>
      <div className={styles.statGlow} />
    </div>
  );
}

function ActionCard({ icon, label, desc, href }) {
  return (
    <a href={href} className={styles.actionCard}>
      <span className={styles.actionIcon}>{icon}</span>
      <div>
        <div className={styles.actionLabel}>{label}</div>
        <div className={styles.actionDesc}>{desc}</div>
      </div>
      <span className={styles.actionArrow}>-&gt;</span>
    </a>
  );
}

function NoticeBanner({ items }) {
  if (!items?.length) return null;

  return (
    <div className={styles.noticeBanner}>
      <span className={styles.noticeIcon}>!</span>
      <div className={styles.noticeList}>
        {items.map((item, index) => (
          <span key={index} className={styles.noticeItem}>{item}</span>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading || !user || user.role !== 'ADMIN') return;

    getDashboardStats()
      .then((res) => {
        setStats(res.data?.data || null);
      })
      .catch((err) => {
        setError(
          err.response?.status === 403
            ? 'Admin access is required to view dashboard stats.'
            : 'Could not load dashboard stats. Check if backend is running.'
        );
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, [authLoading, user]);

  const notices = error ? [error] : [];

  return (
    <AdminLayout title="Dashboard">
      <NoticeBanner items={notices} />

      <div className={styles.welcomeRow}>
        <div>
          <h2 className={styles.welcomeTitle}>Welcome back, Admin</h2>
          <p className={styles.welcomeSub}>
            BrainBlitz Platform | Phase 1 | Admin control center
          </p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <StatCard
          icon={<Users size={24} />}
          label="Total Users"
          accent="#6366f1"
          value={stats?.totalUsers ?? '-'}
          sub={stats?.newUsersToday != null ? `+${stats.newUsersToday} today` : 'Waiting for backend data'}
          loading={loading}
        />
        <StatCard
          icon={<Brain size={24} />}
          label="Total Questions"
          accent="#22c55e"
          value={stats?.totalQuestions ?? '-'}
          sub={stats?.activeQuestions != null ? `${stats.activeQuestions} active` : 'Waiting for backend data'}
          loading={loading}
        />
        <StatCard
          icon={<BarChart3 size={24} />}
          label="Mocks Today"
          accent="#f59e0b"
          value={stats?.totalMocksToday ?? '-'}
          sub={stats?.totalMocksAllTime != null ? `${stats.totalMocksAllTime} all time` : 'Waiting for backend data'}
          loading={loading}
        />
        <StatCard
          icon={<Activity size={24} />}
          label="Avg Accuracy"
          accent="#ec4899"
          value={stats?.avgAccuracy != null ? `${stats.avgAccuracy.toFixed(1)}%` : '-'}
          sub="Platform-wide"
          loading={loading}
        />
        <StatCard
          icon={<Users size={24} />}
          label="Active Users"
          accent="#f97316"
          value={stats?.activeUsersWeek ?? '-'}
          sub="Last 7 days"
          loading={loading}
        />
        <StatCard
          icon={<Brain size={24} />}
          label="AI Questions"
          accent="#8b5cf6"
          value={stats?.aiGeneratedCount ?? '-'}
          sub="AI-generated"
          loading={loading}
        />
      </div>

      <div className={styles.twoCol}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Quick Actions</h3>
          </div>
          <div className={styles.actionList}>
            <ActionCard
              icon={<PlusCircle size={18} />}
              label="Add Question"
              desc="Create a new question"
              href="/admin/questions/new"
            />

            <ActionCard
              icon={<FileDown size={18} />}
              label="Bulk Import"
              desc="Upload JSON or CSV"
              href="/admin/import"
            />

            <ActionCard
              icon={<LayoutList size={18} />}
              label="Exam Patterns"
              desc="Manage exam patterns"
              href="/admin/patterns"
            />

            <ActionCard
              icon={<UploadCloud size={18} />}
              label="Upload Files"
              desc="Upload images and audio"
              href="/admin/upload"
            />

            <ActionCard
              icon={<Users size={18} />}
              label="Manage Users"
              desc="Review and manage users"
              href="/admin/users"
            />
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Build Progress</h3>
          </div>
          <div className={styles.phaseList}>
            {[
              { phase: 'Phase 1', label: 'Core auth, backend, questions, mocks', done: true },
              { phase: 'Phase 2', label: 'Admin panel and management tools', done: false, current: true },
              { phase: 'Phase 3', label: 'Code execution and Google OAuth', done: false },
              { phase: 'Phase 4', label: 'AI generation and evaluation', done: false },
              { phase: 'Phase 5', label: 'Polish and deployment', done: false },
            ].map((phase) => (
              <div
                key={phase.phase}
                className={`${styles.phaseItem} ${phase.done ? styles.phaseDone : ''} ${phase.current ? styles.phaseCurrent : ''}`}
              >
                <span className={styles.phaseIcon}>
                  {phase.done ? 'Done' : phase.current ? 'Now' : 'Next'}
                </span>
                <div>
                  <div className={styles.phaseLabel}>{phase.phase}</div>
                  <div className={styles.phaseDesc}>{phase.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
