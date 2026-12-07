import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const API = import.meta.env.DEV ? 'api' : '/~23_skiba/lexis/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Hasła nie są zgodne.'); return; }
    if (form.password.length < 6) { setError('Hasło musi mieć min. 6 znaków.'); return; }
    setLoading(true);

    try {
      const res = await fetch(`${API}/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Błąd rejestracji');
        setLoading(false);
        return;
      }

      // Zaloguj użytkownika po rejestracji
      login({ ...data.user });
      navigate('/dashboard');

    } catch {
      setError('Błąd połączenia z serwerem');
    }

    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', background: 'var(--bg-primary)',
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, marginBottom: 8 }}>Dołącz do Lexis</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Stwórz konto i zacznij naukę już teraz</p>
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

          {[
            { key: 'name', label: 'Imię', type: 'text', auto: 'name' },
            { key: 'email', label: 'Email', type: 'email', auto: 'email' },
            { key: 'password', label: 'Hasło', type: 'password', auto: 'new-password' },
            { key: 'confirm', label: 'Potwierdź hasło', type: 'password', auto: 'new-password' },
          ].map(({ key, label, type, auto }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>
                {label}
              </label>
              <input
                type={type} required autoComplete={auto}
                value={form[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: 10, fontSize: 14,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.2s',
                  fontFamily: 'inherit',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--border-hover)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}

          <button type="submit" disabled={loading} style={{
            padding: '14px', borderRadius: 10, fontWeight: 500, fontSize: 15,
            background: 'var(--green-primary)', color: 'white',
            cursor: loading ? 'not-allowed' : 'pointer',
            border: 'none', fontFamily: 'inherit', transition: 'all 0.2s', marginTop: 8,
          }}>
            {loading ? 'Tworzenie konta...' : 'Stwórz konto'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
            Masz już konto?{' '}
            <Link to="/login" style={{ color: 'var(--green-bright)' }}>Zaloguj się</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
