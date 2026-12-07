import { useCallback, useEffect, useRef, useState } from 'react';
import { ACCENTS, USE_RECORDINGS } from '../data/pronunciation';

const VOICES_KEY = 'lexis-voices';

// Lepsze głosy (Edge „Natural”, Chrome „Google”) dostają wyższy priorytet.
function scoreVoice(v) {
  const n = v.name.toLowerCase();
  let s = 0;
  if (n.includes('natural')) s += 4;
  if (n.includes('google')) s += 3;
  if (n.includes('neural') || n.includes('online')) s += 2;
  if (!v.localService) s += 1;
  return s;
}

// Web Speech API nie podaje płci głosu — rozpoznajemy ją po nazwie.
const FEMALE_NAMES = [
  'zira', 'aria', 'jenny', 'ana', 'michelle', 'emma', 'ava', 'samantha', 'hazel', 'susan',
  'libby', 'sonia', 'maisie', 'mia', 'kate', 'serena', 'allison', 'joanna', 'salli',
  'kimberly', 'ivy', 'sara', 'nancy', 'jane', 'amber', 'ashley', 'cora', 'elizabeth',
  'monica', 'emily', 'olivia', 'bella', 'abbi', 'hollie', 'karen', 'moira', 'tessa', 'victoria',
];
const MALE_NAMES = [
  'david', 'mark', 'guy', 'christopher', 'eric', 'roger', 'steffan', 'andrew', 'brian',
  'george', 'ryan', 'thomas', 'alex', 'daniel', 'fred', 'aaron', 'arthur', 'oliver', 'tony',
  'davis', 'jason', 'jacob', 'brandon', 'ethan', 'noah', 'alfie', 'elliot',
  'james', 'william', 'tom', 'rishi', 'gordon', 'lee', 'matthew', 'justin', 'joey',
];

const hasWord = (name, word) => new RegExp(`\\b${word}\\b`).test(name);

export function voiceGender(v) {
  const n = v.name.toLowerCase();
  if (hasWord(n, 'female')) return 'female';
  if (hasWord(n, 'male')) return 'male';
  if (MALE_NAMES.some((m) => hasWord(n, m))) return 'male';
  if (FEMALE_NAMES.some((f) => hasWord(n, f))) return 'female';
  if (n === 'google us english') return 'female';
  return 'unknown';
}

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getAccent(id) {
  return ACCENTS.find((a) => a.id === id) ?? ACCENTS[0];
}

/**
 * Odtwarzanie wymowy: najpierw (opcjonalnie) własne nagranie MP3,
 * w przeciwnym razie synteza mowy przeglądarki (Web Speech API).
 */
export function useSpeech(speed = 'normal', gender = 'female') {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState([]);
  const [voicePrefs, setVoicePrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(VOICES_KEY)) || {};
    } catch {
      return {};
    }
  });

  const tokenRef = useRef(0);
  const audioRef = useRef(null);

  // Głosy w Chrome ładują się asynchronicznie
  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener('voiceschanged', load);
    return () => synth.removeEventListener('voiceschanged', load);
  }, [supported]);

  const voicesFor = useCallback(
    (accentId) => {
      const lang = getAccent(accentId).lang.toLowerCase();
      return voices
        .filter((v) => v.lang.replace('_', '-').toLowerCase() === lang)
        .sort((a, b) => scoreVoice(b) - scoreVoice(a));
    },
    [voices]
  );

  // Głosy danego akcentu i wybranej płci
  const voicesByGender = useCallback(
    (accentId, g = gender) => voicesFor(accentId).filter((v) => voiceGender(v) === g),
    [voicesFor, gender]
  );

  // Gdy brak głosu wybranej płci — bierzemy dowolny głos tego akcentu
  const voiceFor = useCallback(
    (accentId) => {
      const matching = voicesByGender(accentId);
      const list = matching.length ? matching : voicesFor(accentId);
      const pref = voicePrefs[`${accentId}-${gender}`];
      return list.find((v) => v.name === pref) ?? list[0] ?? null;
    },
    [voicesByGender, voicesFor, voicePrefs, gender]
  );

  const setVoice = useCallback((accentId, name) => {
    setVoicePrefs((prev) => {
      const next = { ...prev, [`${accentId}-${gender}`]: name };
      try {
        localStorage.setItem(VOICES_KEY, JSON.stringify(next));
      } catch {
        /* brak dostępu do localStorage — ignorujemy */
      }
      return next;
    });
  }, [gender]);

  const stop = useCallback(() => {
    tokenRef.current += 1; // unieważnia callbacki poprzedniego odtwarzania
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  // Zatrzymaj dźwięk przy opuszczeniu podstrony
  useEffect(() => stop, [stop]);

  const speak = useCallback(
    (text, { accent = 'us', onEnd } = {}) => {
      stop();
      const token = tokenRef.current;
      const isCurrent = () => token === tokenRef.current;
      const done = () => {
        if (isCurrent()) onEnd?.();
      };
      const acc = getAccent(accent);

      const speakTTS = () => {
        if (!supported) {
          done();
          return;
        }
        const u = new SpeechSynthesisUtterance(text);
        u.lang = acc.lang;
        const voice = voiceFor(acc.id);
        if (voice) u.voice = voice;
        u.rate = speed === 'slow' ? 0.6 : 0.95;
        u.onend = done;
        u.onerror = done;
        // Krótkie opóźnienie: Chrome potrafi zgubić wypowiedź tuż po cancel()
        setTimeout(() => {
          if (isCurrent()) window.speechSynthesis.speak(u);
        }, 40);
      };

      if (USE_RECORDINGS) {
        const src = `${import.meta.env.BASE_URL}audio/${acc.id}/${slugify(text)}.mp3`;
        const audio = new Audio(src);
        audio.playbackRate = speed === 'slow' ? 0.75 : 1;
        audio.preservesPitch = true;
        audioRef.current = audio;
        audio.onended = done;
        audio.onerror = () => {
          if (!isCurrent()) return;
          audioRef.current = null;
          speakTTS(); // brak nagrania → synteza mowy
        };
        audio.play().catch(() => {});
        return;
      }

      speakTTS();
    },
    [stop, supported, voiceFor, speed]
  );

  return {
    supported,
    voicesLoaded: voices.length > 0,
    voicesFor,
    voicesByGender,
    voiceFor,
    setVoice,
    speak,
    stop,
  };
}