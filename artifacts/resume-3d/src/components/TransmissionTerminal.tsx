import { useEffect, useRef, useState } from 'react';
import { Mail, Linkedin, Github, ArrowUpRight } from 'lucide-react';

interface Channel {
  id: string;
  label: string;
  freq: string;
  handle: string;
  href: string;
  Icon: typeof Mail;
  accent: string;
  glow: string;
  primary?: boolean;
}

const CHANNELS: Channel[] = [
  {
    id: 'mail',
    label: 'DIRECT MAIL',
    freq: 'CH.01 · 144.500 MHz',
    handle: 'nirmalyapratap.np17@gmail.com',
    href: 'mailto:nirmalyapratap.np17@gmail.com',
    Icon: Mail,
    accent: '#2dd4bf',
    glow: '#2dd4bf66',
    primary: true,
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    freq: 'CH.02 · PROFESSIONAL',
    handle: 'linkedin.com/in/nirmalya-pratap',
    href: 'https://linkedin.com/in/nirmalya-pratap',
    Icon: Linkedin,
    accent: '#6366f1',
    glow: '#6366f166',
  },
  {
    id: 'github',
    label: 'GITHUB',
    freq: 'CH.03 · OPEN-SOURCE',
    handle: 'github.com/n4nirmalya',
    href: 'https://github.com/n4nirmalya',
    Icon: Github,
    accent: '#a78bfa',
    glow: '#a78bfa66',
  },
];

const TAGLINE = 'Awaiting your signal. Encryption verified. Ready to transmit.';

