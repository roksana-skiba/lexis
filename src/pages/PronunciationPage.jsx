import { useCallback, useEffect, useRef, useState } from 'react';
import { ACCENTS, ALPHABET, COMBINATION_GROUPS } from '../data/pronunciation';
import { useSpeech } from '../hooks/useSpeech';

const ACCENT_KEY = 'lexis-accent';
const SPEED_KEY = 'lexis-speech-speed';
const GENDER_KEY = 'lexis-voice-gender';

function readStored(key, fallback, allowed) {
  try {
    const v = localStorage.getItem(key);
    return allowed.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignorujemy */
  }
}

const isDiff = (ipa) => ipa.us !== ipa.uk;

// ------------------------------------------------------------
// Drobne komponenty
// ------------------------------------------------------------

function SpeakerIcon({ playing = false, size = 16 }) {
  if (playing) {
    return (
      <span className="lx-eq" aria-hidden="true" style={{ height: size }}>
        <i /><i /><i />
      </span>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 5a10 10 0 0 1 0 14" />
    </svg>
  );
}

function Segmented({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="lx-seg">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className="lx-seg-btn"
          data-active={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.hint && <span className="lx-seg-hint">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function CompareButton({ playing, onClick, label }) {
  return (
    <button type="button" className="lx-compare" data-playing={playing} onClick={onClick}
      aria-label={`Porównaj wymowę US i UK: ${label}`} title="Odtwórz po kolei: US, potem UK">
      US ↔ UK
    </button>
  );
}

// ------------------------------------------------------------
// Strona
// ------------------------------------------------------------

export default function PronunciationPage() {
  const [accent, setAccent] = useState(() => readStored(ACCENT_KEY, 'us', ACCENTS.map((a) => a.id)));
  const [speed, setSpeed] = useState(() => readStored(SPEED_KEY, 'normal', ['normal', 'slow']));
  const [gender, setGender] = useState(() => readStored(GENDER_KEY, 'female', ['female', 'male']));
  const [tab, setTab] = useState('alphabet');
  const [playingId, setPlayingId] = useState(null);
  const [sequence, setSequence] = useState(false);
  const seqTimer = useRef(null);

  const { supported, voicesLoaded, voicesFor, voicesByGender, voiceFor, setVoice, speak, stop } =
    useSpeech(speed, gender);

  const accentVoices = voicesFor(accent);
  const genderVoices = voicesByGender(accent);
  // Lista lektorów: głosy wybranej płci, a gdy ich brak — wszystkie głosy akcentu
  const voiceOptions = genderVoices.length ? genderVoices : accentVoices;
  const currentVoice = voiceFor(accent);
  const accentInfo = ACCENTS.find((a) => a.id === accent);

  useEffect(() => store(ACCENT_KEY, accent), [accent]);
  useEffect(() => store(SPEED_KEY, speed), [speed]);
  useEffect(() => store(GENDER_KEY, gender), [gender]);

  const stopAll = useCallback(() => {
    clearTimeout(seqTimer.current);
    setSequence(false);
    setPlayingId(null);
    stop();
  }, [stop]);

  // Zmiana akcentu lub głosu przerywa bieżące odtwarzanie
  useEffect(() => {
    stopAll();
  }, [accent, gender, stopAll]);

  useEffect(() => () => clearTimeout(seqTimer.current), []);

  const play = useCallback(
    (id, text, { accent: acc, onEnd } = {}) => {
      clearTimeout(seqTimer.current);
      setPlayingId(id);
      speak(text, {
        accent: acc,
        onEnd: () => {
          setPlayingId((cur) => (cur === id ? null : cur));
          onEnd?.();
        },
      });
    },
    [speak]
  );

  const playOne = (id, text) => {
    setSequence(false);
    play(id, text, { accent });
  };

  // US, krótka pauza, potem UK
  const compare = (id, text) => {
    setSequence(false);
    play(id, text, {
      accent: 'us',
      onEnd: () => {
        seqTimer.current = setTimeout(() => play(id, text, { accent: 'uk' }), 400);
      },
    });
  };

  const playAlphabet = () => {
    if (sequence) {
      stopAll();
      return;
    }
    setSequence(true);
    const step = (i) => {
      if (i >= ALPHABET.length) {
        setSequence(false);
        return;
      }
      const l = ALPHABET[i];
      play(`letter-${l.letter}`, l.say ?? l.letter, {
        accent,
        onEnd: () => {
          seqTimer.current = setTimeout(() => step(i + 1), 350);
        },
      });
    };
    step(0);
  };

  const noAccentVoice = supported && voicesLoaded && accentVoices.length === 0;
  const noGenderVoice = supported && voicesLoaded && accentVoices.length > 0 && genderVoices.length === 0;

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 'clamp(40px, 7vw, 88px) 24px 96px' }}>
      <style>{CSS}</style>

      {/* Nagłówek */}
      <header style={{ marginBottom: 40, maxWidth: 720 }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999,
          border: '1px solid var(--border-hover)', background: 'var(--green-glow)',
          fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--green-bright)', fontWeight: 600,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green-bright)' }} />
          Wymowa
        </span>
        <h1 style={{
          fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 6vw, 68px)', lineHeight: 1.05,
          marginTop: 20, marginBottom: 20, fontWeight: 400,
        }}>
          Usłysz, jak <em style={{ color: 'var(--green-bright)' }}>brzmi</em> angielski
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 17, lineHeight: 1.75 }}>
          Alfabet i najważniejsze połączenia liter z nagraniami. Przełącz akcent, aby usłyszeć różnicę
          między wymową amerykańską a brytyjską.
        </p>
      </header>

      {/* Pasek ustawień */}
      <section className="lx-toolbar" aria-label="Ustawienia wymowy">
        <div className="lx-field">
          <span className="lx-field-label">Akcent</span>
          <Segmented
            label="Akcent"
            value={accent}
            onChange={setAccent}
            options={ACCENTS.map((a) => ({ value: a.id, label: a.label, hint: a.short }))}
          />
        </div>

        <div className="lx-field">
          <span className="lx-field-label">Tempo</span>
          <Segmented
            label="Tempo"
            value={speed}
            onChange={setSpeed}
            options={[
              { value: 'normal', label: 'Normalne' },
              { value: 'slow', label: 'Wolne' },
            ]}
          />
        </div>

        <div className="lx-field">
          <span className="lx-field-label">Głos</span>
          <Segmented
            label="Głos"
            value={gender}
            onChange={setGender}
            options={[
              { value: 'female', label: 'Kobieta' },
              { value: 'male', label: 'Mężczyzna' },
            ]}
          />
        </div>

        {voiceOptions.length > 1 && (
          <div className="lx-field" style={{ minWidth: 0, flex: '1 1 220px' }}>
            <label className="lx-field-label" htmlFor="lx-voice">Lektor ({accentInfo.lang})</label>
            <select
              id="lx-voice"
              className="lx-select"
              value={currentVoice?.name ?? ''}
              onChange={(e) => setVoice(accent, e.target.value)}
            >
              {voiceOptions.map((v) => (
                <option key={v.name} value={v.name}>{v.name}</option>
              ))}
            </select>
          </div>
        )}
      </section>

      {(!supported || noAccentVoice || noGenderVoice) && (
        <div role="status" className="lx-notice">
          {!supported
            ? 'Twoja przeglądarka nie obsługuje syntezy mowy. Najlepiej działa Chrome lub Edge.'
            : noAccentVoice
              ? `Nie znaleziono głosu ${accentInfo.lang} w tej przeglądarce — dźwięk może brzmieć z innym akcentem. Najlepsze głosy mają Edge i Chrome.`
              : `Ta przeglądarka nie ma ${gender === 'male' ? 'męskiego' : 'żeńskiego'} głosu ${accentInfo.lang}, więc używam innego dostępnego. Najwięcej głosów (męskich i żeńskich) ma Microsoft Edge.`}
        </div>
      )}

      {/* Zakładki */}
      <div role="tablist" aria-label="Sekcje wymowy" className="lx-tabs">
        {[
          { id: 'alphabet', label: 'Alfabet' },
          { id: 'combinations', label: 'Połączenia liter' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className="lx-tab"
            data-active={tab === t.id}
            onClick={() => { stopAll(); setTab(t.id); }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ALFABET */}
      {tab === 'alphabet' && (
        <section role="tabpanel" id="panel-alphabet" aria-labelledby="tab-alphabet">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
              Kliknij literę, aby usłyszeć jej nazwę, lub słowo, aby usłyszeć ją w praktyce.
            </p>
            <button type="button" className="lx-btn-primary" onClick={playAlphabet} aria-pressed={sequence}>
              <SpeakerIcon playing={sequence} />
              {sequence ? 'Zatrzymaj' : 'Odtwórz cały alfabet'}
            </button>
          </div>

          <div className="lx-grid lx-grid-letters">
            {ALPHABET.map((l) => {
              const id = `letter-${l.letter}`;
              const wordId = `word-${l.letter}`;
              const say = l.say ?? l.letter;
              return (
                <article key={l.letter} className="lx-card" data-playing={playingId === id || playingId === wordId}>
                  {isDiff(l.ipa) && (
                    <CompareButton playing={playingId === `cmp-${id}`} label={l.letter}
                      onClick={() => compare(`cmp-${id}`, say)} />
                  )}
                  <button type="button" className="lx-card-main" onClick={() => playOne(id, say)}
                    aria-label={`Odtwórz literę ${l.letter}, ${l.ipa[accent]}`}>
                    <span className="lx-letter">
                      {l.letter}<span style={{ opacity: 0.45 }}>{l.letter.toLowerCase()}</span>
                    </span>
                    <span className="lx-ipa">{l.ipa[accent]}</span>
                    <span className="lx-play"><SpeakerIcon playing={playingId === id} /></span>
                  </button>
                  <button type="button" className="lx-chip" data-playing={playingId === wordId}
                    onClick={() => playOne(wordId, l.word)} aria-label={`Odtwórz słowo ${l.word}`}>
                    {l.word}
                    <SpeakerIcon size={12} playing={playingId === wordId} />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* POŁĄCZENIA */}
      {tab === 'combinations' && (
        <section role="tabpanel" id="panel-combinations" aria-labelledby="tab-combinations">
          {COMBINATION_GROUPS.map((group) => (
            <div key={group.id} style={{ marginBottom: 56 }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(24px, 3.5vw, 34px)', fontWeight: 400, marginBottom: 8 }}>
                {group.title}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, marginBottom: 24, maxWidth: 720 }}>
                {group.description}
              </p>

              <div className="lx-grid lx-grid-combos">
                {group.items.map((item) => {
                  const mainId = `combo-${item.id}`;
                  const anyPlaying = playingId?.startsWith(`${mainId}`) ?? false;
                  return (
                    <article key={item.id} className="lx-card lx-card-combo" data-playing={anyPlaying}>
                      {isDiff(item.ipa) && (
                        <CompareButton playing={playingId === `cmp-${mainId}`} label={item.examples[0]}
                          onClick={() => compare(`cmp-${mainId}`, item.examples[0])} />
                      )}
                      <button type="button" className="lx-card-main lx-card-main-row"
                        onClick={() => playOne(`${mainId}-0`, item.examples[0])}
                        aria-label={`${item.grapheme} ${item.label ?? ''}, ${item.ipa[accent]} — odtwórz przykład ${item.examples[0]}`}>
                        <span>
                          <span className="lx-grapheme">{item.grapheme}</span>
                          {item.label && <span className="lx-label">{item.label}</span>}
                        </span>
                        <span className="lx-ipa lx-ipa-big">{item.ipa[accent]}</span>
                      </button>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {item.examples.map((word, i) => {
                          const wid = `${mainId}-${i}`;
                          return (
                            <button key={word} type="button" className="lx-chip" data-playing={playingId === wid}
                              onClick={() => playOne(wid, word)} aria-label={`Odtwórz słowo ${word}`}>
                              {word}
                              <SpeakerIcon size={12} playing={playingId === wid} />
                            </button>
                          );
                        })}
                      </div>

                      <p className="lx-tip">{item.tip}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7, marginTop: 24 }}>
        Zapis fonetyczny według konwencji Cambridge Dictionary. Dźwięk generuje przeglądarka, więc jego
        jakość zależy od dostępnych głosów — najlepiej brzmią głosy „Natural” w Edge i „Google” w Chrome.
      </p>
    </main>
  );
}

// ------------------------------------------------------------
// Style (hover, fokus, animacje — tego nie da się zrobić inline)
// ------------------------------------------------------------

const CSS = `
.lx-toolbar {
  display: flex; flex-wrap: wrap; gap: 20px 28px; align-items: flex-end;
  padding: 20px 22px; margin-bottom: 20px; border-radius: var(--radius-lg);
  background: var(--bg-card); border: 1px solid var(--border);
}
.lx-field { display: flex; flex-direction: column; gap: 8px; }
.lx-field-label {
  font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--text-secondary); font-weight: 600;
}
.lx-seg {
  display: inline-flex; padding: 4px; gap: 4px; border-radius: var(--radius-md);
  background: var(--bg-primary); border: 1px solid var(--border);
}
.lx-seg-btn {
  display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px;
  border-radius: var(--radius-sm); font-size: 14px; font-weight: 500;
  color: var(--text-secondary); transition: var(--transition);
}
.lx-seg-btn:hover { color: var(--text-primary); }
.lx-seg-btn[data-active="true"] { background: var(--green-primary); color: #fff; }
.lx-seg-hint {
  font-size: 10px; font-weight: 700; letter-spacing: 0.08em; padding: 2px 6px; border-radius: 6px;
  background: rgba(127,127,127,0.18);
}
.lx-seg-btn[data-active="true"] .lx-seg-hint { background: rgba(255,255,255,0.18); }

.lx-select {
  width: 100%; padding: 10px 12px; border-radius: var(--radius-md); font: inherit; font-size: 14px;
  background: var(--bg-primary); color: var(--text-primary); border: 1px solid var(--border);
}

.lx-notice {
  padding: 14px 18px; margin-bottom: 20px; border-radius: var(--radius-md); font-size: 14px; line-height: 1.6;
  background: rgba(224, 168, 91, 0.10); border: 1px solid rgba(224, 168, 91, 0.35); color: #d9a24f;
}

.lx-tabs {
  display: flex; gap: 4px; margin: 32px 0 28px; border-bottom: 1px solid var(--border);
}
.lx-tab {
  padding: 12px 18px; font-size: 15px; font-weight: 500; color: var(--text-secondary);
  border-bottom: 2px solid transparent; margin-bottom: -1px; transition: var(--transition);
}
.lx-tab:hover { color: var(--text-primary); }
.lx-tab[data-active="true"] { color: var(--green-bright); border-bottom-color: var(--green-bright); }

.lx-btn-primary {
  display: inline-flex; align-items: center; gap: 10px; padding: 12px 20px; border-radius: var(--radius-md);
  background: var(--green-primary); color: #fff; font-weight: 600; font-size: 14px;
  letter-spacing: 0.04em; transition: var(--transition);
}
.lx-btn-primary:hover { background: var(--green-accent); }

.lx-grid { display: grid; gap: 14px; }
.lx-grid-letters { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
.lx-grid-combos { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }

.lx-card {
  position: relative; display: flex; flex-direction: column; gap: 12px; padding: 16px;
  border-radius: var(--radius-lg); background: var(--bg-card); border: 1px solid var(--border);
  transition: var(--transition);
}
.lx-card:hover { border-color: var(--border-hover); background: var(--bg-card-hover); }
.lx-card[data-playing="true"] {
  border-color: var(--green-bright); box-shadow: 0 0 0 4px var(--green-glow);
}
.lx-card-combo { padding: 20px; gap: 14px; }

.lx-card-main {
  display: flex; flex-direction: column; align-items: flex-start; gap: 4px;
  text-align: left; color: inherit; border-radius: var(--radius-md); padding: 4px;
}
.lx-card-main-row { flex-direction: row; justify-content: space-between; align-items: baseline; gap: 12px; }

.lx-letter { font-family: var(--font-serif); font-size: 44px; line-height: 1; }
.lx-grapheme { font-family: var(--font-serif); font-size: 34px; line-height: 1; color: var(--green-bright); }
.lx-label {
  display: inline-block; margin-left: 10px; font-size: 11px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--text-secondary); vertical-align: middle;
}
.lx-ipa {
  font-family: 'Charis SIL', 'Doulos SIL', 'Gentium Plus', 'Lucida Sans Unicode', 'Arial Unicode MS', var(--font-sans);
  font-size: 15px; color: var(--text-secondary);
}
.lx-ipa-big { font-size: 18px; color: var(--text-primary); white-space: nowrap; }

.lx-play {
  position: absolute; top: 16px; right: 16px; color: var(--green-bright); opacity: 0.6;
  transition: var(--transition);
}
.lx-card:hover .lx-play, .lx-card[data-playing="true"] .lx-play { opacity: 1; }

.lx-chip {
  display: inline-flex; align-items: center; gap: 6px; align-self: flex-start;
  padding: 6px 12px; border-radius: 999px; font-size: 13px; color: var(--text-primary);
  background: var(--bg-primary); border: 1px solid var(--border); transition: var(--transition);
}
.lx-chip:hover { border-color: var(--border-hover); color: var(--green-bright); }
.lx-chip[data-playing="true"] { border-color: var(--green-bright); color: var(--green-bright); }

.lx-compare {
  position: absolute; top: 12px; right: 44px; padding: 3px 8px; border-radius: 999px;
  font-size: 10px; font-weight: 700; letter-spacing: 0.06em;
  color: var(--green-bright); background: var(--green-glow); border: 1px solid var(--border-hover);
  transition: var(--transition);
}
.lx-card-combo .lx-compare { position: static; align-self: flex-start; order: -1; }
.lx-compare:hover, .lx-compare[data-playing="true"] { background: var(--green-primary); color: #fff; }

.lx-tip { font-size: 14px; line-height: 1.6; color: var(--text-secondary); }

/* Fokus z klawiatury — zawsze widoczny */
.lx-seg-btn:focus-visible, .lx-tab:focus-visible, .lx-btn-primary:focus-visible,
.lx-card-main:focus-visible, .lx-chip:focus-visible, .lx-compare:focus-visible, .lx-select:focus-visible {
  outline: 2px solid var(--green-bright); outline-offset: 2px;
}

/* Animowany wskaźnik odtwarzania */
.lx-eq { display: inline-flex; align-items: flex-end; gap: 2px; }
.lx-eq i { display: block; width: 3px; height: 100%; border-radius: 2px; background: currentColor;
  animation: lx-eq 0.9s ease-in-out infinite; transform-origin: bottom; }
.lx-eq i:nth-child(2) { animation-delay: -0.3s; }
.lx-eq i:nth-child(3) { animation-delay: -0.6s; }
@keyframes lx-eq { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }

@media (prefers-reduced-motion: reduce) {
  .lx-eq i { animation: none; transform: scaleY(0.7); }
}

@media (max-width: 560px) {
  .lx-grid-letters { grid-template-columns: repeat(2, 1fr); }
  .lx-toolbar { padding: 16px; }
  .lx-seg { width: 100%; }
  .lx-seg-btn { flex: 1; justify-content: center; }
}
`;