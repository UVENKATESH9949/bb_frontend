import { AuthProvider } from '../context/AuthContext';
import '../styles/globals.css';
import '../styles/responsive.css';
import '../styles/quiz.css';
import '../components/questions/codepage/CodePage.css';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Component {...pageProps} />
    </AuthProvider>
  );
}