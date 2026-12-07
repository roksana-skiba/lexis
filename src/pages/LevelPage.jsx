import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { LEVELS } from '../data/words';
import Flashcards from '../components/flashcards/Flashcards';
import Quiz from '../components/quiz/Quiz';
import Timer from '../components/ui/Timer';
import { useProgress } from '../hooks/useProgress';
import { useWords, useCategories } from '../hooks/useWords';

const MODES = [
  { id: 'flashcards', label: 'Fiszki',           desc: 'Klasyczne fiszki z odwracaniem' },
  { id: 'test',       label: 'Test pełny',        desc: 'Tyle pytań ile słów w bazie' },
  { id: 'test6',      label: 'Test 6 odpowiedzi', desc: 'Szybki quiz — 6 opcji' },
  { id: 'test8',      label: 'Test 8 odpowiedzi', desc: 'Rozszerzony quiz — 8 opcji' },
];

// Emoji dla kategorii
const CATEGORY_ICONS = {
  'Jedzenie': '🍎', 'Zwierzęta': '🐾', 'Dom': '🏠', 'Rodzina': '👨‍👩‍👧',
  'Ubrania': '👕', 'Transport': '🚗', 'Praca': '💼', 'Zdrowie': '❤️',
  'Edukacja': '📚', 'Sport': '⚽', 'Hobby': '🎨', 'Miejsca': '📍',
  'Pogoda': '☀️', 'Czas': '⏰', 'Kolory': '🎨', 'Liczby': '🔢',
  'Czasowniki': '✍️', 'Przymiotniki': '✨', 'Kierunki': '🧭',
  'Zwroty': '💬', 'Ciało': '🫀', 'Meble': '🛋️', 'Przedmioty': '📦',
  'Technologia': '💻', 'Biznes': '📊', 'Kultura': '🎭', 'Nauka': '🔬',
  'Środowisko': '🌿', 'Społeczeństwo': '🌍', 'Emocje': '😊',
  'Komunikacja': '📡', 'Finanse': '💰', 'Przyroda': '🌲',
  'Restauracja': '🍽️', 'Zakupy': '🛍️', 'Podróże': '✈️',
  'Ogólne': '📝', 'Idiomy': '💡', 'Frazale': '🔗',
};

function getCategoryIcon(name) {
  return CATEGORY_ICONS[name] || '📖';
}

// Kolor badge XP
function xpColor(pct) {
  if (pct >= 80) return { color: 'var(--green-bright)', bg: 'rgba(82,183,136,0.1)', border: 'rgba(82,183,136,0.3)' };
  if (pct >= 60) return { color: '#e8a838', bg: 'rgba(232,168,56,0.1)', border: 'rgba(232,168,56,0.3)' };
  return { color: '#e05b5b', bg: 'rgba(224,91,91,0.1)', border: 'rgba(224,91,91,0.3)' };
}

