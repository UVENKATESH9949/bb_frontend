// pages/admin/analytics.js
// Analytics — Phase 1 placeholder; grows when backend adds stats endpoint

import AdminLayout from '../../components/admin/AdminLayout';
import styles from '../../styles/admin/Analytics.module.css';

export default function AnalyticsPage() {
  return (
    <AdminLayout title="Analytics">
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>Analytics</h2>
        <p className={styles.pageSub}>Platform-wide usage insights</p>
      </div>

      <div className={styles.noticeBanner}>
        <div className={styles.noticeTitle}>📊 Phase 2 Feature</div>
        <div className={styles.noticeBody}>
          Analytics require your backend to expose aggregate data endpoints.
          Once you add these to AdminController, this page will show real charts.
        </div>
      </div>

      <div className={styles.placeholderGrid}>
        {[
          { icon: '📈', title: 'Daily Mock Attempts', desc: 'Line chart of mocks started per day', endpoint: 'GET /api/admin/analytics/daily-mocks' },
          { icon: '🎯', title: 'Accuracy Distribution', desc: 'Histogram of user accuracy across platform', endpoint: 'GET /api/admin/analytics/accuracy-dist' },
          { icon: '❓', title: 'Question Usage', desc: 'Most and least attempted questions', endpoint: 'GET /api/admin/analytics/question-usage' },
          { icon: '🏆', title: 'Top Users', desc: 'Leaderboard by streak, level, accuracy', endpoint: 'GET /api/admin/analytics/top-users' },
          { icon: '📚', title: 'Questions by Exam', desc: 'Count of questions per exam type', endpoint: 'GET /api/admin/analytics/questions-by-exam' },
          { icon: '⚡', title: 'Weak Areas Summary', desc: 'Most common weak areas platform-wide', endpoint: 'GET /api/admin/analytics/weak-areas' },
        ].map((p, i) => (
          <div key={i} className={styles.placeholderCard}>
            <span className={styles.pIcon}>{p.icon}</span>
            <div className={styles.pTitle}>{p.title}</div>
            <div className={styles.pDesc}>{p.desc}</div>
            <code className={styles.pEndpoint}>{p.endpoint}</code>
            <span className={styles.pendingBadge}>⏳ Pending Backend</span>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}