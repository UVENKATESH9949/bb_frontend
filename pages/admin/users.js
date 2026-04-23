// pages/admin/users.js
// User Management — list users, view details, force logout
// NOTE: GET /api/admin/users does NOT exist yet in your backend.
// This page shows a clear notice and the force-logout button works immediately.

import { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { getUsers, forceLogoutUser } from '../../services/adminService';
import styles from '../../styles/admin/Users.module.css';

export default function UsersPage() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError]     = useState(null);

  const fetchUsers = async (p = 0, q = search) => {
    setLoading(true); setError(null);
    try {
      const res = await getUsers({ page: p, size: 20, search: q });
      setUsers(res.data?.data?.content || []);
      setTotalPages(res.data?.data?.totalPages || 0);
      setSearched(true);
    } catch (err) {
      // 404 means endpoint not built yet
      if (err.response?.status === 404) {
        setError('ENDPOINT_MISSING');
      } else {
        setError(err.response?.data?.message || 'Failed to load users');
      }
      setSearched(true);
    } finally { setLoading(false); }
  };

  const handleForceLogout = async (userId, name) => {
    if (!confirm(`Force logout ${name}? Their current session will be terminated.`)) return;
    try {
      await forceLogoutUser(userId);
      alert(`✅ ${name} has been logged out`);
    } catch (err) {
      alert('Force logout failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <AdminLayout title="User Management">
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>User Management</h2>
          <p className={styles.pageSub}>View users, check progress, force logout sessions</p>
        </div>
      </div>

      {/* Backend Notice */}
      <div className={styles.noticeBanner}>
        <div className={styles.noticeTitle}>🛠️ Backend Enhancement Required</div>
        <div className={styles.noticeBody}>
          <p>To list users, add these endpoints to your <code>AdminController</code>:</p>
          <pre className={styles.noticeCode}>{`// GET /api/admin/users?page=0&size=20&search=email
@GetMapping("/users")
public ResponseEntity<ApiResponse<?>> getUsers(
    @RequestParam(defaultValue="0") int page,
    @RequestParam(defaultValue="20") int size,
    @RequestParam(required=false) String search) {
  Page<UserSummaryResponse> users = userService.getAllUsers(page, size, search);
  return ResponseEntity.ok(new ApiResponse<>(true, "Users", users, 200));
}

// GET /api/admin/users/{id}  — user detail with mock history + level history
@GetMapping("/users/{userId}")
public ResponseEntity<ApiResponse<?>> getUserById(@PathVariable Long userId) { ... }`}</pre>
          <p style={{marginTop:8}}>✅ <strong>Force Logout</strong> already works via <code>DELETE /api/admin/users/{'{userId}'}/session</code></p>
        </div>
      </div>

      {/* Search (works once backend is ready) */}
      <div className={styles.searchRow}>
        <input className={styles.searchInput}
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by email or name…"
          onKeyDown={e => e.key === 'Enter' && fetchUsers(0)} />
        <button className={styles.searchBtn} onClick={() => fetchUsers(0)}>
          🔍 Search
        </button>
      </div>

      {/* Results */}
      {loading && <div className={styles.loadingState}>Loading users…</div>}

      {error === 'ENDPOINT_MISSING' && (
        <div className={styles.endpointMissing}>
          <div className={styles.missingIcon}>🔌</div>
          <div className={styles.missingTitle}>Endpoint not found (404)</div>
          <div className={styles.missingSub}>
            Add <code>GET /api/admin/users</code> to your AdminController first,
            then this page will populate automatically.
          </div>
        </div>
      )}

      {error && error !== 'ENDPOINT_MISSING' && (
        <div className={styles.errorBox}>⚠️ {error}</div>
      )}

      {searched && !loading && !error && users.length === 0 && (
        <div className={styles.emptyState}>No users found</div>
      )}

      {users.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th>
                <th>Level</th><th>Streak</th><th>Role</th>
                <th>Verified</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className={styles.userRow}>
                  <td className={styles.idCell}>#{u.id}</td>
                  <td className={styles.nameCell}>{u.name}</td>
                  <td className={styles.emailCell}>{u.email}</td>
                  <td><span className={styles.levelBadge}>L{u.currentLevel || 1}</span></td>
                  <td><span className={styles.streakBadge}>🔥 {u.currentStreak || 0}</span></td>
                  <td><span className={`${styles.roleBadge} ${u.role === 'ADMIN' ? styles.roleAdmin : ''}`}>{u.role}</span></td>
                  <td>{u.isEmailVerified ? '✅' : '❌'}</td>
                  <td>
                    <button className={styles.forceLogoutBtn}
                      onClick={() => handleForceLogout(u.id, u.name)}>
                      🚪 Force Logout
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}