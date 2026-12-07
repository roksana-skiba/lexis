// src/hooks/useWords.js
import { useState, useEffect } from 'react';
import { WORDS, QUIZ_QUESTIONS } from '../data/words';

const API_BASE = import.meta.env.DEV ? 'api' : '/~23_skiba/lexis/api';

export function useWords(levelId, category = null) {
  const [words, setWords] = useState(WORDS[levelId] ?? []);
  const [quizQuestions, setQuizQuestions] = useState(QUIZ_QUESTIONS[levelId] ?? []);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!levelId) return;
    let cancelled = false;
    setLoading(true);

    const catParam = category ? `&category=${encodeURIComponent(category)}` : '';

    Promise.all([
      fetch(`${API_BASE}/words.php?level=${levelId}${catParam}`)
        .then(r => r.ok ? r.json() : [])
        .then(d => Array.isArray(d) ? d : (d.words ?? []))
        .catch(() => []),
      fetch(`${API_BASE}/words.php?level=${levelId}&type=quiz${catParam}`)
        .then(r => r.ok ? r.json() : [])
        .then(d => Array.isArray(d) ? d : (d.words ?? []))
        .catch(() => []),
    ]).then(([w, q]) => {
      if (cancelled) return;
      const fallbackWords = category
        ? (WORDS[levelId] ?? []).filter(w => w.category === category)
        : (WORDS[levelId] ?? []);
      if (Array.isArray(w) && w.length > 0) setWords(w);
      else setWords(fallbackWords);
      if (Array.isArray(q) && q.length > 0) setQuizQuestions(q);
      else setQuizQuestions(QUIZ_QUESTIONS[levelId] ?? []);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [levelId, category]);

  return { words, quizQuestions, loading };
}

export function useCategories(levelId) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!levelId) return;
    let cancelled = false;
    setLoading(true);

    fetch(`${API_BASE}/categories.php?level=${levelId}`)
      .then(r => r.ok ? r.json() : [])
      .then(data => {
        if (!cancelled) setCategories(Array.isArray(data) ? data : []);
      })
      .catch(() => { if (!cancelled) setCategories([]); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [levelId]);

  return { categories, loading };
}
