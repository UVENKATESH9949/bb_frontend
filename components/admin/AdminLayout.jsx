// components/admin/AdminLayout.jsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { adminLogout } from '../../services/adminService';
import styles from './AdminLayout.module.css';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  {
    section: 'OVERVIEW',
    links: [
      { href: '/admin',           icon: '⚡', label: 'Dashboard' },
    ],
  },
  {
    section: 'CONTENT',
    links: [
      { href: '/admin/questions',  icon: '❓', label: 'Questions' },
      { href: '/admin/import',     icon: '📥', label: 'Bulk Import' },
      { href: '/admin/patterns',   icon: '📋', label: 'Exam Patterns' },
      { href: '/admin/upload',     icon: '🖼️',  label: 'File Upload' },
    ],
  },
  {
    section: 'USERS',
    links: [
      { href: '/admin/users',      icon: '👤', label: 'User Management' },
    ],
  },
  {
    section: 'ANALYTICS',
    links: [
      { href: '/admin/analytics',  icon: '📊', label: 'Analytics' },
    ],
  },
];

export default function AdminLayout({ children, title = 'Admin Panel' }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/auth/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      router.replace('/home');
    }
  }, [loading, router, user]);

  const isActive = (href) => {
    if (href === '/admin') return router.pathname === '/admin';
    return router.pathname.startsWith(href);
  };

  const closeSidebarOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await adminLogout();
    } catch (_) {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/auth/login');
  };

  if (loading || !user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className={styles.shell}>
      <button
        className={styles.mobileToggle}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        title="Toggle menu"
        aria-label="Toggle menu"
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {/* ── Sidebar ── */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>
        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.brandIcon}>⚡</span>
          {sidebarOpen && (
            <div className={styles.brandText}>
              <span className={styles.brandName}>BrainBlitz</span>
              <span className={styles.brandSub}>Admin Portal</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          {NAV_ITEMS.map((section) => (
            <div key={section.section} className={styles.navSection}>
              {sidebarOpen && (
                <span className={styles.navSectionLabel}>{section.section}</span>
              )}
              {section.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${styles.navLink} ${isActive(link.href) ? styles.navLinkActive : ''}`}
                  onClick={closeSidebarOnMobile}
                >
                  <span className={styles.navIcon}>{link.icon}</span>
                  {sidebarOpen && <span className={styles.navLabel}>{link.label}</span>}
                  {isActive(link.href) && <span className={styles.activeDot} />}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Logout */}
        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <span>🚪</span>
          {sidebarOpen && <span>{loggingOut ? 'Logging out…' : 'Logout'}</span>}
        </button>
      </aside>

      {/* ── Main ── */}
      <div className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              className={styles.toggleBtn}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle sidebar"
            >
              {sidebarOpen ? '◀' : '▶'}
            </button>
            <h1 className={styles.pageTitle}>{title}</h1>
          </div>
          <div className={styles.topbarRight}>
            <span className={styles.adminBadge}>🔐 Admin</span>
            <span className={styles.phase}>Phase 1</span>
          </div>
        </header>

        {/* Page content */}
        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}