/** Animated oscilloscope-style SVG waveform — pure CSS animation. */
function Waveform({ active }: { active: boolean }) {
  const bars = 56;
  return (
    <div className="tx-wave" aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={`tx-wave-bar ${active ? 'is-active' : ''}`}
          style={{
            animationDelay: `${(i * 0.05) % 2.4}s`,
            animationDuration: `${1.4 + ((i % 7) * 0.12)}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function TransmissionTerminal() {
  const [typed, setTyped] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const [clock, setClock] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Live clock
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const hh = String(d.getUTCHours()).padStart(2, '0');
      const mm = String(d.getUTCMinutes()).padStart(2, '0');
      const ss = String(d.getUTCSeconds()).padStart(2, '0');
      setClock(`${hh}:${mm}:${ss} UTC`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  // Visibility for typed tagline
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => setInView(e.isIntersecting),
      { threshold: 0.35 }
    );
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Type the tagline when in view
  useEffect(() => {
    if (!inView) return;
    setTyped('');
    let i = 0;
    const t = setInterval(() => {
      i++;
      setTyped(TAGLINE.slice(0, i));
      if (i >= TAGLINE.length) clearInterval(t);
    }, 32);
    return () => clearInterval(t);
  }, [inView]);

  return (
    <div className="tx-root" ref={containerRef}>
      {/* === ambient grid === */}
      <div className="tx-grid-bg" aria-hidden="true" />

      <div className="tx-panel">
        {/* HUD corners */}
        <span className="hud-corner tl" />
        <span className="hud-corner tr" />
        <span className="hud-corner bl" />
        <span className="hud-corner br" />

        {/* === TOP BAR === */}
        <div className="tx-topbar">
          <div className="tx-topbar-left">
            <span className="tx-rec">
              <span className="tx-rec-dot" /> LIVE UPLINK
            </span>
            <span className="tx-path">
              COMMS_OPS<span className="dim">://</span>NP-DOSSIER<span className="dim">/</span>
              <span className="hot">ESTABLISH_CHANNEL</span>
            </span>
          </div>
          <div className="tx-topbar-right">
            <span className="tx-meta">
              <span className="dim">LOC</span> 12.97°N · 77.59°E
            </span>
            <span className="tx-meta mono-tab">
              <span className="dim">UTC</span> {clock}
            </span>
            <span className="tx-classification">SECURE</span>
          </div>
        </div>

        {/* === HEADER === */}
        <header className="tx-header">
          <div className="tx-header-eyebrow">
            <span className="eb-line" />
            <span className="eb-text">▌ TRANSMISSION TERMINAL</span>
            <span className="eb-line" />
          </div>
          <h2 className="tx-title">
            <span className="heading-3d">Establish</span>{' '}
            <span className="heading-3d teal text-gradient">Uplink</span>
          </h2>
          <p className="tx-tagline">
            <span className="tx-prompt">$</span> {typed}
            {typed.length < TAGLINE.length && <span className="tx-caret">▎</span>}
          </p>
        </header>

        {/* === WAVEFORM === */}
        <div className="tx-wave-wrap">
          <div className="tx-wave-meta left">
            <span className="dim">SIGNAL</span>
            <span className="hot">98.7%</span>
          </div>
          <Waveform active={inView} />
          <div className="tx-wave-meta right">
            <span className="dim">CARRIER</span>
            <span className="hot">LOCKED</span>
          </div>
        </div>

        {/* === CHANNELS GRID === */}
        <div className="tx-channels">
          {CHANNELS.map(c => {
            const Icon = c.Icon;
            const active = hovered === c.id;
            return (
              <a
                key={c.id}
                href={c.href}
                target={c.href.startsWith('http') ? '_blank' : undefined}
                rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`tx-channel ${c.primary ? 'is-primary' : ''} ${active ? 'is-active' : ''}`}
                style={{ ['--accent' as string]: c.accent, ['--glow' as string]: c.glow } as React.CSSProperties}
                onMouseEnter={() => setHovered(c.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="hud-corner tl small" />
                <span className="hud-corner tr small" />
                <span className="hud-corner bl small" />
                <span className="hud-corner br small" />

                <div className="ch-head">
                  <span className="ch-icon-wrap">
                    <Icon size={20} strokeWidth={2.25} />
                    <span className="ch-icon-pulse" />
                  </span>
                  <div className="ch-head-text">
                    <span className="ch-label">{c.label}</span>
                    <span className="ch-freq">{c.freq}</span>
                  </div>
                  <span className="ch-status">
                    <span className="ch-status-dot" /> ONLINE
                  </span>
                </div>

                <div className="ch-handle">{c.handle}</div>

                <div className="ch-foot">
                  <span className="ch-cta">
                    OPEN CHANNEL <ArrowUpRight size={13} strokeWidth={2.5} />
                  </span>
                  <span className="ch-bars" aria-hidden="true">
                    <span /><span /><span /><span /><span />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* === FOOTER STATUS BAR === */}
        <div className="tx-footbar">
          <span className="fb-item">
            <span className="dim">OPERATOR</span>{' '}
            <span className="hot">N.PRATAP</span>
          </span>
          <span className="fb-sep" />
          <span className="fb-item">
            <span className="dim">CLEARANCE</span>{' '}
            <span className="hot">L4 / SR-ENGINEER</span>
          </span>
          <span className="fb-sep" />
          <span className="fb-item">
            <span className="dim">RESPONSE</span>{' '}
            <span className="hot">&lt; 24h</span>
          </span>
          <span className="fb-flex" />
          <span className="fb-item end">
            <span className="dim">END_TRANSMISSION</span>
          </span>
        </div>
      </div>

      <style>{styles}</style>
    </div>
  );
}

const styles = `
  .tx-root {
    position: relative;
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 1.5rem;
    color: #fff;
    font-family: 'Inter', sans-serif;
  }
  .tx-grid-bg {
    position: absolute; inset: -10% -10% -20% -10%;
    background-image:
      linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(45,212,191,0.05) 1px, transparent 1px);
    background-size: 56px 56px;
    mask-image: radial-gradient(ellipse at center, #000 0%, transparent 70%);
    -webkit-mask-image: radial-gradient(ellipse at center, #000 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  /* === PANEL === */
  .tx-panel {
    position: relative;
    z-index: 1;
    background: linear-gradient(180deg, rgba(15,20,38,0.85), rgba(8,12,25,0.95));
    border: 1px solid rgba(45,212,191,0.4);
    border-radius: 14px;
    padding: 0;
    overflow: hidden;
    backdrop-filter: blur(14px);
    box-shadow: 0 24px 80px rgba(0,0,0,0.5), 0 0 80px rgba(45,212,191,0.12);
    animation: panelGlow 6s ease-in-out infinite alternate;
  }
  @keyframes panelGlow {
    from { box-shadow: 0 24px 80px rgba(0,0,0,0.5), 0 0 60px  rgba(45,212,191,0.10); }
    to   { box-shadow: 0 24px 80px rgba(0,0,0,0.5), 0 0 100px rgba(99,102,241,0.18); }
  }

  .hud-corner {
    position: absolute;
    width: 14px; height: 14px;
    border: 1.5px solid #2dd4bf;
    pointer-events: none; opacity: 0.85;
  }
  .hud-corner.small { width: 9px; height: 9px; border-width: 1px; border-color: var(--accent); }
  .hud-corner.tl { top: -1px; left: -1px;  border-right: 0; border-bottom: 0; border-top-left-radius: 6px; }
  .hud-corner.tr { top: -1px; right: -1px; border-left: 0;  border-bottom: 0; border-top-right-radius: 6px; }
  .hud-corner.bl { bottom: -1px; left: -1px;  border-right: 0; border-top: 0; border-bottom-left-radius: 6px; }
  .hud-corner.br { bottom: -1px; right: -1px; border-left: 0;  border-top: 0; border-bottom-right-radius: 6px; }

  /* === TOP BAR === */
  .tx-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.55rem 1rem;
    background: rgba(0,0,0,0.4);
    border-bottom: 1px solid rgba(255,255,255,0.06);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .tx-topbar-left, .tx-topbar-right { display: flex; align-items: center; gap: 0.85rem; flex-wrap: wrap; }
  .tx-rec { display: inline-flex; align-items: center; gap: 0.35rem; color: #ef4444; font-weight: 800; }
  .tx-rec-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #ef4444;
    box-shadow: 0 0 8px #ef4444;
    animation: dotPulse 1s ease-in-out infinite;
  }
  @keyframes dotPulse { 0%,100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.4); } }
  .tx-path { color: rgba(255,255,255,0.55); }
  .tx-path .dim { color: rgba(255,255,255,0.25); }
  .tx-path .hot { color: #2dd4bf; text-shadow: 0 0 8px rgba(45,212,191,0.5); }
  .tx-meta { color: rgba(255,255,255,0.5); font-variant-numeric: tabular-nums; }
  .tx-meta .dim { color: rgba(255,255,255,0.3); margin-right: 4px; }
  .mono-tab { min-width: 132px; }
  .tx-classification {
    color: #f59e0b;
    font-weight: 800;
    letter-spacing: 0.18em;
    padding: 2px 6px;
    border: 1px solid rgba(245,158,11,0.4);
    border-radius: 3px;
    background: rgba(245,158,11,0.08);
  }

  /* === HEADER === */
  .tx-header { padding: 2.5rem 2rem 1.5rem; text-align: center; }
  .tx-header-eyebrow {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.85rem;
    margin-bottom: 0.85rem;
  }
  .eb-line {
    flex: 0 0 80px;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(45,212,191,0.6), transparent);
  }
  .eb-text {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: #2dd4bf;
    text-shadow: 0 0 12px rgba(45,212,191,0.4);
  }
  .tx-title {
    font-size: clamp(2.2rem, 5vw, 3.5rem);
    font-weight: 900;
    line-height: 1.05;
    margin: 0 0 1rem;
  }
  .tx-tagline {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    color: rgba(255,255,255,0.7);
    letter-spacing: 0.01em;
    margin: 0;
    min-height: 1.6em;
  }
  .tx-prompt { color: #2dd4bf; font-weight: 800; margin-right: 6px; }
  .tx-caret { color: #2dd4bf; margin-left: 2px; animation: blink 0.8s steps(2) infinite; }
  @keyframes blink { 0%,50%{opacity:1;} 51%,100%{opacity:0;} }

  /* === WAVEFORM === */
  .tx-wave-wrap {
    display: flex;
    align-items: stretch;
    gap: 1rem;
    padding: 1rem 2rem;
    border-top: 1px dashed rgba(255,255,255,0.08);
    border-bottom: 1px dashed rgba(255,255,255,0.08);
    background: rgba(0,0,0,0.2);
  }
  .tx-wave-meta {
    display: flex;
    flex-direction: column;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.15em;
    flex-shrink: 0;
    min-width: 80px;
  }
  .tx-wave-meta.right { text-align: right; }
  .tx-wave-meta .dim { color: rgba(255,255,255,0.35); margin-bottom: 2px; }
  .tx-wave-meta .hot { color: #2dd4bf; text-shadow: 0 0 8px rgba(45,212,191,0.4); }

  .tx-wave {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2px;
    height: 44px;
    position: relative;
  }
  .tx-wave-bar {
    flex: 1;
    height: 4px;
    background: linear-gradient(180deg, #6366f1, #2dd4bf);
    border-radius: 2px;
    transform-origin: center;
    opacity: 0.4;
    box-shadow: 0 0 6px rgba(45,212,191,0.4);
    transition: opacity 0.3s ease;
  }
  .tx-wave-bar.is-active {
    opacity: 1;
    animation: wave ease-in-out infinite alternate;
  }
  @keyframes wave {
    0%   { height: 4px;  }
    50%  { height: 22px; }
    100% { height: 8px;  }
  }

  /* === CHANNELS === */
  .tx-channels {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    padding: 1.5rem 2rem;
  }
  @media (max-width: 820px) { .tx-channels { grid-template-columns: 1fr; } }

  .tx-channel {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    padding: 1.1rem 1rem;
    background: linear-gradient(180deg, rgba(15,20,38,0.6), rgba(8,12,25,0.85));
    border: 1px solid color-mix(in srgb, var(--accent) 30%, rgba(255,255,255,0.06));
    border-radius: 10px;
    text-decoration: none;
    color: inherit;
    overflow: hidden;
    transition: transform 0.35s cubic-bezier(0.22,1,0.36,1),
                border-color 0.35s ease,
                box-shadow 0.35s ease,
                background 0.35s ease;
  }
  .tx-channel::before {
    content: '';
    position: absolute; inset: 0;
    background: radial-gradient(circle at 20% 0%, var(--glow), transparent 60%);
    opacity: 0.3;
    pointer-events: none;
    transition: opacity 0.35s ease;
  }
  .tx-channel:hover, .tx-channel.is-active {
    transform: translateY(-4px);
    border-color: var(--accent);
    box-shadow: 0 14px 40px rgba(0,0,0,0.4), 0 0 30px var(--glow);
  }
  .tx-channel:hover::before { opacity: 0.7; }
  .tx-channel.is-primary {
    background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 10%, rgba(15,20,38,0.6)), rgba(8,12,25,0.85));
  }

  .ch-head {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    position: relative;
    z-index: 1;
  }
  .ch-icon-wrap {
    position: relative;
    width: 38px; height: 38px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--accent) 12%, rgba(0,0,0,0.5));
    border: 1px solid color-mix(in srgb, var(--accent) 50%, transparent);
    color: var(--accent);
    flex-shrink: 0;
    overflow: hidden;
  }
  .ch-icon-pulse {
    position: absolute; inset: -2px;
    border: 1px solid var(--accent);
    border-radius: 9px;
    opacity: 0;
    animation: iconPulse 2.4s ease-out infinite;
  }
  @keyframes iconPulse {
    0%   { transform: scale(0.85); opacity: 0.7; }
    100% { transform: scale(1.4);  opacity: 0;   }
  }
  .ch-head-text { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
  .ch-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    color: #fff;
  }
  .ch-freq {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.55rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    color: rgba(255,255,255,0.4);
  }
  .ch-status {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.55rem;
    font-weight: 800;
    letter-spacing: 0.18em;
    color: #10b981;
  }
  .ch-status-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 6px #10b981;
    animation: dotPulse 1.6s ease-in-out infinite;
  }
  .ch-handle {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.72rem;
    color: rgba(255,255,255,0.65);
    word-break: break-all;
    line-height: 1.35;
    position: relative; z-index: 1;
  }
  .tx-channel:hover .ch-handle { color: #fff; }

  .ch-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    position: relative;
    z-index: 1;
  }
  .ch-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    font-weight: 800;
    letter-spacing: 0.16em;
    color: var(--accent);
    text-shadow: 0 0 8px var(--glow);
    transition: gap 0.2s ease;
  }
  .tx-channel:hover .ch-cta { gap: 0.5rem; }
  .ch-bars { display: inline-flex; gap: 2px; align-items: end; height: 14px; }
  .ch-bars span {
    display: block;
    width: 3px;
    background: var(--accent);
    border-radius: 1px;
    opacity: 0.5;
    box-shadow: 0 0 4px var(--glow);
  }
  .ch-bars span:nth-child(1) { height: 4px;  }
  .ch-bars span:nth-child(2) { height: 7px;  }
  .ch-bars span:nth-child(3) { height: 10px; }
  .ch-bars span:nth-child(4) { height: 13px; }
  .ch-bars span:nth-child(5) { height: 8px;  }
  .tx-channel:hover .ch-bars span { animation: chBar 0.9s ease-in-out infinite alternate; }
  .tx-channel:hover .ch-bars span:nth-child(2) { animation-delay: 0.1s; }
  .tx-channel:hover .ch-bars span:nth-child(3) { animation-delay: 0.2s; }
  .tx-channel:hover .ch-bars span:nth-child(4) { animation-delay: 0.3s; }
  .tx-channel:hover .ch-bars span:nth-child(5) { animation-delay: 0.4s; }
  @keyframes chBar { from { transform: scaleY(0.5); opacity: 0.4; } to { transform: scaleY(1.2); opacity: 1; } }

  /* === FOOTER === */
  .tx-footbar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.55rem 1rem;
    background: rgba(0,0,0,0.4);
    border-top: 1px solid rgba(255,255,255,0.06);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    flex-wrap: wrap;
  }
  .fb-item .dim { color: rgba(255,255,255,0.3); }
  .fb-item .hot { color: #2dd4bf; }
  .fb-sep {
    width: 1px; height: 12px;
    background: rgba(255,255,255,0.1);
  }
  .fb-flex { flex: 1; }
  .fb-item.end .dim {
    color: rgba(239,68,68,0.6);
    letter-spacing: 0.18em;
    font-weight: 800;
  }
`;
