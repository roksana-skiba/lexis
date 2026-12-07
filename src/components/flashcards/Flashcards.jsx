import { useState, useEffect, useCallback } from 'react';
import { useProgress } from '../../hooks/useProgress';

export default function Flashcards({ words, level, onModeChange }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [deck, setDeck] = useState([...words]);
  const [known, setKnown] = useState([]);
  const [unknown, setUnknown] = useState([]);
  const [finished, setFinished] = useState(false);
  const { markKnown, markUnknown } = useProgress();

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === ' ') { e.preventDefault(); setFlipped(f => !f); }
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'k' || e.key === 'K') handleKnown();
      if (e.key === 'n' || e.key === 'N') handleUnknown();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const current = deck[index];

  const next = useCallback(() => {
    setFlipped(false);
    setTimeout(() => setIndex(i => Math.min(i + 1, deck.length - 1)), 150);
  }, [deck.length]);

  const prev = useCallback(() => {
    setFlipped(false);
    setTimeout(() => setIndex(i => Math.max(i - 1, 0)), 150);
  }, []);

  const handleKnown = useCallback(() => {
    if (!current) return;
    markKnown(current.id, level);
    setKnown(k => [...k, current.id]);
    if (index >= deck.length - 1) setFinished(true);
    else next();
  }, [current, index, deck.length, markKnown, level, next]);

  const handleUnknown = useCallback(() => {
    if (!current) return;
    markUnknown(current.id, level);
    setUnknown(u => [...u, current.id]);
    if (index >= deck.length - 1) setFinished(true);
    else next();
  }, [current, index, deck.length, markUnknown, level, next]);

  const shuffle = () => {
    setDeck(d => [...d].sort(() => Math.random() - 0.5));
    setIndex(0);
    setFlipped(false);
    setFinished(false);
  };

  const restart = () => {
    setDeck([...words]);
    setIndex(0);
    setFlipped(false);
    setKnown([]);
    setUnknown([]);
    setFinished(false);
  };

  if (finished || index >= deck.length) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px 40px' }}>
        <div style={{ fontSize: 60, marginBottom: 24 }}>🎉</div>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, marginBottom: 16 }}>Sesja zakończona!</h3>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 36, flexWrap: 'wrap' }}>
          <div style={statCard('green')}>
            <div style={{ fontSize: 32, fontWeight: 700 }}>{known.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Znam</div>
          </div>
          <div style={statCard('red')}>
            <div style={{ fontSize: 32, fontWeight: 700 }}>{unknown.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Nie znam</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={restart} style={btn('green')}>Zacznij od nowa</button>
          {unknown.length > 0 && (
            <button
              onClick={() => {
                setDeck(words.filter(w => unknown.includes(w.id)));
                setIndex(0); setFlipped(false);
                setKnown([]); setUnknown([]); setFinished(false);
              }}
              style={btn('outline')}
            >
              Powtórz nieznane ({unknown.length})
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 20, fontSize: 13, color: 'var(--text-secondary)',
        flexWrap: 'wrap', gap: 8,
      }}>
        <span>{index + 1} z {deck.length}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={shuffle} style={smallBtn}>🔀 Losowo</button>
          <button onClick={restart} style={smallBtn}>↺ Reset</button>
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ color: 'var(--green-bright)' }}>✓ {known.length}</span>
          <span style={{ color: 'var(--text-muted)', margin: '0 4px' }}>/</span>
          <span style={{ color: '#e05b5b' }}>✗ {unknown.length}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 2, background: 'var(--border)', borderRadius: 1, marginBottom: 28, overflow: 'hidden' }}>
        <div style={{
          height: '100%', background: 'var(--green-bright)',
          width: `${(index / deck.length) * 100}%`, transition: 'width 0.3s',
        }} />
      </div>

      {/* Card — responsive min-height */}
      <div
        onClick={() => setFlipped(f => !f)}
        style={{ perspective: 1200, cursor: 'pointer', marginBottom: 28 }}
      >
        <div style={{
          position: 'relative', width: '100%',
          minHeight: 'clamp(260px, 40vw, 360px)',
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0)',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        }}>
          {/* Front */}
          <div style={{
            position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 20, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: 'clamp(24px, 5vw, 48px)',
          }}>
            <div style={{
              fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
              color: 'var(--text-muted)', marginBottom: 20,
            }}>
              {current.category || 'Słówko'}
            </div>
            <div style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(32px, 6vw, 52px)',
              textAlign: 'center', marginBottom: 12,
            }}>
              {current.english}
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
              {current.pronunciation}
            </div>
            <div style={{ marginTop: 28, fontSize: 12, color: 'var(--text-muted)' }}>
              Kliknij aby zobaczyć tłumaczenie · Spacja
            </div>
          </div>

          {/* Back */}
          <div style={{
            position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(135deg, var(--bg-card), rgba(45,106,79,0.2))',
            border: '1px solid var(--border-hover)',
            borderRadius: 20, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: 'clamp(24px, 5vw, 48px)',
          }}>
            <div style={{
              fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
              color: 'var(--green-bright)', marginBottom: 14,
            }}>
              Tłumaczenie
            </div>
            <div style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(28px, 5vw, 48px)',
              textAlign: 'center', color: 'var(--green-bright)', marginBottom: 20,
            }}>
              {current.polish}
            </div>
            <div style={{
              padding: '12px 20px', borderRadius: 12,
              background: 'rgba(240,246,252,0.04)', border: '1px solid var(--border)',
              fontSize: 14, color: 'var(--text-secondary)', textAlign: 'center',
              fontStyle: 'italic', maxWidth: 380, lineHeight: 1.6,
            }}>
              "{current.sentence}"
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={prev} disabled={index === 0} style={{
          ...smallBtn, padding: '10px 16px',
          opacity: index === 0 ? 0.4 : 1,
        }}>←</button>

        <button
          onClick={handleUnknown}
          style={{
            flex: '1 1 140px', maxWidth: 200, padding: '14px 16px', borderRadius: 12,
            background: 'rgba(224,91,91,0.1)', border: '1px solid rgba(224,91,91,0.3)',
            color: '#e05b5b', fontSize: 14, fontWeight: 500, cursor: 'pointer',
            transition: 'all 0.2s', fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(224,91,91,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(224,91,91,0.1)'}
        >
          ✗ Nie znam (N)
        </button>

        <button
          onClick={handleKnown}
          style={{
            flex: '1 1 140px', maxWidth: 200, padding: '14px 16px', borderRadius: 12,
            background: 'var(--green-glow)', border: '1px solid var(--border-hover)',
            color: 'var(--green-bright)', fontSize: 14, fontWeight: 500, cursor: 'pointer',
            transition: 'all 0.2s', fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(82,183,136,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--green-glow)'}
        >
          ✓ Znam (K)
        </button>

        <button onClick={next} disabled={index >= deck.length - 1} style={{
          ...smallBtn, padding: '10px 16px',
          opacity: index >= deck.length - 1 ? 0.4 : 1,
        }}>→</button>
      </div>

      <div style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--text-muted)' }}>
        Skróty: Spacja = odwróć · K = znam · N = nie znam · ← → = nawigacja
      </div>
    </div>
  );
}

const smallBtn = {
  padding: '8px 14px', borderRadius: 8, fontSize: 12,
  background: 'none', border: '1px solid var(--border)',
  color: 'var(--text-secondary)', cursor: 'pointer',
  transition: 'all 0.2s', fontFamily: 'inherit',
};

function btn(type) {
  return {
    padding: '12px 24px', borderRadius: 10, fontSize: 14, fontWeight: 500,
    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
    background: type === 'green' ? 'var(--green-primary)' : 'none',
    color: type === 'green' ? 'white' : 'var(--text-secondary)',
    border: type === 'outline' ? '1px solid var(--border)' : 'none',
  };
}

function statCard(color) {
  return {
    padding: '24px 40px', borderRadius: 12, textAlign: 'center',
    background: color === 'green' ? 'rgba(82,183,136,0.08)' : 'rgba(224,91,91,0.08)',
    border: `1px solid ${color === 'green' ? 'rgba(82,183,136,0.2)' : 'rgba(224,91,91,0.2)'}`,
    color: color === 'green' ? 'var(--green-bright)' : '#e05b5b',
  };
}
