// src/hooks/useProgress.js
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'lexis_progress';

const defaultProgress = {
  knownWords: {},
  quizResults: [],
  completedLevels: [],
  completedCategories: {},
  categoryXP: {},
  xp: 0,
  streak: 0,
  lastStudied: null,
};

// Powiadamia useAuth o zmianie XP przez zdarzenie
function notifyXPChange(xp) {
  try {
    window.dispatchEvent(new CustomEvent('lexis_xp_update', { detail: { xp } }));
  } catch {}
}

export function useProgress() {
  const [progress, setProgress] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...defaultProgress, ...JSON.parse(stored) } : defaultProgress;
    } catch {
      return defaultProgress;
    }
  });

  // Zapisuj do localStorage i powiadamiaj o XP
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    notifyXPChange(progress.xp);
  }, [progress]);

  // Aktualizuj XP w profilu użytkownika gdy się zmienia
  useEffect(() => {
    const handleXP = (e) => {
      try {
        const stored = localStorage.getItem('lexis_user');
        if (!stored) return;
        const user = JSON.parse(stored);
        if (user.xp !== e.detail.xp) {
          user.xp = e.detail.xp;
          localStorage.setItem('lexis_user', JSON.stringify(user));
        }
      } catch {}
    };
    window.addEventListener('lexis_xp_update', handleXP);
    return () => window.removeEventListener('lexis_xp_update', handleXP);
  }, []);

  const markKnown = (wordId, level) => {
    setProgress(p => ({
      ...p,
      knownWords: { ...p.knownWords, [`${level}_${wordId}`]: true },
      xp: p.xp + 5,
      lastStudied: new Date().toISOString(),
    }));
  };

  const markUnknown = (wordId, level) => {
    setProgress(p => {
      const known = { ...p.knownWords };
      delete known[`${level}_${wordId}`];
      return { ...p, knownWords: known };
    });
  };

  const saveQuizResult = (result) => {
    setProgress(p => ({
      ...p,
      quizResults: [result, ...p.quizResults.slice(0, 19)],
      xp: p.xp + result.xpEarned,
    }));
  };

  // XP za ukończenie kategorii
  const saveCategoryResult = ({ level, category, correct, total, pct }) => {
    const key = `${level}_${category}`;
    // Bazowe XP: 80% wyniku + bonus za 80%+
    const baseXP  = Math.round(pct * 0.8);
    const bonus   = pct >= 80 ? 20 : pct >= 60 ? 10 : 0;
    const xpEarned = baseXP + bonus;

    setProgress(p => {
      const prev            = p.completedCategories?.[key];
      const isFirst         = !prev;
      const firstBonus      = isFirst ? 10 : 0; // bonus za pierwsze ukończenie
      const isBetter        = !prev || pct > (prev.bestPct || 0);
      const totalXP         = xpEarned + firstBonus;

      return {
        ...p,
        xp: p.xp + totalXP,
        categoryXP: {
          ...p.categoryXP,
          [key]: (p.categoryXP?.[key] || 0) + totalXP,
        },
        completedCategories: {
          ...p.completedCategories,
          [key]: {
            completedAt: new Date().toISOString(),
            bestPct:     isBetter ? pct : (prev?.bestPct || 0),
            attempts:    (prev?.attempts || 0) + 1,
            xpTotal:     (p.categoryXP?.[key] || 0) + totalXP,
          },
        },
        quizResults: [
          {
            level, category, type: 'category',
            correct, total, pct,
            xpEarned: totalXP,
            date: new Date().toISOString(),
          },
          ...p.quizResults.slice(0, 19),
        ],
      };
    });

    return xpEarned;
  };

  const getCategoryProgress = (level, category) => {
    const key = `${level}_${category}`;
    return progress.completedCategories?.[key] || null;
  };

  const isCategoryCompleted = (level, category) => {
    const data = getCategoryProgress(level, category);
    return data && data.bestPct >= 60;
  };

  const getWordProgress = (level, totalWords) => {
    const levelKeys = Object.keys(progress.knownWords).filter(k => k.startsWith(`${level}_`));
    return totalWords ? Math.round((levelKeys.length / totalWords) * 100) : 0;
  };

  const resetProgress = () => setProgress(defaultProgress);

  return {
    progress,
    markKnown,
    markUnknown,
    saveQuizResult,
    saveCategoryResult,
    getCategoryProgress,
    isCategoryCompleted,
    getWordProgress,
    resetProgress,
  };
}