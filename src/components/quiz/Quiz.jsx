import { useState } from 'react';
import { useProgress } from '../../hooks/useProgress';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Buduje opcje odpowiedzi — dystraktory z puli polskich tłumaczeń
function buildOptions(correctPolish, allWords, count) {
  const pool = allWords
    .map(w => w.polish)
    .filter(p => p !== correctPolish);

  const distractors = shuffle(pool).slice(0, count - 1);
  return shuffle([correctPolish, ...distractors]);
}

// Liczba kafli (opcji odpowiedzi) zależna od trybu
function getOptionCount(quizType) {
  if (quizType === '6') return 6;
  if (quizType === '8') return 8;
  return 4;
}

export default function Quiz({ words, questions, level, quizType = 'full', category = null, onFinish = null }) {
  // Używamy words jeśli dostępne (z bazy), fallback na questions
  const wordPool = words && words.length > 0 ? words : (questions || []).map(q => ({
    id: q.id,
    english: q.question?.replace('What does "', '').replace('" mean in Polish?', '') || q.question,
    polish: q.correct,
    pronunciation: '',
    sentence: '',
    category: '',
  }));

  const optionCount = getOptionCount(quizType);

  // Talia = wszystkie słowa z bazy (nie ograniczamy liczby pytań)
  const [deck] = useState(() => {
    const shuffled = shuffle(wordPool);
    return shuffled.map(w => ({
      id: w.id,
      english: w.english,
      polish: w.polish,
      pronunciation: w.pronunciation,
      sentence: w.sentence,
      options: buildOptions(w.polish, wordPool, Math.min(optionCount, wordPool.length)),
    }));
  });

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const { saveQuizResult } = useProgress();

  const current = deck[index];
  const gridCols = optionCount === 8 ? '1fr 1fr' : optionCount === 6 ? '1fr 1fr 1fr' : '1fr 1fr';

  const handleAnswer = (answer) => {
    if (selected !== null || !current) return;
    setSelected(answer);
    const isCorrect = answer.toLowerCase().trim() === current.polish.toLowerCase().trim();
    const newAnswers = [...answers, {
      english: current.english,
      correct: current.polish,
      given: answer,
      isCorrect,
    }];
    setAnswers(newAnswers);

    setTimeout(() => {
      if (index >= deck.length - 1) {
        finishQuiz(newAnswers);
      } else {
        setIndex(i => i + 1);
        setSelected(null);
      }
    }, 900);
  };

  const finishQuiz = (allAnswers) => {
    const correct = allAnswers.filter(a => a.isCorrect).length;
    const pct = Math.round((correct / allAnswers.length) * 100);
    const xpEarned = Math.round(pct * 0.5);
    saveQuizResult({
      level, type: quizType, correct,
      total: allAnswers.length, pct, xpEarned,
      date: new Date().toISOString(),
    });
    if (onFinish) {
      onFinish(correct, allAnswers.length, pct);
    }
    setFinished(true);
  };

  const handleRetry = () => {
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
  };

  // ── EKRAN WYNIKÓW ──
  if (finished) {
    const correct = answers.filter(a => a.isCorrect).length;
    const pct = Math.round((correct / answers.length) * 100);
    const wrongAnswers = answers.filter(a => !a.isCorrect);

    return (
      <div style={{ padding: '24px 0 16px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>
            {pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '📚'}
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, marginBottom: 10 }}>
            Wynik: {pct}%
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
            {correct} z {answers.length} odpowiedzi poprawnych · +{Math.round(pct * 0.5)} XP
          </p>
          <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, maxWidth: 320, margin: '0 auto 28px' }}>
            <div style={{
              height: '100%', borderRadius: 4,
              background: pct >= 80 ? 'var(--green-bright)' : pct >= 60 ? '#e8a838' : '#e05b5b',
              width: `${pct}%`, transition: 'width 1s ease',
            }} />
          </div>
          <button onClick={handleRetry} style={{
            padding: '12px 28px', borderRadius: 10, fontWeight: 500, fontSize: 14,
            background: 'var(--green-primary)', color: 'white', cursor: 'pointer',
            border: 'none', transition: 'all 0.2s', fontFamily: 'inherit',
          }}>
            Spróbuj ponownie
          </button>
        </div>

        {wrongAnswers.length > 0 && (
          <div>
            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, marginBottom: 16, color: '#e05b5b' }}>
              Błędne odpowiedzi ({wrongAnswers.length})
            </h4>
            {wrongAnswers.map((a, i) => (
              <div key={i} style={{
                padding: '16px 20px', borderRadius: 10, marginBottom: 10,
                background: 'rgba(224,91,91,0.06)', border: '1px solid rgba(224,91,91,0.2)',
              }}>
                <div style={{
                  fontFamily: 'var(--font-serif)', fontSize: 18,
                  marginBottom: 8, color: 'var(--text-primary)',
                }}>
                  {a.english}
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <span style={{ color: '#e05b5b', fontSize: 13 }}>✗ {a.given}</span>
                  <span style={{ color: 'var(--green-bright)', fontSize: 13 }}>✓ {a.correct}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!current) return null;

  // ── EKRAN PYTANIA ──
  return (
    <div>
      <style>{`
        .quiz-grid {
          display: grid;
          grid-template-columns: ${gridCols};
          gap: 10px;
        }
        @media (max-width: 480px) {
          .quiz-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .quiz-grid-3col { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>

      {/* Progress */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 14, fontSize: 13, color: 'var(--text-secondary)',
      }}>
        <span>Pytanie {index + 1} z {deck.length}</span>
        <span style={{ color: 'var(--green-bright)' }}>
          {answers.filter(a => a.isCorrect).length} ✓
        </span>
      </div>
      <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, marginBottom: 32, overflow: 'hidden' }}>
        <div style={{
          height: '100%', background: 'var(--green-bright)',
          width: `${(index / deck.length) * 100}%`, transition: 'width 0.3s',
        }} />
      </div>

      {/* Pytanie — tylko słowo po angielsku */}
      <div style={{
        padding: 'clamp(28px, 5vw, 48px)', borderRadius: 16, marginBottom: 28,
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        textAlign: 'center',
      }}>
        <div style={{
          fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
          color: 'var(--text-muted)', marginBottom: 20,
        }}>
          Co znaczy po polsku?
        </div>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(32px, 6vw, 52px)',
          lineHeight: 1.2, color: 'var(--text-primary)',
          marginBottom: current.pronunciation ? 12 : 0,
        }}>
          {current.english}
        </div>
        {current.pronunciation && (
          <div style={{ fontSize: 14, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            {current.pronunciation}
          </div>
        )}
      </div>

      {/* Opcje */}
      <div className={`quiz-grid${optionCount === 6 ? ' quiz-grid-3col' : ''}`}>
        {current.options.map((opt) => {
          let bg = 'var(--bg-card)', border = 'var(--border)', color = 'var(--text-primary)';
          if (selected !== null) {
            if (opt === current.polish) {
              bg = 'rgba(82,183,136,0.1)'; border = 'rgba(82,183,136,0.4)'; color = 'var(--green-bright)';
            } else if (opt === selected && opt !== current.polish) {
              bg = 'rgba(224,91,91,0.1)'; border = 'rgba(224,91,91,0.4)'; color = '#e05b5b';
            }
          }
          return (
            <button
              key={opt}
              onClick={() => handleAnswer(opt)}
              disabled={selected !== null}
              style={{
                padding: '18px 20px', borderRadius: 12, fontSize: 14,
                background: bg, border: `1px solid ${border}`, color,
                cursor: selected !== null ? 'default' : 'pointer',
                transition: 'all 0.2s', textAlign: 'left', fontFamily: 'inherit',
                lineHeight: 1.4,
              }}
              onMouseEnter={e => { if (selected === null) { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.background = 'var(--bg-card-hover)'; }}}
              onMouseLeave={e => { if (selected === null) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
