import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const TimerContext = createContext(null);

const STORAGE_KEY = 'lexis_study_timer';

// Odczyt zapisanego stanu sesji z sessionStorage.
// Jeśli licznik był uruchomiony, odtwarzamy realny upływ czasu na podstawie znacznika czasu.
function loadState(maxSeconds) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (typeof s !== 'object' || s === null) return null;

    let seconds = typeof s.seconds === 'number' ? s.seconds : 0;

    // Jeśli odliczanie trwało, dolicz czas, który upłynął od ostatniego zapisu.
    if (s.isRunning && typeof s.savedAt === 'number') {
      const elapsed = Math.floor((Date.now() - s.savedAt) / 1000);
      seconds = Math.min(maxSeconds, seconds + Math.max(0, elapsed));
    }

    const isFinished = seconds >= maxSeconds;
    return {
      level: s.level ?? null,
      seconds,
      isRunning: s.isRunning && !isFinished,
      isFinished,
    };
  } catch {
    return null;
  }
}

export function TimerProvider({ children, maxSeconds = 600 }) {
  const restored = loadState(maxSeconds);

  const [level, setLevel] = useState(restored?.level ?? null);
  const [seconds, setSeconds] = useState(restored?.seconds ?? 0);
  const [isRunning, setIsRunning] = useState(restored?.isRunning ?? false);
  const [isFinished, setIsFinished] = useState(restored?.isFinished ?? false);
  const intervalRef = useRef(null);
  const isFinishedRef = useRef(isFinished);
  const levelRef = useRef(level);

  useEffect(() => { isFinishedRef.current = isFinished; }, [isFinished]);
  useEffect(() => { levelRef.current = level; }, [level]);

  const tick = useCallback(() => {
    setSeconds(prev => {
      if (prev >= maxSeconds) {
        setIsRunning(false);
        setIsFinished(true);
        return maxSeconds;
      }
      const next = prev + 1;
      if (next >= maxSeconds) {
        setIsRunning(false);
        setIsFinished(true);
      }
      return next;
    });
  }, [maxSeconds]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, tick]);

  // Utrwalanie stanu w sessionStorage przy każdej zmianie — przeżywa F5 i nawigację.
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        level, seconds, isRunning, isFinished, savedAt: Date.now(),
      }));
    } catch {
      // Brak dostępu do sessionStorage — ignorujemy, licznik nadal działa w pamięci.
    }
  }, [level, seconds, isRunning, isFinished]);

  // Zapisz też przy zamykaniu/ukrywaniu karty, by upływ czasu policzył się poprawnie po powrocie.
  useEffect(() => {
    const save = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
          level, seconds, isRunning, isFinished, savedAt: Date.now(),
        }));
      } catch { /* noop */ }
    };
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', save);
    return () => {
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', save);
    };
  }, [level, seconds, isRunning, isFinished]);

  const start = useCallback(() => {
    if (!isFinishedRef.current) setIsRunning(true);
  }, []);

  const pause = useCallback(() => setIsRunning(false), []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setSeconds(0);
  }, []);

  const toggle = useCallback(() => {
    if (isFinishedRef.current) return;
    setIsRunning(r => !r);
  }, []);

  // Rozpocznij nową sesję dla danego poziomu (resetuje licznik tylko przy faktycznej zmianie poziomu).
  const startSession = useCallback((newLevel) => {
    if (levelRef.current === newLevel) return; // ten sam poziom — nie ruszamy licznika
    levelRef.current = newLevel;
    setLevel(newLevel);
    setIsRunning(false);
    setIsFinished(false);
    setSeconds(0);
  }, []);

  const value = {
    level, seconds, isRunning, isFinished,
    start, pause, reset, toggle, startSession,
    maxSeconds,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

// Hook konsumujący. Opcjonalny levelId rozpoczyna/wiąże sesję z danym poziomem.
export function useTimer(maxSeconds = 600, levelId = undefined) {
  const ctx = useContext(TimerContext);

  if (!ctx) {
    throw new Error('useTimer musi być użyty wewnątrz <TimerProvider>. Owiń aplikację w App.jsx.');
  }

  const { startSession } = ctx;

  // Gdy komponent montuje się/zmienia poziom, wiąż licznik z tym poziomem.
  useEffect(() => {
    if (levelId !== undefined && levelId !== null) {
      startSession(levelId);
    }
  }, [levelId, startSession]);

  const seconds = ctx.seconds;
  const formatted = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const progress = (seconds / ctx.maxSeconds) * 100;

  return {
    seconds,
    formatted,
    isRunning: ctx.isRunning,
    isFinished: ctx.isFinished,
    progress,
    start: ctx.start,
    pause: ctx.pause,
    reset: ctx.reset,
    toggle: ctx.toggle,
  };
}