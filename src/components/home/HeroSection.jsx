import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

// Wrzuć wideo do src/assets/ jako hero.mp4 (albo hero.webm / hero.mov).
// Najlepiej MP4 (H.264), 10–20 s, bez dźwięku, do ~5–8 MB.
// Gdy pliku brak, strona działa dalej — zamiast wideo pokazuje się gradient.
const videoFiles = import.meta.glob('../../assets/hero.{mp4,webm,mov}', {
  eager: true,
  import: 'default',
});
const heroVideo = Object.values(videoFiles)[0] ?? null;

export default function HeroSection() {
  const videoRef = useRef(null);

  // Autoodtwarzanie działa tylko z wyciszonym wideo — ustawiamy to jawnie,
  // bo React nie zawsze przenosi atrybut `muted` do DOM.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.muted = true;

    // Szanujemy ustawienie „ogranicz ruch” w systemie
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (mq.matches) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const scrollToAbout = (e) => {
    e.preventDefault();
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-video-section">
      <style>{CSS}</style>

      {/* Tło: zapętlone wideo (lub gradient, gdy brak pliku) */}
      {heroVideo ? (
        <video
          ref={videoRef}
          className="hero-video"
          src={heroVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
        />
      ) : (
        <div className="hero-video hero-video-fallback" aria-hidden="true" />
      )}

      {/* Treść na środku */}
      <div className="hero-content">
        <h1 className="hero-title">
          Naucz się <em>angielskiego</em> skutecznie
        </h1>

        <p className="hero-lead">
          Platforma, która pomoże Ci w progresywnej nauce słownictwa języka angielskiego.
          Od A1 do C2 — krok po kroku.
        </p>

        <div className="hero-buttons">
          <Link to="/levels/a1" className="hero-btn">
            Rozpocznij naukę →
          </Link>
          <a href="#about" onClick={scrollToAbout} className="hero-btn">
            Dowiedz się więcej
          </a>
        </div>
      </div>
    </section>
  );
}

const CSS = `
.hero-video-section {
  position: relative;
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 110px 24px 90px;
  isolation: isolate;
  /* Tło pod animacją zawsze przezroczyste — niezależnie od motywu */
  background: transparent !important;
}

/* Animacja bez nakładek i filtrów, w każdym motywie */
.hero-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -1;
  pointer-events: none;
  background: transparent !important;
  filter: none !important;
  mix-blend-mode: normal !important;
  opacity: 1 !important;
}
.hero-video-fallback {
  background:
    radial-gradient(ellipse 60% 50% at 30% 30%, rgba(82, 183, 136, 0.35), transparent 70%),
    radial-gradient(ellipse 50% 60% at 75% 70%, rgba(45, 106, 79, 0.45), transparent 70%) !important;
}

.hero-content {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: heroIn 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.hero-title {
  font-family: var(--font-serif);
  font-weight: 400;
  font-size: clamp(30px, 4.4vw, 60px);
  line-height: 1.1;
  letter-spacing: -0.015em;
  margin-bottom: 20px;
  /* Tekst w hero zawsze biały — niezależnie od motywu */
  color: #fff;
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.25);
}
.hero-title em {
  color: #52b788;
  font-style: italic;
}

.hero-lead {
  font-size: clamp(15px, 1.5vw, 17px);
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.7;
  max-width: 680px;
  margin-bottom: 36px;
}

.hero-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}
.hero-btn {
  display: inline-block;
  padding: 13px 28px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fff;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.85);
  transition: background 0.2s, color 0.2s, transform 0.2s;
}
.hero-btn:hover {
  background: #fff;
  color: #0d1117;
  transform: translateY(-2px);
}
.hero-btn:focus-visible {
  outline: 2px solid #52b788;
  outline-offset: 3px;
}

@keyframes heroIn {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

@media (min-width: 900px) {
  .hero-title { white-space: nowrap; }
}

@media (prefers-reduced-motion: reduce) {
  .hero-content { animation: none; }
}

@media (max-width: 480px) {
  .hero-video-section { padding: 100px 16px 88px; }
  .hero-buttons { flex-direction: column; width: 100%; }
  .hero-btn { width: 100%; text-align: center; }
}
`;