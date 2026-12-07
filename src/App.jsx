import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import Navbar from './components/layout/Navbar';
import HomePage from './pages/HomePage';
import LevelPage from './pages/LevelPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PronunciationPage from './pages/PronunciationPage';


export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pronunciation" element={<PronunciationPage />} />
            <Route path="/levels/:level" element={<LevelPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={
              <div style={{ textAlign: 'center', padding: '120px 24px' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 80, color: 'var(--green-bright)', marginBottom: 16 }}>404</div>
                <a href="/" style={{ color: 'var(--text-secondary)' }}>← Wróć na stronę główną</a>
              </div>
            } />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
