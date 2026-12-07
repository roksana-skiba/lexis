import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useProgress } from '../hooks/useProgress';
import { LEVELS } from '../data/words';

const levels = Object.keys(LEVELS);

// SVG ikony ze strony głównej (spójne z motywem)
function IconXP() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="143 115 98 154" width="28" height="36">
      <path fill="var(--green-bright)" d="M179.449 115.395c-.492.144-.938.488-1.16.906-.32.641-8.676 20.551-16.246 38.766-1.973 4.719-6.875 16.445-10.871 26.031-4.512 10.789-7.297 17.723-7.297 18.211 0 1.551-1.156 1.477 21.598 1.598l20.754.125-1.699 3.195c-3.746 6.906-8.039 15.066-26.969 51.004-1.308 2.508-3.328 6.27-4.465 8.383-1.133 2.09-2.07 4.004-2.07 4.226 0 .223.273.59.617.813.567.367.668.367 1.184.023.863-.566 86.972-86.793 87.34-87.457.543-.984.418-2.308-.297-3.144l-.641-.762h-20.434c-11.242 0-20.437-.05-20.437-.102 0-.195 24.555-39.18 33.059-52.527 2.808-4.398 4.66-7.547 4.66-7.891 0-.344-.223-.809-.52-1.082-.491-.442-1.355-.465-27.929-.516-16.516-.023-27.708.051-28.177.199z"/>
    </svg>
  );
}

function IconCheck() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#74c69d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function IconQuiz() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#e8a838" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="9" y1="13" x2="15" y2="13"/>
      <line x1="9" y1="17" x2="12" y2="17"/>
    </svg>
  );
}

function IconStreak() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#e05b5b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2c0 6-6 8-6 14a6 6 0 0 0 12 0c0-6-6-8-6-14z"/>
      <path d="M12 12c0 3-2 4-2 6a2 2 0 0 0 4 0c0-2-2-3-2-6z" fill="#e05b5b" stroke="none"/>
    </svg>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { progress, resetProgress } = useProgress();

  if (!user) return <Navigate to="/login" replace />;

  const totalKnown = Object.keys(progress.knownWords).length;
  const recentQuizzes = progress.quizResults.slice(0, 5);

  const stats = [
    { label: 'Zdobyte XP',      value: progress.xp,                  Icon: IconXP,     color: 'var(--green-bright)' },
    { label: 'Znane słówka',    value: totalKnown,                    Icon: IconCheck,  color: '#74c69d' },
    { label: 'Quizy ukończone', value: progress.quizResults.length,   Icon: IconQuiz,   color: '#e8a838' },
    { label: 'Streak dni',      value: progress.streak ?? 0,          Icon: IconStreak, color: '#e05b5b' },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingTop: 64, background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border)', padding: '32px 24px', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 12,
              background: 'linear-gradient(135deg, var(--green-primary), var(--green-bright))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-serif)', color: 'white',
            }}>
              {user.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
                Cześć, {user.name}! 👋
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
                {user.email} · {progress.xp} XP
              </p>
            </div>
          </div>
          <button onClick={logout} style={{
            padding: '8px 16px', borderRadius: 8, fontSize: 13,
            background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)',
            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
          }}>
            Wyloguj
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* Stats grid — ikony SVG jak na stronie głównej */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 40 }}>
          {stats.map(({ label, value, Icon, color }) => (
            <div key={label} style={{
              padding: '28px 24px', borderRadius: 16, textAlign: 'center',
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <Icon />
              </div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Level progress */}
        <div style={{ padding: '28px', borderRadius: 16, marginBottom: 32, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, marginBottom: 20 }}>Postęp poziomów</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {levels.map(lvl => {
              const wordCount = LEVELS[lvl].wordCount ?? 0;
              const known = Object.keys(progress.knownWords).filter(k => k.startsWith(`${lvl}_`)).length;
              const pct = wordCount ? Math.round((known / wordCount) * 100) : 0;
              return (
                <div key={lvl} style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                    background: pct > 0 ? 'var(--green-primary)' : 'var(--bg-card)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700,
                    color: pct > 0 ? 'white' : 'var(--text-muted)',
                  }}>{lvl}</div>
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{LEVELS[lvl].label}</span>
                      <span style={{ color: 'var(--green-bright)' }}>{known}/{wordCount} słów</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: 'var(--green-bright)', width: `${pct}%`, borderRadius: 3, transition: 'width 0.5s' }} />
                    </div>
                  </div>
                  <Link to={`/levels/${lvl.toLowerCase()}`} style={{
                    padding: '6px 12px', borderRadius: 6, fontSize: 12,
                    background: 'none', border: '1px solid var(--border)',
                    color: 'var(--text-secondary)', transition: 'all 0.2s', flexShrink: 0,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--green-bright)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  >
                    Ucz się →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent quizzes */}
        {recentQuizzes.length > 0 && (
          <div style={{ padding: '28px', borderRadius: 16, marginBottom: 32, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, marginBottom: 20 }}>Ostatnie quizy</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentQuizzes.map((q, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 16px', borderRadius: 10,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  flexWrap: 'wrap', gap: 8,
                }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>
                      Poziom {q.level}{q.category ? ` — ${q.category}` : ''}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: 13, marginLeft: 12 }}>
                      {new Date(q.date).toLocaleDateString('pl')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{q.correct}/{q.total}</span>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20,
                      background: q.pct >= 80 ? 'rgba(82,183,136,0.1)' : q.pct >= 60 ? 'rgba(232,168,56,0.1)' : 'rgba(224,91,91,0.1)',
                      color: q.pct >= 80 ? 'var(--green-bright)' : q.pct >= 60 ? '#e8a838' : '#e05b5b',
                      fontWeight: 600, fontSize: 12,
                    }}>
                      {q.pct}%
                    </span>
                    <span style={{ color: 'var(--green-bright)', fontSize: 12 }}>+{q.xpEarned} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          {levels.slice(0, 3).map(lvl => (
            <Link key={lvl} to={`/levels/${lvl.toLowerCase()}`} style={{
              padding: '24px', borderRadius: 16, display: 'block',
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              transition: 'all 0.25s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: 'var(--green-bright)', marginBottom: 8 }}>{lvl}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{LEVELS[lvl].description}</div>
              <div style={{ fontSize: 12, color: 'var(--green-bright)', display: 'flex', alignItems: 'center', gap: 4 }}>
                Ucz się <span>→</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Danger zone */}
        <div style={{ marginTop: 48, paddingTop: 32, borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <button
            onClick={() => { if (window.confirm('Czy na pewno chcesz zresetować cały postęp?')) resetProgress(); }}
            style={{
              padding: '10px 20px', borderRadius: 8, fontSize: 13,
              background: 'none', border: '1px solid rgba(224,91,91,0.3)', color: '#e05b5b',
              cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
            }}
          >
            Resetuj postęp
          </button>
        </div>
      </div>
    </div>
  );
}