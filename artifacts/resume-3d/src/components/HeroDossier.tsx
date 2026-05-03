import { useEffect, useRef, useState } from 'react';
import { Download, Mail } from 'lucide-react';

interface HeroDossierProps {
  onScrollContact: () => void;
}

const NAME_TARGET = 'N.PRATAP';
const ROLES = [
  'Senior Full-Stack Developer',
  'Backend Systems Architect',
  'Cloud & Distributed Systems',
  'AI / ML Pipeline Builder',
  'NestJS · Django · AWS',
];

const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#________ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Hook: scramble-reveal a target string.
 * Letters lock in left-to-right; locked letters stop changing.
 */
function useScrambleReveal(target: string, durationMs: number = 1600) {
  const [text, setText] = useState(target.replace(/./g, ' '));
  const [done, setDone] = useState(false);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // ease-out
      const lockedCount = Math.floor(target.length * (1 - Math.pow(1 - t, 2.5)));
      const out = target
        .split('')
        .map((ch, i) => {
          if (i < lockedCount) return ch;
          if (ch === ' ' || ch === '.') return ch;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');
      setText(out);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setText(target);
        setDone(true);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return { text, done };
}

/** Hook: cycle through an array of strings, with typing-in animation per cycle. */
function useTypingCycle(items: string[], displayMs: number = 2800, typeMs: number = 50) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState(items[0]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const cycle = () => {
      const next = (idx + 1) % items.length;
      const target = items[next];
      // erase
      let len = items[idx].length;
      const erase = () => {
        if (cancelled) return;
        setText(items[idx].slice(0, len));
        if (len > 0) {
          len--;
          timer = setTimeout(erase, typeMs / 2);
        } else {
          // type
          let i = 0;
          const type = () => {
            if (cancelled) return;
            setText(target.slice(0, i));
            if (i < target.length) {
              i++;
              timer = setTimeout(type, typeMs);
            } else {
              setIdx(next);
            }
          };
          type();
        }
      };
      erase();
    };

    timer = setTimeout(cycle, displayMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [idx, items, displayMs, typeMs]);

  return text;
}

export default function HeroDossier({ onScrollContact }: HeroDossierProps) {
  const { text: nameText, done: nameDone } = useScrambleReveal(NAME_TARGET, 1700);
  const role = useTypingCycle(ROLES, 2800, 45);

  // Boot timestamp counter
  const [bootMs, setBootMs] = useState(0);
  const startRef = useRef(performance.now());
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setBootMs(performance.now() - startRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Live local clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
  const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '.');

  // Boot sequence text lines
  const [bootLines, setBootLines] = useState<string[]>([]);
  useEffect(() => {
    const lines = [
      '> handshake.complete',
      '> identity.verified',
      '> credentials.loaded',
      '> dossier.online',
    ];
    lines.forEach((l, i) => {
      setTimeout(() => setBootLines(prev => [...prev, l]), 350 + i * 220);
    });
  }, []);

  return (
    <div className="hero-dossier">
      {/* === Top classified header strip === */}
      <div className="dossier-strip">
        <div className="strip-left">
          <span className="strip-rec">
            <span className="rec-dot" /> REC
          </span>
          <span className="strip-divider" />
          <span className="strip-mono">TRANSMISSION_ID&nbsp;//&nbsp;NP-7741-Δ</span>
        </div>
        <div className="strip-right">
          <span className="strip-mono">CLEARANCE: <b>ALPHA</b></span>
          <span className="strip-divider" />
          <span className="strip-mono">{dateStr} · {timeStr}</span>
        </div>
      </div>

      {/* === Center column === */}
      <div className="dossier-center">
        {/* Available pill */}
        <div className="dossier-avail">
          <span className="avail-dot" />
          <span>AVAILABLE FOR NEW MISSIONS</span>
          <span className="avail-tag">Q{Math.floor(now.getMonth() / 3) + 1} · {now.getFullYear()}</span>
        </div>

        {/* Big scrambled name */}
        <h1 className={`dossier-name ${nameDone ? 'is-locked' : ''}`} aria-label={NAME_TARGET}>
          <span className="name-text text-gradient">{nameText}</span>
          <span className="name-cursor" aria-hidden="true">▮</span>
        </h1>

        {/* Cycling role with typing cursor */}
        <div className="dossier-role">
          <span className="role-prefix">ROLE //</span>
          <span className="role-text">{role}</span>
          <span className="role-cursor">▌</span>
        </div>

        {/* Live status grid */}
        <div className="dossier-grid">
          {[
            { k: 'LOCATION', v: 'India · UTC+5:30', dot: '#2dd4bf' },
            { k: 'STATUS', v: 'Online · Available', dot: '#10b981' },
            { k: 'FOCUS', v: 'Backend · AI/ML', dot: '#a78bfa' },
            { k: 'TENURE', v: '6+ Years Active', dot: '#6366f1' },
          ].map((tile, i) => (
            <div
              key={tile.k}
              className="dossier-tile"
              style={{ animationDelay: `${1100 + i * 90}ms`, ['--tile-dot' as string]: tile.dot } as React.CSSProperties}
            >
              <span className="tile-dot" />
              <div className="tile-body">
                <div className="tile-key">{tile.k}</div>
                <div className="tile-val">{tile.v}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tactical buttons */}
        <div className="dossier-actions">
          <button className="btn-primary" onClick={onScrollContact}>
            <span className="hud-corner tl" />
            <span className="hud-corner tr" />
            <span className="hud-corner bl" />
            <span className="hud-corner br" />
            <Mail size={16} className="btn-icon" />
            <span>OPEN COMM-LINK</span>
          </button>
          <a
            className="btn-ghost"
            href="https://github.com/n4nirmalya/personal_resume/raw/main/Nirmalya_Pratap.pdf"
          >
            <span className="hud-corner tl" />
            <span className="hud-corner tr" />
            <span className="hud-corner bl" />
            <span className="hud-corner br" />
            <Download size={16} className="btn-icon" />
            <span>DOWNLOAD DOSSIER</span>
            <span className="btn-meta">.PDF</span>
          </a>
        </div>
      </div>

      {/* === Bottom-left boot console === */}
      <div className="dossier-boot">
        <div className="boot-head">SYS_INIT.LOG</div>
        {bootLines.map((l, i) => (
          <div key={i} className="boot-line">{l} <span className="boot-ok">[OK]</span></div>
        ))}
        <div className="boot-uptime">UPTIME · {(bootMs / 1000).toFixed(2)}s</div>
      </div>

      {/* === Bottom-right transmission waveform === */}
      <div className="dossier-wave">
        <div className="wave-label">SIGNAL · 96.4dB</div>
        <div className="wave-bars">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="wave-bar"
              style={{ animationDelay: `${(i * 0.06) % 1.2}s` }}
            />
          ))}
        </div>
      </div>

      <style>{`
        .hero-dossier {
          position: relative;
          width: 100%;
          height: 100%;
          color: #fff;
          font-family: 'Inter', sans-serif;
        }

        /* === Top strip === */
        .dossier-strip {
          position: absolute;
          top: 6.5rem;
          left: 0; right: 0;
          padding: 0 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.65rem;
          letter-spacing: 0.18em;
          color: rgba(255,255,255,0.45);
          z-index: 5;
        }
        .strip-left, .strip-right { display: flex; align-items: center; gap: 0.65rem; }
        .strip-mono b { color: #2dd4bf; font-weight: 800; }
        .strip-divider { width: 1px; height: 12px; background: rgba(255,255,255,0.15); }
        .strip-rec {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          color: #ef4444;
          font-weight: 800;
          letter-spacing: 0.25em;
        }
        .rec-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 8px #ef4444;
          animation: blinkFast 1s steps(2, end) infinite;
        }
        @keyframes blinkFast { 50% { opacity: 0.25; } }

        /* === Center === */
        .dossier-center {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        /* Available pill */
        .dossier-avail {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.4rem 0.85rem 0.4rem 0.7rem;
          background: rgba(16,185,129,0.08);
          border: 1px solid rgba(16,185,129,0.4);
          border-radius: 4px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          color: #10b981;
          margin-bottom: 1.5rem;
          box-shadow: 0 0 14px rgba(16,185,129,0.15);
          animation: dropIn 0.8s cubic-bezier(0.22,1,0.36,1) both;
          animation-delay: 0.05s;
        }
        .avail-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
          animation: dotPulse 1.4s ease-in-out infinite;
        }
        @keyframes dotPulse { 0%,100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.4); } }
        .avail-tag {
          font-size: 0.6rem;
          color: rgba(16,185,129,0.7);
          padding-left: 0.6rem;
          margin-left: 0.3rem;
          border-left: 1px solid rgba(16,185,129,0.3);
        }

        /* Name */
        .dossier-name {
          font-size: clamp(3.5rem, 11vw, 9rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 0.95;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          margin: 0 0 0.5rem;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.1em;
        }
        .name-text {
          display: inline-block;
          white-space: nowrap;
          background: linear-gradient(135deg, #6366f1 0%, #2dd4bf 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: drop-shadow(0 0 30px rgba(99,102,241,0.45));
        }
        .dossier-name.is-locked .name-text {
          animation: lockGlow 0.6s ease-out;
        }
        @keyframes lockGlow {
          0% { filter: drop-shadow(0 0 0 rgba(99,102,241,0)); }
          50% { filter: drop-shadow(0 0 60px rgba(45,212,191,0.85)); }
          100% { filter: drop-shadow(0 0 30px rgba(99,102,241,0.45)); }
        }
        .name-cursor {
          color: #2dd4bf;
          opacity: 0.85;
          animation: blinkSlow 1s steps(2, end) infinite;
          font-weight: 400;
        }
        .dossier-name.is-locked .name-cursor { display: none; }
        @keyframes blinkSlow { 50% { opacity: 0; } }

        /* Role cycler */
        .dossier-role {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: clamp(0.95rem, 1.6vw, 1.3rem);
          font-weight: 600;
          color: rgba(255,255,255,0.85);
          margin-bottom: 2rem;
          padding: 0.5rem 1rem;
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          backdrop-filter: blur(6px);
          animation: dropIn 0.7s cubic-bezier(0.22,1,0.36,1) both;
          animation-delay: 1s;
        }
        .role-prefix {
          color: #2dd4bf;
          font-weight: 800;
          letter-spacing: 0.1em;
          font-size: 0.85em;
        }
        .role-text {
          color: #fff;
          letter-spacing: -0.01em;
          min-width: 1ch;
          text-align: left;
        }
        .role-cursor {
          color: #2dd4bf;
          animation: blinkSlow 1s steps(2, end) infinite;
        }

        /* Status grid */
        .dossier-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(160px, 1fr));
          gap: 0.6rem;
          margin-bottom: 2.25rem;
          width: min(560px, 100%);
        }
        .dossier-tile {
          display: flex;
          align-items: flex-start;
          gap: 0.55rem;
          padding: 0.55rem 0.75rem;
          background: rgba(15,20,38,0.55);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px;
          backdrop-filter: blur(6px);
          text-align: left;
          opacity: 0;
          transform: translateY(10px);
          animation: dropIn 0.5s cubic-bezier(0.22,1,0.36,1) both;
          transition: border-color 0.2s ease, background 0.2s ease;
        }
        .dossier-tile:hover {
          border-color: var(--tile-dot);
          background: rgba(15,20,38,0.85);
        }
        .tile-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--tile-dot);
          box-shadow: 0 0 6px var(--tile-dot);
          margin-top: 5px;
          flex-shrink: 0;
          animation: dotPulse 2s ease-in-out infinite;
        }
        .tile-key {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.22em;
          color: rgba(255,255,255,0.4);
          margin-bottom: 1px;
        }
        .tile-val {
          font-size: 0.78rem;
          font-weight: 600;
          color: #fff;
          letter-spacing: 0.01em;
        }

        @keyframes dropIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0);    }
        }

        /* Buttons */
        .dossier-actions {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
          animation: dropIn 0.7s cubic-bezier(0.22,1,0.36,1) both;
          animation-delay: 1.4s;
        }
        .btn-primary, .btn-ghost {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.85rem 1.5rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          border-radius: 6px;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.25s ease;
          overflow: visible;
        }
        .btn-primary {
          color: #fff;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: 1px solid #6366f1;
          box-shadow: 0 0 20px rgba(99,102,241,0.45), inset 0 1px 0 rgba(255,255,255,0.15);
        }
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 30px rgba(99,102,241,0.7), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .btn-ghost {
          color: rgba(255,255,255,0.85);
          background: rgba(15,20,38,0.55);
          border: 1px solid rgba(255,255,255,0.15);
          backdrop-filter: blur(6px);
        }
        .btn-ghost:hover {
          color: #2dd4bf;
          border-color: #2dd4bf;
          box-shadow: 0 0 18px rgba(45,212,191,0.3);
          transform: translateY(-2px);
        }
        .btn-icon { flex-shrink: 0; }
        .btn-meta {
          font-size: 0.6rem;
          opacity: 0.55;
          padding-left: 0.5rem;
          margin-left: 0.4rem;
          border-left: 1px solid rgba(255,255,255,0.15);
        }
        .hud-corner {
          position: absolute;
          width: 8px; height: 8px;
          border: 1.5px solid currentColor;
          opacity: 0.85; pointer-events: none;
          color: inherit;
        }
        .btn-primary .hud-corner { color: #fff; }
        .btn-ghost .hud-corner { color: rgba(255,255,255,0.4); }
        .btn-ghost:hover .hud-corner { color: #2dd4bf; }
        .hud-corner.tl { top: -3px; left: -3px;  border-right: 0; border-bottom: 0; }
        .hud-corner.tr { top: -3px; right: -3px; border-left: 0;  border-bottom: 0; }
        .hud-corner.bl { bottom: -3px; left: -3px;  border-right: 0; border-top: 0; }
        .hud-corner.br { bottom: -3px; right: -3px; border-left: 0;  border-top: 0; }

        /* === Bottom-left boot console === */
        .dossier-boot {
          position: absolute;
          bottom: 6rem;
          left: 1.5rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.65rem;
          color: rgba(255,255,255,0.45);
          letter-spacing: 0.04em;
          padding: 0.5rem 0.7rem;
          background: rgba(0,0,0,0.35);
          border-left: 2px solid #2dd4bf;
          border-radius: 0 4px 4px 0;
          backdrop-filter: blur(6px);
          line-height: 1.55;
          z-index: 5;
          min-width: 195px;
        }
        .boot-head {
          font-size: 0.6rem;
          color: #2dd4bf;
          font-weight: 800;
          letter-spacing: 0.2em;
          margin-bottom: 0.35rem;
        }
        .boot-line { animation: dropIn 0.3s ease both; }
        .boot-ok { color: #10b981; font-weight: 800; margin-left: 0.4rem; }
        .boot-uptime {
          margin-top: 0.4rem;
          padding-top: 0.4rem;
          border-top: 1px dashed rgba(255,255,255,0.12);
          color: rgba(255,255,255,0.55);
        }

        /* === Bottom-right waveform === */
        .dossier-wave {
          position: absolute;
          bottom: 6rem;
          right: 1.5rem;
          padding: 0.5rem 0.75rem;
          background: rgba(0,0,0,0.35);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          backdrop-filter: blur(6px);
          z-index: 5;
        }
        .wave-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.6rem;
          font-weight: 800;
          color: rgba(255,255,255,0.45);
          letter-spacing: 0.2em;
          margin-bottom: 0.35rem;
        }
        .wave-bars {
          display: flex;
          align-items: center;
          gap: 2px;
          height: 22px;
        }
        .wave-bar {
          width: 3px;
          background: linear-gradient(to top, #6366f1, #2dd4bf);
          border-radius: 1px;
          height: 30%;
          animation: waveBar 1.2s ease-in-out infinite;
        }
        @keyframes waveBar {
          0%, 100% { height: 25%; opacity: 0.55; }
          50%      { height: 100%; opacity: 1;   }
        }

        /* === Mobile === */
        @media (max-width: 640px) {
          .dossier-strip { display: none; }
          .dossier-boot, .dossier-wave { display: none; }
          .dossier-grid { grid-template-columns: 1fr; }
          .dossier-actions { flex-direction: column; width: 100%; }
          .btn-primary, .btn-ghost { justify-content: center; }
        }
      `}</style>
    </div>
  );
}
