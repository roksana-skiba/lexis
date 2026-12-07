import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const API = import.meta.env.DEV ? 'api' : '/~23_skiba/lexis/api';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API}/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Nieprawidłowy email lub hasło.');
        setLoading(false);
        return;
      }

      // Zaloguj użytkownika danymi z bazy
      login({ ...data.user });
      navigate('/dashboard');

    } catch {
      setError('Błąd połączenia z serwerem. Spróbuj ponownie.');
    }

    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', background: 'var(--bg-primary)',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: 'linear-gradient(135deg, #2d6a4f, #52b788)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-serif)', fontSize: 18, color: 'white', fontWeight: 700,
            }}>L</div>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>Lexis</span>
          </Link>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, marginBottom: 8 }}>Witaj z powrotem</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Zaloguj się, aby kontynuować naukę</p>
        </div>

        <form onSubmit={handleSubmit} style={{
          padding: '32px', borderRadius: 20,
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          {error && (
            <div style={{
              padding: '12px 16px', borderRadius: 10, fontSize: 13,
              background: 'rgba(224,91,91,0.08)', border: '1px solid rgba(224,91,91,0.2)',
              color: '#e05b5b',
            }}>
              {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>
              Email
            </label>
            <input
              type="email" required autoComplete="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--border-hover)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                Hasło
              </label>
            </div>
            <input
              type="password" required autoComplete="current-password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--border-hover)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={form.remember}
              onChange={e => setForm(f => ({ ...f, remember: e.target.checked }))}
              style={{ accentColor: 'var(--green-bright)' }}
            />
            Zapamiętaj mnie
          </label>

          <button type="submit" disabled={loading} style={{
            padding: '14px', borderRadius: 10, fontWeight: 500, fontSize: 15,
            background: loading ? 'var(--green-accent)' : 'var(--green-primary)',
            color: 'white', cursor: loading ? 'not-allowed' : 'pointer',
            border: 'none', fontFamily: 'inherit', transition: 'all 0.2s',
            marginTop: 8,
          }}>
            {loading ? 'Logowanie...' : 'Zaloguj się'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
            Nie masz konta?{' '}
            <Link to="/register" style={{ color: 'var(--green-bright)' }}>Zarejestruj się</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '12px 16px', borderRadius: 10, fontSize: 14,
  background: 'var(--bg-card)', border: '1px solid var(--border)',
  color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.2s',
  fontFamily: 'inherit',
};
