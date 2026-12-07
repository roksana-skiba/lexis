import { useTimer } from '../../hooks/useTimer';

export default function Timer() {
  const { formatted, isRunning, isFinished, progress, toggle, reset } = useTimer(600);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 12,
      padding: '20px', background: 'var(--bg-secondary)',
      border: '1px solid var(--border)', borderRadius: 12,
      minWidth: 200,
    }}>
      {/* Time display */}
      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: isFinished ? 24 : 32,
          color: isFinished ? '#e05b5b' : progress > 80 ? '#e8a838' : 'var(--green-bright)',
          letterSpacing: '0.05em',
          transition: 'color 0.5s',
        }}>
          {isFinished ? 'Czas!' : formatted}
        </div>
        {isFinished && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, animation: 'pulse 1s ease-in-out infinite' }}>
            Sesja zakończona
          </div>
        )}
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 2,
          width: `${progress}%`,
          background: isFinished ? '#e05b5b' : progress > 80 ? '#e8a838' : 'var(--green-bright)',
          transition: 'width 1s linear, background 0.5s',
        }} />
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={toggle}
          disabled={isFinished}
          style={{
            flex: 1, padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 500,
            background: isRunning ? 'rgba(232,90,90,0.1)' : 'var(--green-glow)',
            border: `1px solid ${isRunning ? 'rgba(232,90,90,0.3)' : 'var(--border-hover)'}`,
            color: isRunning ? '#e05b5b' : 'var(--green-bright)',
            cursor: isFinished ? 'not-allowed' : 'pointer',
            opacity: isFinished ? 0.5 : 1,
            transition: 'all 0.2s',
            fontFamily: 'inherit',
          }}
        >
          {isRunning ? '⏸ Pauza' : '▶ Start'}
        </button>
        <button
          onClick={reset}
          style={{
            padding: '8px 12px', borderRadius: 8, fontSize: 12,
            background: 'none', border: '1px solid var(--border)',
            color: 'var(--text-muted)', cursor: 'pointer',
            transition: 'all 0.2s', fontFamily: 'inherit',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          ↺
        </button>
      </div>
    </div>
  );
}
