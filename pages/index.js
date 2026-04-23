import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (user) {
      if (user.role === 'ADMIN') router.replace('/admin');
      else router.replace('/home');
    } else {
      router.replace('/auth/login');
    }
  }, [user, loading]);

  return (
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
}