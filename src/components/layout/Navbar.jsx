import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const levelLabels = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper Int.', C1: 'Advanced', C2: 'Mastery' };

function LexisLogo() {
  return (
    <svg width="110" height="36" viewBox="0 0 110 36" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ color: 'var(--text-primary)' }}>
      <rect x="0" y="6" width="28" height="24" rx="5" fill="#2d6a4f"/>
      <line x1="14" y1="8" x2="14" y2="28" stroke="#52b788" strokeWidth="1.2"/>
      <line x1="4" y1="13" x2="12" y2="13" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
      <line x1="4" y1="17" x2="12" y2="17" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
      <line x1="4" y1="21" x2="12" y2="21" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
      <line x1="16" y1="13" x2="24" y2="13" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
      <line x1="16" y1="17" x2="24" y2="17" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
      <line x1="16" y1="21" x2="24" y2="21" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>
      <circle cx="23" cy="9" r="4" fill="#52b788"/>
      <path d="M23 13 Q25 9 23 6 Q21 9 23 13Z" fill="#2d6a4f"/>
      <text x="36" y="25" fontFamily="'DM Serif Display', Georgia, serif" fontSize="22" fill="currentColor" letterSpacing="0.5">Lexis</text>
    </svg>
  );
}

export default function Navbar() {
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileLevelsOpen, setMobileLevelsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(false);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // scrolled: tło po lekkim przewinięciu; overHero: navbar wciąż leży nad sekcją hero
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 20);
      const hero = document.querySelector('.hero-video-section');
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > 64);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [location.pathname]);

  // Close desktop dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setLevelsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close everything on route change
  useEffect(() => {
    setMobileOpen(false);
    setLevelsOpen(false);
    setMobileLevelsOpen(false);
  }, [location]);

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleHashLink = (id) => {
    setMobileOpen(false);
    // Na podstronie najpierw wracamy na stronę główną, potem przewijamy
    const onHome = location.pathname === '/';
    if (!onHome) navigate('/');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, onHome ? 100 : 350);
  };

  return (
    <>
      <style>{`
        .nav-desktop-links {
          display: flex;
          align-items: center;
          gap: 32px;
          font-size: 14px;
        }
        .nav-desktop-auth {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .nav-hamburger {
          display: none;
          width: 38px;
          height: 38px;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          flex-direction: column;
          gap: 5px;
          transition: all 0.2s;
        }
        .nav-hamburger:hover {
          border-color: var(--border-hover);
          color: var(--green-bright);
        }
        .ham-bar {
          width: 18px;
          height: 1.5px;
          background: currentColor;
          border-radius: 2px;
          transition: all 0.3s;
          transform-origin: center;
        }
        .ham-open .ham-bar:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
        .ham-open .ham-bar:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .ham-open .ham-bar:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }

        /* Mobile drawer */
        .mobile-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 98;
          backdrop-filter: blur(4px);
        }
        .mobile-menu {
          display: none;
          position: fixed;
          top: 0;
          right: 0;
          height: 100vh;
          width: min(320px, 85vw);
          background: var(--bg-secondary);
          border-left: 1px solid var(--border);
          z-index: 99;
          flex-direction: column;
          padding: 80px 24px 32px;
          gap: 4px;
          overflow-y: auto;
          transform: translateX(100%);
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .mobile-menu.open {
          transform: translateX(0);
        }

        @media (max-width: 768px) {
          .nav-desktop-links { display: none; }
          .nav-desktop-auth { display: none; }
          .nav-hamburger { display: flex; }
          .mobile-overlay { display: block; }
          .mobile-menu { display: flex; }
        }

        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 16px;
          border-radius: 10px;
          font-size: 15px;
          color: var(--text-secondary);
          transition: all 0.15s;
          cursor: pointer;
          border: none;
          background: none;
          font-family: inherit;
          width: 100%;
          text-align: left;
        }
        .mobile-nav-link:hover, .mobile-nav-link:active {
          background: var(--green-glow);
          color: var(--green-bright);
        }
        .mobile-nav-divider {
          height: 1px;
          background: var(--border);
          margin: 8px 0;
        }
        .mobile-levels-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
          padding: 8px 0 4px;
        }
        /* Nad sekcją hero navbar wygląda zawsze tak samo, niezależnie od motywu:
           nadpisujemy zmienne motywu tylko w obrębie <nav>. */
        .nav-on-hero {
          --text-primary: #ffffff;
          --text-secondary: rgba(255, 255, 255, 0.85);
          --text-muted: rgba(255, 255, 255, 0.55);
          --green-primary: #2d6a4f;
          --green-accent: #40916c;
          --green-bright: #52b788;
          --green-glow: rgba(82, 183, 136, 0.18);
          --border: rgba(255, 255, 255, 0.28);
          --border-hover: rgba(82, 183, 136, 0.55);
          --bg-card: #1c2330;
          --nav-bg: rgba(0, 0, 0, 0.85);
          --shadow-dropdown: 0 20px 40px rgba(0, 0, 0, 0.4);
        }
        @keyframes dropIn {
          from { opacity:0; transform:translateX(-50%) translateY(-8px); }
          to { opacity:1; transform:translateX(-50%) translateY(0); }
        }
      `}</style>

      <nav className={overHero ? 'nav-on-hero' : undefined} style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 100,
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: scrolled || mobileOpen ? 'var(--nav-bg)' : 'transparent',
        backdropFilter: scrolled || mobileOpen ? 'blur(20px)' : 'none',
        WebkitBackdropFilter: scrolled || mobileOpen ? 'blur(20px)' : 'none',
        borderBottom: scrolled || mobileOpen ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'all 0.3s ease',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', zIndex: 101 }}>
          <LexisLogo />
        </Link>

        {/* Desktop nav links */}
        <div className="nav-desktop-links">
          <NavLink to="/" label="Strona główna" />
          <NavLink to="/#about" label="O nas" hash />

          {/* Levels dropdown */}
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setLevelsOpen(o => !o)}
              onKeyDown={(e) => e.key === 'Escape' && setLevelsOpen(false)}
              aria-expanded={levelsOpen}
              aria-haspopup="true"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: levelsOpen ? 'var(--green-bright)' : 'var(--text-secondary)',
                fontSize: 14, fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', gap: 6,
                transition: 'color 0.2s', padding: 0,
              }}
            >
              Poziomy
              <svg width="12" height="12" viewBox="0 0 12 12" style={{ transform: levelsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              </svg>
            </button>

            {levelsOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 12px)', left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: '8px', minWidth: 180,
                boxShadow: 'var(--shadow-dropdown)',
                animation: 'dropIn 0.2s ease',
              }}>
                {levels.map(lvl => (
                  <Link key={lvl} to={`/levels/${lvl.toLowerCase()}`} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px', borderRadius: 8, fontSize: 13,
                    color: 'var(--text-secondary)', transition: 'all 0.15s', gap: 12,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--green-glow)'; e.currentTarget.style.color = 'var(--green-bright)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--green-bright)', minWidth: 24 }}>{lvl}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{levelLabels[lvl]}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink to="/pronunciation" label="Wymowa" />
          <NavLink to="/#contact" label="Kontakt" hash />
        </div>

        {/* Desktop auth + theme */}
        <div className="nav-desktop-auth">
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/dashboard" style={{
                padding: '8px 16px', borderRadius: 8, fontSize: 13,
                color: 'var(--green-bright)', border: '1px solid var(--border-hover)', transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--green-glow)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >Dashboard</Link>
              <button onClick={handleLogout} style={{
                padding: '8px 16px', borderRadius: 8, fontSize: 13,
                color: 'var(--text-secondary)', transition: 'color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
              >Wyloguj</button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ padding: '8px 16px', fontSize: 13, color: 'var(--text-secondary)', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
              >Login</Link>
              <Link to="/register" style={{
                padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 500,
                background: 'var(--green-primary)', color: 'white', transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--green-accent)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--green-primary)'}
              >Zarejestruj</Link>
            </>
          )}
        </div>

        {/* Mobile right side: theme + hamburger */}
        <div style={{ display: 'none', alignItems: 'center', gap: 8, zIndex: 101 }} className="nav-mobile-right">
          <style>{`.nav-mobile-right { display: flex !important; } @media (min-width: 769px) { .nav-mobile-right { display: none !important; } }`}</style>
          <ThemeToggle />
          <button
            className={`nav-hamburger${mobileOpen ? ' ham-open' : ''}`}
            onClick={() => setMobileOpen(o => !o)}
            aria-label={mobileOpen ? 'Zamknij menu' : 'Otwórz menu'}
          >
            <span className="ham-bar" />
            <span className="ham-bar" />
            <span className="ham-bar" />
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile drawer */}
      <div className={`mobile-menu${mobileOpen ? ' open' : ''}`} role="dialog" aria-label="Menu nawigacji">
        {/* Main links */}
        <Link to="/" className="mobile-nav-link">
          Strona główna
        </Link>
        <button className="mobile-nav-link" onClick={() => handleHashLink('about')}>
          O nas
        </button>

        {/* Levels accordion */}
        <button
          className="mobile-nav-link"
          onClick={() => setMobileLevelsOpen(o => !o)}
          style={{ justifyContent: 'space-between' }}
        >
          <span>Poziomy</span>
          <svg width="14" height="14" viewBox="0 0 14 14" style={{ transform: mobileLevelsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s', color: 'var(--text-muted)', flexShrink: 0 }}>
            <path d="M2 5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          </svg>
        </button>

        {mobileLevelsOpen && (
          <div className="mobile-levels-grid">
            {levels.map(lvl => (
              <Link key={lvl} to={`/levels/${lvl.toLowerCase()}`} style={{
                padding: '10px 12px', borderRadius: 8, fontSize: 13,
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--green-bright)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                <span style={{ fontWeight: 700, color: 'var(--green-bright)', fontSize: 12 }}>{lvl}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{levelLabels[lvl]}</span>
              </Link>
            ))}
          </div>
        )}

        <Link to="/pronunciation" className="mobile-nav-link">
          Wymowa
        </Link>

        <button className="mobile-nav-link" onClick={() => handleHashLink('contact')}>
          Kontakt
        </button>

        <div className="mobile-nav-divider" />

        {/* Auth */}
        {user ? (
          <>
            <Link to="/dashboard" className="mobile-nav-link">
              Dashboard
            </Link>
            <button className="mobile-nav-link" onClick={handleLogout}>
              Wyloguj
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="mobile-nav-link">
              Login
            </Link>
            <Link to="/register" style={{
              display: 'block', textAlign: 'center',
              padding: '13px 16px', borderRadius: 10, fontSize: 15, fontWeight: 500,
              background: 'var(--green-primary)', color: 'white',
              transition: 'all 0.2s', marginTop: 4,
            }}>
              Zarejestruj się →
            </Link>
          </>
        )}
      </div>
    </>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Przełącz na motyw jasny' : 'Przełącz na motyw ciemny';

  return (
    <button
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      style={{
        width: 38, height: 38,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 10, border: '1px solid var(--border)',
        background: 'transparent', color: 'var(--text-secondary)',
        transition: 'all 0.25s ease', position: 'relative', overflow: 'hidden',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--green-bright)'; e.currentTarget.style.background = 'var(--green-glow)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent'; }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        style={{ position: 'absolute', transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1), opacity 0.25s', transform: isDark ? 'rotate(-90deg) scale(0)' : 'rotate(0) scale(1)', opacity: isDark ? 0 : 1 }}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        style={{ position: 'absolute', transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1), opacity 0.25s', transform: isDark ? 'rotate(0) scale(1)' : 'rotate(90deg) scale(0)', opacity: isDark ? 1 : 0 }}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <span className="sr-only">{label}</span>
    </button>
  );
}

function NavLink({ to, label, hash }) {
  const location = useLocation();
  const navigate = useNavigate();
  const active = hash ? false : location.pathname === to;

  const handleClick = (e) => {
    if (hash) {
      e.preventDefault();
      const id = to.split('#')[1];
      const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      // Na podstronie najpierw wracamy na stronę główną, potem przewijamy
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(scroll, 350);
      } else {
        scroll();
      }
    }
  };

  return (
    <Link to={to} onClick={handleClick} style={{
      fontSize: 14,
      color: active ? 'var(--green-bright)' : 'var(--text-secondary)',
      transition: 'color 0.2s', position: 'relative',
    }}
    onMouseEnter={e => !active && (e.currentTarget.style.color = 'var(--text-primary)')}
    onMouseLeave={e => !active && (e.currentTarget.style.color = 'var(--text-secondary)')}
    >
      {label}
      {active && (
        <span style={{
          position: 'absolute', bottom: -4, left: 0, right: 0,
          height: 1, background: 'var(--green-bright)', borderRadius: 1,
        }} />
      )}
    </Link>
  );
}