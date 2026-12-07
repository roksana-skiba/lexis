import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LEVELS } from '../data/words';
import HeroSection from '../components/home/HeroSection';

const levelKeys = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export default function HomePage() {
  const [activeLevel, setActiveLevel] = useState(null);

  return (
    <div>
      <style>{`
        /* ── ABOUT ── */
        .about-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: stretch;
        }
        .about-features {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          grid-auto-rows: 1fr;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        /* ── ACCORDION ── */
        .accordion-header {
          width: 100%;
          display: flex;
          align-items: center;
          padding: 20px 24px;
          gap: 20px;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-primary);
          font-family: inherit;
          text-align: left;
        }
        .accordion-meta {
          display: flex;
          align-items: center;
          gap: 24px;
          font-size: 13px;
          color: var(--text-muted);
        }

        /* ── CONTACT ── */
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: start;
        }

        /* ── FOOTER ── */
        .footer-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        /* ── TABLET ── */
        @media (max-width: 900px) {
          .about-grid { grid-template-columns: 1fr; gap: 48px; }
          .contact-grid { grid-template-columns: 1fr; gap: 40px; }
        }

        /* ── MOBILE ── */
        @media (max-width: 768px) {
          .about-features { grid-template-columns: 1fr; gap: 10px; }
          .stats-grid { grid-template-columns: 1fr 1fr; gap: 12px; }
          .accordion-header { padding: 16px; gap: 12px; }
          .accordion-meta { display: none; }
          .contact-grid { gap: 32px; }
          .footer-inner { flex-direction: column; text-align: center; gap: 12px; }
        }

        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      {/* ── HERO ── */}
      <HeroSection />

      {/* ── ABOUT ── */}
      <section id="about" style={{
        background: 'var(--bg-secondary)',
        padding: 'clamp(60px, 10vw, 120px) 24px',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="about-grid">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--green-bright)', fontWeight: 600 }}>O nas</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(32px, 5vw, 60px)', lineHeight: 1.1, marginTop: 16, marginBottom: 24 }}>
                Nauka języka<br />inaczej
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 16, marginBottom: 20 }}>
                Ucz się angielskiego szybciej i skuteczniej. Nasza platforma pomaga opanować słownictwo w praktyczny sposób — przez fiszki, powtórki i quizy.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 16, marginBottom: 32 }}>
                Dopasuj naukę do swojego poziomu i rozwijaj zasób słów krok po kroku. Prosto, wygodnie i wtedy, kiedy chcesz.
              </p>
              <div className="about-features" style={{ flexGrow: 1, alignContent: 'stretch' }}>
                {['Fiszki z animacją', 'Quizy z XP', 'Progress tracking', 'Mobile first'].map(f => (
                  <div key={f} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '12px 16px', borderRadius: 8,
                    background: 'var(--green-glow)', border: '1px solid var(--border-hover)',
                    fontSize: 13, color: 'var(--green-light)',
                  }}>
                    <span style={{ color: 'var(--green-bright)', flexShrink: 0 }}>✓</span> {f}
                  </div>
                ))}
              </div>
            </div>

            <div className="stats-grid">
              {[
                { n: '2000+', l: 'Słówek w bazie', icon: <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 384 384" fill="none" stroke="currentColor" strokeWidth="15"><rect x="154" y="162" width="127" height="102" rx="11" ry="11"/><rect x="130" y="141" width="127" height="102" rx="11" ry="11"/><rect x="107" y="118" width="127" height="102" rx="11" ry="11"/></svg> },
                { n: '6', l: 'Poziomów CEFR', icon: <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 384 384" fill="currentColor"><path d="M184.848 169.383c4.972 0 9.597 1.332 13.73 3.488l7.406-7.41c-6.156-3.851-13.36-6.175-21.136-6.175-22.074 0-40.04 17.965-40.04 40.043 0 22.074 17.966 40.039 40.04 40.039 22.078 0 40.039-17.969 40.039-40.039 0-7.715-2.297-14.868-6.094-20.984l-7.406 7.402c2.106 4.098 3.406 8.668 3.406 13.582 0 16.512-13.43 29.945-29.945 29.945-16.512 0-29.945-13.433-29.945-29.945 0-16.512 13.433-29.946 29.945-29.946zM219.285 146.926l-1.043 11.988-27.078 27.074c-1.918-.914-4.047-1.465-6.317-1.465-8.176 0-14.805 6.629-14.805 14.805 0 8.18 6.629 14.808 14.805 14.808 8.176 0 14.805-6.629 14.805-14.808 0-2.21-.516-4.285-1.383-6.168l27.11-27.109 11.988-1.043 31.582-31.586-19.809 1.727 1.727-19.805zM239.18 168.902l-3.07.266c5.23 8.86 8.293 19.149 8.293 30.16 0 32.836-26.719 59.555-59.555 59.555-32.836 0-59.555-26.723-59.555-59.555 0-32.836 26.719-59.554 59.555-59.554 11.062 0 21.394 3.086 30.281 8.363l.262-3.023 5.355-5.356c-10.496-6.352-22.754-10.078-35.898-10.078-38.403 0-69.649 31.242-69.649 69.648 0 38.402 31.246 69.649 69.649 69.649 38.402 0 69.648-31.247 69.648-69.649 0-13.082-3.687-25.285-9.988-35.754z"/></svg> },
                { n: '4', l: 'Tryby nauki', icon: <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 384 384" fill="currentColor"><path d="M179.449 115.395c-.492.144-.938.488-1.16.906-.32.641-8.676 20.551-16.246 38.766-1.973 4.719-6.875 16.445-10.871 26.031-4.512 10.789-7.297 17.723-7.297 18.211 0 1.551-1.156 1.477 21.598 1.598l20.754.125-1.7 3.195c-3.745 6.907-8.038 15.067-26.968 51.005-1.308 2.508-3.328 6.27-4.465 8.383-1.133 2.09-2.07 4.004-2.07 4.226 0 .223.273.59.617.813.567.367.668.367 1.184.023.863-.566 86.972-86.793 87.34-87.457.543-.984.418-2.308-.297-3.144l-.64-.762h-20.435c-11.242 0-20.437-.05-20.437-.102 0-.195 24.555-39.18 33.059-52.527 2.808-4.398 4.66-7.547 4.66-7.891 0-.344-.223-.809-.52-1.082-.492-.442-1.355-.465-27.93-.516-16.515-.024-27.707.05-28.175.199z"/></svg> },
                { n: '100%', l: 'Za darmo', icon: <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 384 384" fill="currentColor"><path d="M178.36 160.285l-9.138-4.586c-9.75-6.07-23.836-21.34-14.5-32.76 8.035-9.833 22.301-1.271 28.481 6.71 3.8 4.905 5.472 10.518 8.234 15.905.422.828.422 3.524 2.285 1.563.379-.403 2.055-8.301 3.11-10.625 1.531-3.383 3.418-6.735 5.71-9.657 23.697-30.191 47.361 5.485 15.705 26.676l-12.438 6.777h46.668c.309 0 3 1.703 3.293 2.195.875 1.445 1.008 21.058.328 23.379-1.398 4.765-9.66 2.425-9.66 2.964v21.953h-50.512v-47.2h-7.684v47.2h-50.511v-21.954c0-.539-8.262 2.801-9.66-1.964-.68-2.32-.547-21.933.328-23.378.297-.492 2.984-2.195 3.293-2.195h46.668zm19.77-4.395c12.109-2.363 28.671-12.195 29.66-25.805.789-10.859-7.313-11.53-14.836-6.015-9.305 6.82-15.313 20.371-14.824 31.82zm-9.895 0c.992-10.355-17.145-40.015-28.64-30.27-11.465 9.715 17.41 33.387 28.64 30.27zm0 0M197.574 218.46h47.215c.117 0 1.648 1.532 1.648 1.649v43.902c0 .574-3.39 4.942-3.843 4.942h-45.02c-.117 0-1.648-1.532-1.648-1.649V219.46c0-.3 1.285-1.09 1.648-1zm-9.332 1.098v47.746c0 .117-1.532 1.649-1.649 1.649h-45.019c-1.14 0-3.843-2.7-3.843-3.844v-45.55z"/></svg> },
              ].map(({ n, l, icon }) => (
                <div key={l} style={{
                  padding: '28px 24px', borderRadius: 12, textAlign: 'center',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  transition: 'all 0.3s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
                >
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8, color: 'var(--green-bright)' }}>{icon}</div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: 'var(--green-bright)' }}>{n}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── LEVELS ACCORDION ── */}
      <section id="levels" style={{ padding: 'clamp(60px, 10vw, 120px) 24px', background: 'var(--bg-primary)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'clamp(32px, 6vw, 64px)' }}>
            <span style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--green-bright)', fontWeight: 600 }}>Poziomy CEFR</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(32px, 5vw, 56px)', marginTop: 16, lineHeight: 1.1 }}>
              Wybierz swój poziom
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 16, maxWidth: 480, margin: '16px auto 0', fontSize: 15 }}>
              Sześć poziomów zgodnych ze standardem CEFR. Każdy zawiera słownictwo, fiszki i quizy.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {levelKeys.map((lvl) => {
              const level = LEVELS[lvl];
              const isOpen = activeLevel === lvl;

              return (
                <div key={lvl} style={{
                  border: `1px solid ${isOpen ? 'var(--border-hover)' : 'var(--border)'}`,
                  borderRadius: 12,
                  background: isOpen ? 'var(--bg-card)' : 'transparent',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                }}>
                  <button
                    className="accordion-header"
                    onClick={() => setActiveLevel(isOpen ? null : lvl)}
                  >
                    <div style={{
                      width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                      background: isOpen ? 'var(--green-primary)' : 'var(--bg-card)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-serif)',
                      color: isOpen ? 'white' : 'var(--green-bright)',
                      transition: 'all 0.3s',
                      border: `1px solid ${isOpen ? 'var(--green-primary)' : 'var(--border)'}`,
                    }}>
                      {lvl}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{level.label}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{level.description}</div>
                    </div>
                    <div className="accordion-meta">
                      <span>{level.wordCount} słów</span>
                      <span style={{
                        transform: isOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.3s',
                        color: isOpen ? 'var(--green-bright)' : 'var(--text-muted)',
                        display: 'flex',
                      }}>
                        <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
                      </span>
                    </div>
                    {/* Chevron always visible on mobile */}
                    <span style={{
                      display: 'none',
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.3s',
                      color: isOpen ? 'var(--green-bright)' : 'var(--text-muted)',
                      flexShrink: 0,
                    }} className="chevron-mobile">
                      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
                    </span>
                  </button>

                  {/* Accordion content */}
                  <div style={{
                    maxHeight: isOpen ? 500 : 0,
                    overflow: 'hidden',
                    transition: 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}>
                    <div style={{ padding: '0 16px 20px', borderTop: '1px solid var(--border)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, paddingTop: 20 }}>
                        {/* Modes */}
                        <div>
                          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>Tryby nauki</div>
                          {['Fiszki', 'Test', 'Test 6 kafli', 'Test 8 kafli'].map(mode => (
                            <div key={mode} style={{
                              padding: '8px 12px', marginBottom: 6, borderRadius: 8,
                              background: 'var(--bg-secondary)', fontSize: 13,
                              color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8,
                            }}>
                              <span style={{ color: 'var(--green-bright)', fontSize: 11 }}>●</span> {mode}
                            </div>
                          ))}
                        </div>
                        {/* Topics */}
                        <div>
                          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>Tematy</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {level.topics.map(t => (
                              <span key={t} style={{
                                padding: '5px 12px', borderRadius: 20,
                                background: 'rgba(82,183,136,0.08)', border: '1px solid rgba(82,183,136,0.15)',
                                fontSize: 12, color: 'var(--green-light)',
                              }}>{t}</span>
                            ))}
                          </div>
                        </div>
                        {/* CTA */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                          <Link
                            to={`/levels/${lvl.toLowerCase()}`}
                            style={{
                              display: 'block', textAlign: 'center',
                              padding: '12px 20px', borderRadius: 10,
                              background: 'var(--green-primary)', color: 'white',
                              fontWeight: 500, fontSize: 14, transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--green-accent)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'var(--green-primary)'}
                          >
                            Rozpocznij {lvl} →
                          </Link>
                          <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                            {level.wordCount} słówek do opanowania
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" style={{
        padding: 'clamp(60px, 10vw, 120px) 24px',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="contact-grid">
            <div>
              <span style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--green-bright)', fontWeight: 600 }}>Kontakt</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(28px, 4vw, 48px)', marginTop: 16, lineHeight: 1.1, marginBottom: 24 }}>
                Masz pytania?
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 32 }}>
                Platforma do nauki angielskiego. Skontaktuj się z nami — odpowiemy najszybciej jak to możliwe.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: 'var(--text-secondary)', fontSize: 14 }}>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)', flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/>
                    </svg>
                  </span>
                  contact@lexis.pl
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: 'var(--text-secondary)', fontSize: 14 }}>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)', flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/>
                    </svg>
                  </span>
                  Kraków, Polska
                </div>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '28px 24px', fontSize: 13, color: 'var(--text-muted)' }}>
        <div className="footer-inner">
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: 16, color: 'var(--text-primary)' }}>Lexis</span>
          <span style={{ textAlign: 'center' }}>Praca licencjacka Roksana Skiba</span>
          <div style={{ display: 'flex', gap: 24 }}>
            {['A1', 'B1', 'C1'].map(l => (
              <Link key={l} to={`/levels/${l.toLowerCase()}`} style={{ color: 'var(--text-muted)', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--green-bright)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const API = import.meta.env.DEV
      ? 'api'
      : '/~23_skiba/lexis/api';
    await fetch(`${API}/contact.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
  } catch (err) {
    console.error('Błąd wysyłania:', err);
  }
  setSent(true);
};

  if (sent) return (
    <div style={{ padding: '40px', textAlign: 'center', border: '1px solid var(--border-hover)', borderRadius: 16 }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>✓</div>
      <div style={{ color: 'var(--green-bright)', fontWeight: 600, marginBottom: 8 }}>Wiadomość wysłana!</div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Odpiszemy wkrótce.</div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {[
        { id: 'name', label: 'Twoje imię', type: 'text' },
        { id: 'email', label: 'Email', type: 'email' },
        { id: 'subject', label: 'Temat', type: 'text' },
      ].map(({ id, label, type }) => (
        <input
          key={id} type={type} placeholder={label} required
          value={form[id]}
          onChange={e => setForm(f => ({ ...f, [id]: e.target.value }))}
          style={{
            padding: '14px 16px', borderRadius: 10, fontSize: 14,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.2s',
            fontFamily: 'inherit', width: '100%',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--border-hover)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
      ))}
      <textarea
        placeholder="Twoja wiadomość..." required rows={4}
        value={form.message}
        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
        style={{
          padding: '14px 16px', borderRadius: 10, fontSize: 14,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          color: 'var(--text-primary)', outline: 'none', resize: 'vertical',
          fontFamily: 'inherit', transition: 'border-color 0.2s', width: '100%',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--border-hover)'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
      />
      <button type="submit" style={{
        padding: '14px', borderRadius: 10, fontWeight: 500, fontSize: 14,
        background: 'var(--green-primary)', color: 'white', cursor: 'pointer',
        transition: 'all 0.2s', fontFamily: 'inherit', border: 'none',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--green-accent)'}
      onMouseLeave={e => e.currentTarget.style.background = 'var(--green-primary)'}
      >
        Wyślij wiadomość
      </button>
    </form>
  );
}