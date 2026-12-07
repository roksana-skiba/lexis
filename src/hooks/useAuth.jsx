// src/hooks/useAuth.jsx
import { useState, useEffect, createContext, useContext } from 'react';

const AuthContext = createContext(null);
const API_BASE = import.meta.env.DEV ? 'api' : '/~23_skiba/lexis/api';

function getProgressXP() {
  try {
    const s = localStorage.getItem('lexis_progress');
    return s ? (JSON.parse(s).xp ?? 0) : 0;
  } catch { return 0; }
}

function setProgressXP(xp) {
  try {
    const s = localStorage.getItem('lexis_progress');
    const p = s ? JSON.parse(s) : {};
    p.xp = xp;
    localStorage.setItem('lexis_progress', JSON.stringify(p));
  } catch {}
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Przy starcie wczytaj użytkownika z localStorage
  useEffect(() => {
    const stored = localStorage.getItem('lexis_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Zsynchronizuj XP — weź większy z bazy lub localStorage
        const localXP = getProgressXP();
        const finalXP = Math.max(parsed.xp ?? 0, localXP);
        setUser({ ...parsed, xp: finalXP });
        if (finalXP > (parsed.xp ?? 0)) {
          setProgressXP(finalXP);
        }
      } catch {}
    }
    setLoading(false);
  }, []);

  // Nasłuchuj na zmiany XP z useProgress
  useEffect(() => {
    const handleXP = (e) => {
      const newXP = e.detail?.xp ?? 0;
      setUser(prev => {
        if (!prev || prev.xp === newXP) return prev;
        const updated = { ...prev, xp: newXP };
        localStorage.setItem('lexis_user', JSON.stringify(updated));
        return updated;
      });
    };
    window.addEventListener('lexis_xp_update', handleXP);
    return () => window.removeEventListener('lexis_xp_update', handleXP);
  }, []);

  const login = (userData) => {
    // userData pochodzi z login.php — zawiera xp z bazy
    const dbXP    = userData.xp ?? 0;
    const localXP = getProgressXP();
    // Weź większy XP — nie zeruj postępu lokalnego
    const finalXP = Math.max(dbXP, localXP);

    const u = { ...userData, xp: finalXP, loginTime: Date.now() };
    setUser(u);
    localStorage.setItem('lexis_user', JSON.stringify(u));

    // Zsynchronizuj localStorage progress z XP z bazy jeśli baza ma więcej
    if (dbXP > localXP) {
      setProgressXP(dbXP);
      window.dispatchEvent(new CustomEvent('lexis_xp_update', { detail: { xp: dbXP } }));
    }

    // Jeśli lokalny XP jest większy — wyślij do bazy
    if (localXP > dbXP && userData.id) {
      fetch(`${API_BASE}/update_xp.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userData.id, xp: localXP }),
      }).catch(() => {});
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lexis_user');
  };

  const register = (userData) => {
    const u = {
      ...userData,
      id:       userData.id || Date.now(),
      xp:       0,
      streak:   0,
      joinDate: new Date().toISOString(),
    };
    login(u);
    return u;
  };

  const updateUserXP = (newXP) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, xp: newXP };
      localStorage.setItem('lexis_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUserXP }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