export default function LevelPage() {
  const { level: levelParam } = useParams();
  const levelId = levelParam?.toUpperCase();
  const navigate = useNavigate();

  // Widoki: null = wybór kategorii, 'all' = wszystkie słowa, string = nazwa kategorii
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [mode, setMode] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quizResult, setQuizResult] = useState(null); // wynik po quizie kategorii

  const { getWordProgress, saveCategoryResult, getCategoryProgress, isCategoryCompleted, progress } = useProgress();
  const { categories, loading: catLoading } = useCategories(levelId);

  // Ładuj słowa dla wybranej kategorii lub wszystkich
  const categoryParam = selectedCategory === 'all' ? null : selectedCategory;
  const { words, loading: wordsLoading } = useWords(levelId, categoryParam);

  const level = LEVELS[levelId];
  const totalProgress = getWordProgress(levelId, words.length);

  if (!level) {
    return (
      <div style={{ textAlign: 'center', padding: '120px 24px', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, marginBottom: 16, color: 'var(--text-primary)' }}>Poziom nie istnieje</h2>
        <Link to="/" style={{ color: 'var(--green-bright)' }}>← Wróć na stronę główną</Link>
      </div>
    );
  }

  // Ile kategorii ukończono
  const completedCount = categories.filter(c => isCategoryCompleted(levelId, c.name)).length;
  const totalXP = progress.xp || 0;

  return (
    <>
      <style>{`
        .level-layout {
          max-width: 1200px;
          margin: 0 auto;
          padding: 32px 24px 80px;
        }

        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 14px;
          margin-bottom: 40px;
        }

        .category-card {
          padding: 20px;
          border-radius: 14px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          cursor: pointer;
          transition: all 0.2s;
        }
        .category-card:hover {
          border-color: var(--border-hover);
          transform: translateY(-3px);
          box-shadow: var(--shadow-card);
        }
        .category-card.completed {
          border-color: rgba(82,183,136,0.35);
          background: rgba(82,183,136,0.04);
        }

        .mode-content-box {
          padding: 40px;
          border-radius: 16px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
        }

        .contact-banner {
          margin-top: 40px;
          padding: 28px 32px;
          border-radius: 16px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .mobile-sidebar-toggle { display: none; }
        .sidebar-overlay { display: none; }

        @media (max-width: 768px) {
          .level-layout { padding: 16px 16px 80px; }
          .mobile-sidebar-toggle {
            display: flex; align-items: center; gap: 8px;
            padding: 10px 16px; border-radius: 10px;
            background: var(--bg-card); border: 1px solid var(--border);
            color: var(--text-secondary); font-size: 13px;
            font-family: inherit; cursor: pointer; width: 100%;
            justify-content: center; margin-bottom: 4px;
          }
          .sidebar-overlay {
            display: block; position: fixed; inset: 0;
            background: rgba(0,0,0,0.5); z-index: 99;
          }
          .categories-grid { grid-template-columns: 1fr 1fr; }
          .mode-content-box { padding: 20px 16px; }
          .contact-banner { flex-direction: column; text-align: center; padding: 20px; }
        }
        @media (max-width: 480px) {
          .categories-grid { grid-template-columns: 1fr; }
          .level-layout { padding: 12px 12px 80px; }
        }
        @media (min-width: 769px) {
          .mobile-sidebar-toggle { display: none !important; }
        }
      `}</style>

      <div style={{ minHeight: '100vh', paddingTop: 64 }}>
        {/* Header */}
        <div style={{ borderBottom: '1px solid var(--border)', padding: '28px 24px', background: 'var(--bg-secondary)' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Link to="/" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--green-bright)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              ← Powrót
            </Link>

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: 12, background: 'var(--green-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 700, color: 'white', flexShrink: 0,
                  }}>{levelId}</div>
                  <div>
                    <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, lineHeight: 1.1 }}>
                      Poziom {levelId}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                      {level.description}
                    </p>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {words.length} słów · {completedCount}/{categories.length} kategorii ukończonych
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {/* XP */}
                <div style={{ padding: '16px 20px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)', textAlign: 'center', minWidth: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>XP</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="143 115 98 154" width="16" height="22" style={{ flexShrink: 0 }}>
                      <path fill="var(--green-bright)" d="M 179.449219 115.394531 C 178.957031 115.539062 178.511719 115.882812 178.289062 116.300781 C 177.96875 116.941406 169.613281 136.851562 162.042969 155.066406 C 160.070312 159.785156 155.167969 171.511719 151.171875 181.097656 C 146.660156 191.886719 143.875 198.820312 143.875 199.308594 C 143.875 200.859375 142.71875 200.785156 165.472656 200.90625 L 186.226562 201.03125 L 184.527344 204.226562 C 180.78125 211.132812 176.488281 219.292969 157.558594 255.230469 C 156.25 257.738281 154.230469 261.5 153.09375 263.613281 C 151.960938 265.703125 151.023438 267.617188 151.023438 267.839844 C 151.023438 268.0625 151.296875 268.429688 151.640625 268.652344 C 152.207031 269.019531 152.308594 269.019531 152.824219 268.675781 C 153.6875 268.109375 239.796875 181.882812 240.164062 181.21875 C 240.707031 180.234375 240.582031 178.910156 239.867188 178.074219 L 239.226562 177.3125 L 218.792969 177.3125 C 207.550781 177.3125 198.355469 177.261719 198.355469 177.210938 C 198.355469 177.015625 222.910156 138.03125 231.414062 124.683594 C 234.222656 120.285156 236.074219 117.136719 236.074219 116.792969 C 236.074219 116.449219 235.851562 115.984375 235.554688 115.710938 C 235.0625 115.269531 234.199219 115.246094 207.625 115.195312 C 191.109375 115.171875 179.917969 115.246094 179.449219 115.394531 Z" />
                    </svg>
                    <span style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: 'var(--green-bright)', lineHeight: 1 }}>{totalXP}</span>
                  </div>
                </div>
                {/* Timer */}
                <Timer />
              </div>
            </div>
          </div>
        </div>

        <div className="level-layout">

          {/* ── WIDOK: wybór kategorii ── */}
          {selectedCategory === null && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 24 }}>
                  Wybierz kategorię
                </h2>
                <button
                  onClick={() => { setSelectedCategory('all'); setMode(null); }}
                  style={{
                    padding: '10px 20px', borderRadius: 10, fontSize: 14, fontWeight: 500,
                    background: 'none', border: '1px solid var(--border)',
                    color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  Wszystkie słowa →
                </button>
              </div>

              {catLoading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  Ładowanie kategorii...
                </div>
              ) : (
                <div className="categories-grid">
                  {categories.map(cat => {
                    const catProgress = getCategoryProgress(levelId, cat.name);
                    const completed = isCategoryCompleted(levelId, cat.name);
                    const bestPct = catProgress?.bestPct || 0;
                    const colors = completed ? xpColor(bestPct) : null;

                    return (
                      <div
                        key={cat.name}
                        className={`category-card${completed ? ' completed' : ''}`}
                        onClick={() => { setSelectedCategory(cat.name); setMode(null); setQuizResult(null); }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                          <span style={{ fontSize: 28 }}>{getCategoryIcon(cat.name)}</span>
                          {completed && (
                            <span style={{
                              padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700,
                              background: colors.bg, color: colors.color, border: `1px solid ${colors.border}`,
                            }}>
                              {bestPct}%
                            </span>
                          )}
                        </div>
                        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{cat.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: completed ? 8 : 0 }}>
                          {cat.word_count} słów
                        </div>
                        {completed && (
                          <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                            <div style={{ height: '100%', background: colors.color, width: `${bestPct}%` }} />
                          </div>
                        )}
                        {!completed && catProgress && (
                          <div style={{ fontSize: 11, color: '#e8a838' }}>
                            Próby: {catProgress.attempts}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── WIDOK: wybrana kategoria ── */}
          {selectedCategory !== null && (
            <div>
              {/* Breadcrumb */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: 13, flexWrap: 'wrap' }}>
                <button
                  onClick={() => { setSelectedCategory(null); setMode(null); setQuizResult(null); }}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, padding: 0 }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--green-bright)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  ← Kategorie
                </button>
                {selectedCategory !== 'all' && (
                  <>
                    <span style={{ color: 'var(--text-muted)' }}>/</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {getCategoryIcon(selectedCategory)} {selectedCategory}
                    </span>
                  </>
                )}
              </div>

              {/* Tryby nauki */}
              {!mode && (
                <div>
                  {wordsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      Ładowanie słów...
                    </div>
                  ) : (
                    <>
                      {/* Info o kategorii */}
                      <div style={{ marginBottom: 24, padding: '20px 24px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                          {selectedCategory !== 'all' && (
                            <span style={{ fontSize: 36 }}>{getCategoryIcon(selectedCategory)}</span>
                          )}
                          <div>
                            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
                              {selectedCategory === 'all' ? 'Wszystkie słowa' : selectedCategory}
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
                              {words.length} słów do nauki
                            </p>
                          </div>
                        </div>
                        {/* Podgląd słów */}
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {words.slice(0, 8).map(w => (
                            <span key={w.id} style={{
                              padding: '4px 10px', borderRadius: 20, fontSize: 12,
                              background: 'var(--green-glow)', border: '1px solid var(--border-hover)',
                              color: 'var(--green-bright)',
                            }}>{w.english}</span>
                          ))}
                          {words.length > 8 && (
                            <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, color: 'var(--text-muted)' }}>
                              +{words.length - 8} więcej
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Poprzedni wynik */}
                      {selectedCategory !== 'all' && (() => {
                        const prev = getCategoryProgress(levelId, selectedCategory);
                        if (!prev) return null;
                        const c = xpColor(prev.bestPct);
                        return (
                          <div style={{ marginBottom: 20, padding: '14px 18px', borderRadius: 10, background: c.bg, border: `1px solid ${c.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                            <span style={{ color: c.color, fontSize: 13 }}>
                              Najlepszy wynik: <strong>{prev.bestPct}%</strong> · Prób: {prev.attempts}
                            </span>
                            <span style={{ color: c.color, fontSize: 13 }}>
                              XP z kategorii: {prev.xpTotal || 0}
                            </span>
                          </div>
                        );
                      })()}

                      {/* Przyciski trybów */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 32 }}>
                        {MODES.map(m => (
                          <button
                            key={m.id}
                            onClick={() => setMode(m.id)}
                            style={{
                              padding: '18px 20px', borderRadius: 12, textAlign: 'left',
                              background: 'var(--bg-card)', border: '1px solid var(--border)',
                              color: 'var(--text-secondary)', cursor: 'pointer',
                              transition: 'all 0.2s', fontFamily: 'inherit',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.background = 'var(--bg-card-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                          >
                            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{m.label}</div>
                            <div style={{ fontSize: 12, opacity: 0.7 }}>{m.desc}</div>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Quiz / Fiszki */}
              {mode && (
                <div>
                  <div className="mode-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
                      {MODES.find(m => m.id === mode)?.label}
                      {selectedCategory !== 'all' && (
                        <span style={{ fontSize: 14, color: 'var(--text-muted)', marginLeft: 12, fontFamily: 'var(--font-sans)' }}>
                          — {selectedCategory}
                        </span>
                      )}
                    </h2>
                    <button onClick={() => setMode(null)} style={{
                      padding: '8px 16px', borderRadius: 8, fontSize: 13,
                      background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)',
                      cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
                    }}>
                      ← Wróć
                    </button>
                  </div>

                  <div className="mode-content-box">
                    {mode === 'flashcards' && (
                      <Flashcards words={words} level={levelId} />
                    )}
                    {mode === 'test' && (
                      <Quiz
                        words={words} level={levelId} quizType="full"
                        category={selectedCategory !== 'all' ? selectedCategory : null}
                        onFinish={(correct, total, pct) => {
                          if (selectedCategory !== 'all') {
                            const xp = saveCategoryResult({ level: levelId, category: selectedCategory, correct, total, pct });
                            setQuizResult({ correct, total, pct, xp });
                          }
                          setMode(null);
                        }}
                      />
                    )}
                    {mode === 'test6' && (
                      <Quiz
                        words={words} level={levelId} quizType="6"
                        category={selectedCategory !== 'all' ? selectedCategory : null}
                        onFinish={(correct, total, pct) => {
                          if (selectedCategory !== 'all') {
                            const xp = saveCategoryResult({ level: levelId, category: selectedCategory, correct, total, pct });
                            setQuizResult({ correct, total, pct, xp });
                          }
                          setMode(null);
                        }}
                      />
                    )}
                    {mode === 'test8' && (
                      <Quiz
                        words={words} level={levelId} quizType="8"
                        category={selectedCategory !== 'all' ? selectedCategory : null}
                        onFinish={(correct, total, pct) => {
                          if (selectedCategory !== 'all') {
                            const xp = saveCategoryResult({ level: levelId, category: selectedCategory, correct, total, pct });
                            setQuizResult({ correct, total, pct, xp });
                          }
                          setMode(null);
                        }}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Wynik po quizie kategorii */}
              {quizResult && !mode && selectedCategory !== 'all' && (
                <div style={{
                  marginTop: 20, padding: '20px 24px', borderRadius: 14,
                  background: xpColor(quizResult.pct).bg,
                  border: `1px solid ${xpColor(quizResult.pct).border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15, color: xpColor(quizResult.pct).color }}>
                      {quizResult.pct >= 80 ? '🏆 Świetny wynik!' : quizResult.pct >= 60 ? '👍 Dobry wynik!' : '📚 Ćwicz dalej!'}
                      {' '}Wynik: {quizResult.pct}%
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                      {quizResult.correct} z {quizResult.total} · +{quizResult.xp} XP zdobyte
                    </div>
                  </div>
                  <button
                    onClick={() => setQuizResult(null)}
                    style={{
                      padding: '8px 16px', borderRadius: 8, fontSize: 13,
                      background: 'none', border: '1px solid var(--border)',
                      color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'inherit',
                    }}
                  >
                    Zamknij
                  </button>
                </div>
              )}

              {/* Zmień poziom */}
              <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 10 }}>
                  Zmień poziom
                </div>
                <select
                  defaultValue={levelId}
                  onChange={e => { setSelectedCategory(null); setMode(null); navigate(`/levels/${e.target.value.toLowerCase()}`); }}
                  style={{
                    padding: '10px 14px', borderRadius: 8, fontSize: 13,
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontFamily: 'inherit', outline: 'none',
                  }}
                >
                  {Object.keys(LEVELS).map(l => (
                    <option key={l} value={l}>{LEVELS[l].label}</option>
                  ))}
                </select>
              </div>

              {/* Contact */}
              <div className="contact-banner">
                <div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 17, marginBottom: 4 }}>
                    Potrzebujesz pomocy z poziomem {levelId}?
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                    Nasi nauczyciele chętnie odpowiedzą na pytania.
                  </p>
                </div>
                <Link to="/#contact" style={{
                  padding: '11px 22px', borderRadius: 10, fontWeight: 500, fontSize: 13,
                  background: 'var(--green-glow)', border: '1px solid var(--border-hover)',
                  color: 'var(--green-bright)', whiteSpace: 'nowrap', transition: 'all 0.2s', display: 'inline-block',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(82,183,136,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--green-glow)'}
                >
                  ✉️ Kontakt →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}