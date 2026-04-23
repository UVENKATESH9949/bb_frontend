import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // Not logged in → go to login
    if (!user) {
      router.replace('/auth/login');
      return;
    }

    // Admin only route but user is not admin
    if (adminOnly && user.role !== 'ADMIN') {
      router.replace('/home');
      return;
    }

  }, [user, loading]);

  // Show nothing while checking auth
  if (loading) return (
    <div style={{
      minHeight: '100vh',
      background: '#06090f',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#60a5fa',
      fontFamily: 'sans-serif',
      fontSize: '14px'
    }}>
      Loading...
    </div>
  );

  // Not logged in — show nothing while redirecting
  if (!user) return null;

  // Admin check failed
  if (adminOnly && user.role !== 'ADMIN') return null;

  return children;
};

export default ProtectedRoute;