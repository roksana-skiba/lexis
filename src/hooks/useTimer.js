import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer(maxSeconds = 600) {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef(null);

  const tick = useCallback(() => {
    setSeconds(prev => {
      if (prev >= maxSeconds) {
        setIsRunning(false);
        setIsFinished(true);
        return maxSeconds;
      }
      return prev + 1;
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

  const start = useCallback(() => {
    if (!isFinished) setIsRunning(true);
  }, [isFinished]);

  const pause = useCallback(() => setIsRunning(false), []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setSeconds(0);
  }, []);

  const toggle = useCallback(() => {
    if (isFinished) return;
    setIsRunning(r => !r);
  }, [isFinished]);

  const formatted = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const progress = (seconds / maxSeconds) * 100;

  return { seconds, formatted, isRunning, isFinished, progress, start, pause, reset, toggle };
}
