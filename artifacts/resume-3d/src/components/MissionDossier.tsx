import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Lock } from 'lucide-react';

/** A single mission's enriched data. */
interface Mission {
  id: string;
  fileCode: string;
  classification: string;
  category: string;
  name: string;
  codename: string;
  objective: string;
  tech: string[];
  link?: string;
  /** 0-100 ratings used to draw the metric bars. */
  scale: number;
  impact: number;
  complexity: number;
  /** Quick numeric outcome (rendered as the headline metric). */
  outcomeValue: string;
  outcomeLabel: string;
  /** Hex accent that themes the active panel. */
  accent: string;
  glow: string;
  /** Which procedural emblem to render. */
  emblem: 'circuit' | 'graph' | 'pulse' | 'broadcast';
}

const MISSIONS: Mission[] = [
  {
    id: 'altium',
    fileCode: 'NP-OPS-01',
    classification: 'CLASSIFIED · TIER-1',
    category: 'Enterprise SaaS',
    name: 'Altium Designer',
    codename: 'CIRCUIT-WEAVE',
    objective:
      'Scale a global PCB design ecosystem powering professional cloud engineering workflows. Maintain sub-second collaborative sync across distributed design teams.',
    tech: ['Node.js', 'AWS', 'PostgreSQL', 'Docker'],
    link: 'https://www.altium.com/in',
    scale: 92,
    impact: 84,
    complexity: 88,
    outcomeValue: '10K+',
    outcomeLabel: 'Active Designers',
    accent: '#6366f1',
    glow: '#6366f155',
    emblem: 'circuit',
  },
  {
    id: 'part-analytics',
    fileCode: 'NP-OPS-02',
    classification: 'CLASSIFIED · TIER-S',
    category: 'AI & Big Data',
    name: 'Part Analytics',
    codename: 'SUPPLYCHAIN-AI',
    objective:
      'Architect AI-powered supply chain optimization engine. Process millions of part records, surface 40% efficiency gains via ML-driven sourcing recommendations.',
    tech: ['Python', 'PostgreSQL', 'AWS', 'ML/AI'],
    link: 'https://partanalytics.com/',
    scale: 86,
    impact: 95,
    complexity: 92,
    outcomeValue: '40%',
    outcomeLabel: 'Efficiency Gain',
    accent: '#2dd4bf',
    glow: '#2dd4bf55',
    emblem: 'graph',
  },
  {
    id: 'argos',
    fileCode: 'NP-OPS-03',
    classification: 'INTERNAL · TIER-2',
    category: 'Infrastructure',
    name: 'Argos Enterprise',
    codename: 'SIGNAL-RELAY',
    objective:
      'Build a multi-channel notification engine routing real-time alerts across WhatsApp, Teams, and email for global enterprise events. Zero-loss delivery guarantee.',
    tech: ['NestJS', 'Redis', 'RabbitMQ', 'Webhooks'],
    scale: 78,
    impact: 82,
    complexity: 75,
    outcomeValue: '99.9%',
    outcomeLabel: 'Delivery SLA',
    accent: '#a78bfa',
    glow: '#a78bfa55',
    emblem: 'pulse',
  },
  {
    id: 'bluestudios',
    fileCode: 'NP-OPS-04',
    classification: 'PUBLIC · TIER-1',
    category: 'Streaming',
    name: 'BlueStudios.io',
    codename: 'HYPER-STREAM',
    objective:
      'Engineer a high-traffic video streaming platform scaled for 100K+ concurrent viewers. Adaptive bitrate, edge-cached delivery, sub-3s buffer.',
    tech: ['Django', 'Redis', 'CDN', 'FFmpeg'],
    scale: 95,
    impact: 88,
    complexity: 80,
    outcomeValue: '100K+',
    outcomeLabel: 'Concurrent Users',
    accent: '#f59e0b',
    glow: '#f59e0b55',
    emblem: 'broadcast',
  },
];

const AUTO_CYCLE_MS = 6500;

/* ======================================================================== */
/* PROCEDURAL EMBLEM SVGs — one per project type                            */
/* ======================================================================== */

function CircuitEmblem({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 200" className="emblem-svg" aria-hidden="true">
      <defs>
        <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1" fill={color} opacity="0.35" />
        </pattern>
      </defs>
      <rect width="200" height="200" fill="url(#dots)" />
      {/* PCB traces */}
      <g stroke={color} strokeWidth="1.5" fill="none" opacity="0.85" strokeLinecap="round">
        <path d="M 30 30 L 80 30 L 80 70 L 130 70" className="trace t1" />
        <path d="M 170 30 L 130 30 L 130 90 L 90 90 L 90 130" className="trace t2" />
        <path d="M 30 170 L 60 170 L 60 130 L 100 130" className="trace t3" />
        <path d="M 170 170 L 130 170 L 130 130" className="trace t4" />
        <path d="M 30 100 L 60 100" className="trace t5" />
      </g>
      {/* Solder pads */}
      <g fill={color}>
        <circle cx="80" cy="30" r="3" />
        <circle cx="130" cy="70" r="3" />
        <circle cx="90" cy="130" r="3" />
        <circle cx="60" cy="100" r="3" />
        <circle cx="130" cy="130" r="3" />
      </g>
      {/* Center "chip" */}
      <rect x="85" y="85" width="40" height="40" rx="3"
        fill="rgba(0,0,0,0.6)" stroke={color} strokeWidth="1.5" className="chip" />
      <text x="105" y="109" textAnchor="middle" fontSize="9"
        fill={color} fontFamily="JetBrains Mono, monospace" fontWeight="700">IC</text>
      {/* Pulse */}
      <circle cx="105" cy="105" r="35" fill="none" stroke={color} strokeWidth="1" opacity="0" className="emblem-pulse" />
    </svg>
  );
}

function GraphEmblem({ color }: { color: string }) {
  const nodes = [
    { x: 100, y: 100, r: 8, hub: true },
    { x: 50, y: 60, r: 5 }, { x: 150, y: 55, r: 5 },
    { x: 40, y: 130, r: 4 }, { x: 165, y: 125, r: 5 },
    { x: 80, y: 165, r: 4 }, { x: 130, y: 165, r: 4 },
    { x: 30, y: 95, r: 3 }, { x: 175, y: 90, r: 3 },
  ];
  return (
    <svg viewBox="0 0 200 200" className="emblem-svg" aria-hidden="true">
      <g stroke={color} strokeWidth="1" opacity="0.5">
        {nodes.slice(1).map((n, i) => (
          <line key={i} x1="100" y1="100" x2={n.x} y2={n.y} className="graph-line" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </g>
      <g fill={color}>
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={n.r} opacity={n.hub ? 1 : 0.85} className={n.hub ? 'graph-hub' : 'graph-node'} style={{ animationDelay: `${i * 0.1}s` }} />
        ))}
      </g>
      <circle cx="100" cy="100" r="14" fill="none" stroke={color} strokeWidth="1.5" opacity="0.5" />
      <circle cx="100" cy="100" r="22" fill="none" stroke={color} strokeWidth="0.8" opacity="0.25" />
    </svg>
  );
}

function PulseEmblem({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 200" className="emblem-svg" aria-hidden="true">
      {[0, 0.4, 0.8, 1.2].map((delay, i) => (
        <circle key={i} cx="100" cy="100" r="20" fill="none" stroke={color} strokeWidth="1.5" className="pulse-ring" style={{ animationDelay: `${delay}s` }} />
      ))}
      {/* Tower */}
      <g stroke={color} fill="none" strokeWidth="2" strokeLinecap="round">
        <line x1="100" y1="125" x2="100" y2="155" />
        <line x1="80" y1="155" x2="120" y2="155" />
        <line x1="100" y1="125" x2="86" y2="155" opacity="0.6" />
        <line x1="100" y1="125" x2="114" y2="155" opacity="0.6" />
      </g>
      <circle cx="100" cy="100" r="8" fill={color} className="pulse-core" />
    </svg>
  );
}

function BroadcastEmblem({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 200" className="emblem-svg" aria-hidden="true">
      {/* Layered triangles */}
      <g fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round">
        <polygon points="80,70 80,130 130,100" opacity="0.25" className="bcast-tri" style={{ animationDelay: '0s' }} />
        <polygon points="70,55 70,145 145,100" opacity="0.45" className="bcast-tri" style={{ animationDelay: '0.15s' }} />
        <polygon points="55,40 55,160 160,100" opacity="0.65" className="bcast-tri" style={{ animationDelay: '0.3s' }} />
      </g>
      {/* Solid front triangle */}
      <polygon points="85,75 85,125 125,100" fill={color} className="bcast-front" />
      {/* Signal arcs */}
      <g stroke={color} fill="none" strokeWidth="1" strokeLinecap="round" opacity="0.6">
        <path d="M 30 100 Q 30 60 60 50" className="bcast-arc" style={{ animationDelay: '0s' }} />
        <path d="M 30 100 Q 30 140 60 150" className="bcast-arc" style={{ animationDelay: '0.4s' }} />
      </g>
    </svg>
  );
}

function Emblem({ kind, color }: { kind: Mission['emblem']; color: string }) {
  if (kind === 'circuit')   return <CircuitEmblem   color={color} />;
  if (kind === 'graph')     return <GraphEmblem     color={color} />;
  if (kind === 'pulse')     return <PulseEmblem     color={color} />;
  return <BroadcastEmblem color={color} />;
}

/* ======================================================================== */
/* MAIN COMPONENT                                                           */
/* ======================================================================== */

export default function MissionDossier() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Visibility tracking — only auto-cycle when in view
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => setInView(e.isIntersecting),
      { threshold: 0.3 }
    );
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Auto-cycle
  useEffect(() => {
    if (!inView || paused) return;
    const t = setInterval(() => {
      setActiveIdx(i => (i + 1) % MISSIONS.length);
    }, AUTO_CYCLE_MS);
    return () => clearInterval(t);
  }, [inView, paused]);

  // Glitch effect on file switch
  useEffect(() => {
    setGlitching(true);
    const t = setTimeout(() => setGlitching(false), 380);
    return () => clearTimeout(t);
  }, [activeIdx]);

  const select = (i: number) => {
    if (i === activeIdx) return;
    setActiveIdx(i);
  };

  const m = MISSIONS[activeIdx];
  const progress = ((activeIdx + 1) / MISSIONS.length) * 100;

  return (
    <div
      className="mission-dossier"
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* === HEADING === */}
      <div className="md-header">
        <div className="md-header-left">
          <span className="md-header-pill">
            <span className="md-header-dot" /> MISSION DOSSIER
          </span>
          <span className="md-header-meta">04 FILES · LIVE</span>
        </div>
        <h2 className="md-title">
          <span className="heading-3d">Case</span>{' '}
          <span className="heading-3d teal text-gradient">Studies</span>
        </h2>
        <p className="md-subtitle">
          Declassified records of deployed systems. Click an entry or watch the auto-feed.
        </p>
      </div>

      {/* === MAIN GRID === */}
      <div className="md-grid">
        {/* === LEFT: FILE INDEX === */}
        <aside className="md-index">
          <div className="md-index-head">
            <span className="idx-label">FILE_INDEX</span>
            <span className="idx-count">{String(activeIdx + 1).padStart(2, '0')} / {String(MISSIONS.length).padStart(2, '0')}</span>
          </div>

          <ol className="md-index-list">
            {MISSIONS.map((mi, i) => {
              const isActive = i === activeIdx;
              return (
                <li key={mi.id}>
                  <button
                    className={`idx-row ${isActive ? 'is-active' : ''}`}
                    style={{ ['--row-accent' as string]: mi.accent } as React.CSSProperties}
                    onClick={() => select(i)}
                  >
                    <span className="idx-row-num">[{String(i + 1).padStart(2, '0')}]</span>
                    <span className="idx-row-dot" />
                    <span className="idx-row-body">
                      <span className="idx-row-cat">{mi.category}</span>
                      <span className="idx-row-name">{mi.name}</span>
                    </span>
                    <span className="idx-row-arrow">▸</span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Auto-cycle progress + status */}
          <div className="md-index-foot">
            <div className="auto-row">
              <span className="auto-dot" />
              <span>AUTO-CYCLE</span>
              <span className={`auto-state ${paused ? 'is-paused' : ''}`}>
                {paused ? 'PAUSED' : 'ACTIVE'}
              </span>
            </div>
            <div className="auto-bar">
              <div className="auto-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </aside>

        {/* === RIGHT: ACTIVE DOSSIER PANEL === */}
        <article
          key={m.id}
          className={`md-panel ${glitching ? 'is-glitching' : ''}`}
          style={{ ['--accent' as string]: m.accent, ['--glow' as string]: m.glow } as React.CSSProperties}
        >
          {/* Bracket corners */}
          <span className="hud-corner tl" />
          <span className="hud-corner tr" />
          <span className="hud-corner bl" />
          <span className="hud-corner br" />

          {/* Top file path bar */}
          <div className="panel-pathbar">
            <span className="path-segment">FILE_OPS</span>
            <span className="path-sep">://</span>
            <span className="path-segment">NP-DOSSIER</span>
            <span className="path-sep">/</span>
            <span className="path-segment current">{m.fileCode}</span>
            <span className="path-flex" />
            <span className="path-classification">{m.classification}</span>
          </div>

          {/* Body grid */}
          <div className="panel-body">
            {/* === Left half: emblem + identity === */}
            <div className="panel-left">
              <div className="emblem-frame">
                <span className="hud-corner tl small" />
                <span className="hud-corner tr small" />
                <span className="hud-corner bl small" />
                <span className="hud-corner br small" />
                <Emblem kind={m.emblem} color={m.accent} />
                <div className="emblem-scanlines" />
                <div className="emblem-codename">
                  <span className="emblem-label">CODENAME</span>
                  <span className="emblem-value">{m.codename}</span>
                </div>
              </div>

              {/* Headline metric */}
              <div className="headline-metric">
                <div className="hm-value">{m.outcomeValue}</div>
                <div className="hm-label">{m.outcomeLabel}</div>
              </div>
            </div>

            {/* === Right half: name + objective + bars + tech + cta === */}
            <div className="panel-right">
              <div className="panel-name-row">
                <span className="panel-cat">{m.category}</span>
                <h3 className="panel-name">{m.name}</h3>
              </div>

              <div className="panel-objective">
                <span className="obj-label">▌ OBJECTIVE</span>
                <p>{m.objective}</p>
              </div>

              <div className="panel-bars">
                <MetricBar label="SCALE"      value={m.scale}      color={m.accent} />
                <MetricBar label="IMPACT"     value={m.impact}     color={m.accent} />
                <MetricBar label="COMPLEXITY" value={m.complexity} color={m.accent} />
              </div>

              <div className="panel-tech">
                <span className="tech-label">DEPLOYED ASSETS</span>
                <div className="tech-row">
                  {m.tech.map(t => (
                    <span key={t} className="tech-chip">{t}</span>
                  ))}
                </div>
              </div>

              <div className="panel-cta">
                {m.link ? (
                  <a className="cta-access" href={m.link} target="_blank" rel="noopener noreferrer">
                    <span className="hud-corner tl" />
                    <span className="hud-corner tr" />
                    <span className="hud-corner bl" />
                    <span className="hud-corner br" />
                    <ExternalLink size={14} />
                    <span>ACCESS LIVE</span>
                  </a>
                ) : (
                  <span className="cta-locked">
                    <Lock size={14} />
                    <span>RESTRICTED · INTERNAL DEPLOY</span>
                  </span>
                )}
                <span className="status-tag">
                  <span className="status-tag-dot" /> STATUS: DEPLOYED
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>

      <style>{styles}</style>
    </div>
  );
}

/* ======================================================================== */
/* METRIC BAR SUBCOMPONENT                                                  */
/* ======================================================================== */

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  // Animate fill from 0 -> value when this re-mounts (which happens on file switch
  // because the parent panel uses key={m.id})
  const [filled, setFilled] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setFilled(value), 60);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${filled}%`, background: `linear-gradient(90deg, ${color}, #ffffff)` }} />
        {/* tick marks */}
        <div className="bar-ticks">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="bar-tick" />
          ))}
        </div>
      </div>
      <span className="bar-value" style={{ color }}>{filled.toString().padStart(2, '0')}</span>
    </div>
  );
}

/* ======================================================================== */
/* STYLES                                                                   */
/* ======================================================================== */

const styles = `
  .mission-dossier { color: #fff; font-family: 'Inter', sans-serif; }

  /* === HEADING === */
  .md-header { text-align: center; max-width: 760px; margin: 0 auto 3rem; }
  .md-header-left {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
    flex-wrap: wrap;
    justify-content: center;
  }
  .md-header-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: #2dd4bf;
    padding: 0.35rem 0.85rem;
    border: 1px solid rgba(45,212,191,0.35);
    background: rgba(45,212,191,0.06);
    border-radius: 4px;
    box-shadow: 0 0 14px rgba(45,212,191,0.12);
  }
  .md-header-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #2dd4bf;
    box-shadow: 0 0 8px #2dd4bf;
    animation: dotPulse 1.4s ease-in-out infinite;
  }
  @keyframes dotPulse { 0%,100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.4); } }
  .md-header-meta {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: rgba(255,255,255,0.4);
  }
  .md-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; line-height: 1.05; margin-bottom: 0.75rem; }
  .md-subtitle {
    color: rgba(255,255,255,0.55);
    font-size: 0.95rem;
    font-family: 'JetBrains Mono', monospace;
    letter-spacing: 0.02em;
  }

  /* === GRID === */
  .md-grid {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 1.5rem;
    max-width: 1200px;
    margin: 0 auto;
    align-items: start;
  }
  @media (max-width: 900px) {
    .md-grid { grid-template-columns: 1fr; }
  }

  /* === LEFT INDEX === */
  .md-index {
    background: linear-gradient(180deg, rgba(15,20,38,0.7), rgba(8,12,25,0.85));
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px;
    padding: 1rem;
    backdrop-filter: blur(10px);
    position: relative;
    overflow: hidden;
  }
  .md-index::before {
    content: '';
    position: absolute; inset: 0;
    background: repeating-linear-gradient(to bottom, transparent 0, transparent 3px, rgba(255,255,255,0.02) 3px, rgba(255,255,255,0.02) 4px);
    pointer-events: none;
    opacity: 0.6;
  }
  .md-index-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 0.6rem;
    margin-bottom: 0.5rem;
    border-bottom: 1px dashed rgba(255,255,255,0.08);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.18em;
    font-weight: 800;
    position: relative;
    z-index: 1;
  }
  .idx-label { color: #2dd4bf; }
  .idx-count { color: rgba(255,255,255,0.45); font-variant-numeric: tabular-nums; }

  .md-index-list { list-style: none; padding: 0; margin: 0; position: relative; z-index: 1; }

  .idx-row {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    width: 100%;
    padding: 0.65rem 0.55rem;
    background: transparent;
    border: 0;
    border-left: 2px solid transparent;
    cursor: pointer;
    text-align: left;
    color: rgba(255,255,255,0.55);
    font-family: 'JetBrains Mono', monospace;
    transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease, padding-left 0.25s ease;
    border-radius: 0 6px 6px 0;
  }
  .idx-row:hover {
    color: #fff;
    background: rgba(255,255,255,0.03);
    border-left-color: var(--row-accent);
  }
  .idx-row.is-active {
    color: #fff;
    background: linear-gradient(90deg, color-mix(in srgb, var(--row-accent) 14%, transparent), transparent);
    border-left-color: var(--row-accent);
    padding-left: 0.85rem;
  }
  .idx-row-num {
    font-size: 0.6rem;
    font-weight: 800;
    color: var(--row-accent);
    flex-shrink: 0;
  }
  .idx-row-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--row-accent);
    box-shadow: 0 0 6px var(--row-accent);
    flex-shrink: 0;
  }
  .idx-row.is-active .idx-row-dot { animation: dotPulse 1.6s ease-in-out infinite; }
  .idx-row-body { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
  .idx-row-cat {
    font-size: 0.55rem;
    font-weight: 700;
    letter-spacing: 0.18em;
    color: rgba(255,255,255,0.4);
    text-transform: uppercase;
  }
  .idx-row-name {
    font-size: 0.78rem;
    font-weight: 700;
    color: inherit;
    letter-spacing: -0.01em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .idx-row-arrow {
    color: var(--row-accent);
    opacity: 0;
    transform: translateX(-4px);
    transition: opacity 0.25s ease, transform 0.25s ease;
    font-size: 0.85rem;
  }
  .idx-row.is-active .idx-row-arrow { opacity: 1; transform: translateX(0); }

  .md-index-foot {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px dashed rgba(255,255,255,0.08);
    position: relative; z-index: 1;
  }
  .auto-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.14em;
    color: rgba(255,255,255,0.5);
    margin-bottom: 0.5rem;
  }
  .auto-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 6px #10b981;
    animation: dotPulse 1.4s ease-in-out infinite;
  }
  .auto-state { margin-left: auto; color: #10b981; }
  .auto-state.is-paused { color: #f59e0b; }
  .auto-bar {
    height: 3px;
    background: rgba(255,255,255,0.06);
    border-radius: 999px;
    overflow: hidden;
  }
  .auto-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #6366f1, #2dd4bf);
    border-radius: 999px;
    transition: width 0.5s ease;
    box-shadow: 0 0 8px rgba(45,212,191,0.5);
  }

  /* === RIGHT PANEL === */
  .md-panel {
    position: relative;
    background: linear-gradient(180deg, rgba(15,20,38,0.7), rgba(8,12,25,0.9));
    border: 1px solid var(--accent);
    border-radius: 14px;
    backdrop-filter: blur(10px);
    overflow: hidden;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.02), 0 14px 60px rgba(0,0,0,0.45), 0 0 60px var(--glow);
    animation: panelIn 0.55s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes panelIn {
    from { opacity: 0; transform: translateY(20px) scale(0.985); }
    to   { opacity: 1; transform: translateY(0)    scale(1);     }
  }
  .md-panel.is-glitching { animation: panelGlitch 0.38s steps(3, end); }
  @keyframes panelGlitch {
    0%   { filter: hue-rotate(0deg)   contrast(1)    saturate(1);    transform: translateX(0); }
    33%  { filter: hue-rotate(-15deg) contrast(1.25) saturate(1.4);  transform: translateX(2px); }
    66%  { filter: hue-rotate(10deg)  contrast(1.1)  saturate(1.2);  transform: translateX(-2px); }
    100% { filter: none; transform: translateX(0); }
  }

  .hud-corner {
    position: absolute;
    width: 14px; height: 14px;
    border: 1.5px solid var(--accent);
    pointer-events: none; opacity: 0.85;
  }
  .hud-corner.small { width: 9px; height: 9px; border-width: 1px; }
  .hud-corner.tl { top: -1px; left: -1px;  border-right: 0; border-bottom: 0; border-top-left-radius: 6px; }
  .hud-corner.tr { top: -1px; right: -1px; border-left: 0;  border-bottom: 0; border-top-right-radius: 6px; }
  .hud-corner.bl { bottom: -1px; left: -1px;  border-right: 0; border-top: 0; border-bottom-left-radius: 6px; }
  .hud-corner.br { bottom: -1px; right: -1px; border-left: 0;  border-top: 0; border-bottom-right-radius: 6px; }

  .panel-pathbar {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.6rem 1rem;
    background: rgba(0,0,0,0.35);
    border-bottom: 1px solid rgba(255,255,255,0.06);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.62rem;
    letter-spacing: 0.1em;
    color: rgba(255,255,255,0.45);
    font-weight: 700;
  }
  .path-segment.current { color: var(--accent); text-shadow: 0 0 8px var(--glow); }
  .path-sep { color: rgba(255,255,255,0.2); }
  .path-flex { flex: 1; }
  .path-classification {
    color: #ef4444;
    font-weight: 800;
    letter-spacing: 0.18em;
    padding: 2px 6px;
    border: 1px solid rgba(239,68,68,0.4);
    border-radius: 3px;
    background: rgba(239,68,68,0.08);
  }

  .panel-body {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 1.5rem;
    padding: 1.5rem;
  }
  @media (max-width: 768px) {
    .panel-body { grid-template-columns: 1fr; gap: 1rem; padding: 1rem; }
  }

  /* Emblem frame */
  .emblem-frame {
    position: relative;
    aspect-ratio: 1;
    background: radial-gradient(circle at center, color-mix(in srgb, var(--accent) 12%, transparent), transparent 70%), rgba(0,0,0,0.45);
    border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
    border-radius: 10px;
    overflow: hidden;
    margin-bottom: 1rem;
  }
  .emblem-svg { width: 100%; height: 100%; display: block; }
  .emblem-scanlines {
    position: absolute; inset: 0; pointer-events: none;
    background: repeating-linear-gradient(to bottom, transparent 0, transparent 3px, rgba(255,255,255,0.04) 3px, rgba(255,255,255,0.04) 4px);
    opacity: 0.5;
  }
  .emblem-codename {
    position: absolute;
    bottom: 8px; left: 8px; right: 8px;
    background: rgba(0,0,0,0.6);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 4px;
    padding: 4px 8px;
    display: flex;
    flex-direction: column;
    backdrop-filter: blur(4px);
  }
  .emblem-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.5rem;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: rgba(255,255,255,0.45);
  }
  .emblem-value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
    font-weight: 800;
    color: var(--accent);
    letter-spacing: 0.04em;
    text-shadow: 0 0 8px var(--glow);
  }

  /* Headline metric */
  .headline-metric {
    text-align: center;
    padding: 0.85rem;
    background: rgba(0,0,0,0.35);
    border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
    border-radius: 8px;
  }
  .hm-value {
    font-size: 2.4rem;
    font-weight: 900;
    line-height: 1;
    color: #fff;
    text-shadow: 0 0 20px var(--glow);
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
  }
  .hm-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: var(--accent);
    margin-top: 0.4rem;
  }

  /* Right column */
  .panel-name-row { margin-bottom: 1rem; }
  .panel-cat {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: var(--accent);
    text-transform: uppercase;
  }
  .panel-name {
    font-size: clamp(1.5rem, 2.6vw, 2.2rem);
    font-weight: 900;
    line-height: 1.05;
    letter-spacing: -0.025em;
    margin: 4px 0 0;
    background: linear-gradient(135deg, #fff, color-mix(in srgb, var(--accent) 60%, #fff));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .panel-objective {
    background: rgba(0,0,0,0.3);
    border-left: 2px solid var(--accent);
    border-radius: 0 8px 8px 0;
    padding: 0.7rem 0.85rem;
    margin-bottom: 1rem;
  }
  .obj-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.18em;
    color: var(--accent);
    display: block;
    margin-bottom: 4px;
  }
  .panel-objective p { margin: 0; font-size: 0.88rem; line-height: 1.55; color: rgba(255,255,255,0.78); }

  /* Bars */
  .panel-bars {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    margin-bottom: 1rem;
  }
  .bar-row {
    display: grid;
    grid-template-columns: 90px 1fr 36px;
    align-items: center;
    gap: 0.6rem;
  }
  .bar-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.18em;
    color: rgba(255,255,255,0.55);
  }
  .bar-track {
    position: relative;
    height: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 4px;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 1.2s cubic-bezier(0.22,1,0.36,1);
    box-shadow: 0 0 10px var(--glow), inset 0 0 4px rgba(255,255,255,0.4);
  }
  .bar-ticks {
    position: absolute; inset: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    pointer-events: none;
    padding: 0 1px;
  }
  .bar-tick {
    width: 1px; height: 100%;
    background: rgba(0,0,0,0.4);
  }
  .bar-value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
    font-weight: 800;
    text-align: right;
    font-variant-numeric: tabular-nums;
    text-shadow: 0 0 6px var(--glow);
  }

  /* Tech */
  .panel-tech { margin-bottom: 1rem; }
  .tech-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.55rem;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: rgba(255,255,255,0.45);
    display: block;
    margin-bottom: 0.5rem;
  }
  .tech-row { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .tech-chip {
    display: inline-flex;
    align-items: center;
    padding: 0.3rem 0.65rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    font-weight: 700;
    color: rgba(255,255,255,0.85);
    background: color-mix(in srgb, var(--accent) 8%, rgba(255,255,255,0.03));
    border: 1px solid color-mix(in srgb, var(--accent) 30%, rgba(255,255,255,0.08));
    border-radius: 4px;
    transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  }
  .tech-chip:hover {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    border-color: var(--accent);
    transform: translateY(-1px);
  }

  /* CTA */
  .panel-cta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .cta-access {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 1.2rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.16em;
    color: #fff;
    background: linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 65%, #000));
    border: 1px solid var(--accent);
    border-radius: 6px;
    text-decoration: none;
    box-shadow: 0 0 16px var(--glow);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .cta-access:hover {
    transform: translateY(-2px);
    box-shadow: 0 0 24px var(--glow), 0 6px 14px rgba(0,0,0,0.4);
  }
  .cta-access .hud-corner { color: #fff; opacity: 1; border-color: #fff; width: 7px; height: 7px; }
  .cta-access .hud-corner.tl { top: -3px; left: -3px;  border-radius: 0; border-right: 0; border-bottom: 0; }
  .cta-access .hud-corner.tr { top: -3px; right: -3px; border-radius: 0; border-left: 0;  border-bottom: 0; }
  .cta-access .hud-corner.bl { bottom: -3px; left: -3px;  border-radius: 0; border-right: 0; border-top: 0; }
  .cta-access .hud-corner.br { bottom: -3px; right: -3px; border-radius: 0; border-left: 0;  border-top: 0; }

  .cta-locked {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 1rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    font-weight: 800;
    letter-spacing: 0.18em;
    color: rgba(255,255,255,0.55);
    background: rgba(255,255,255,0.03);
    border: 1px dashed rgba(255,255,255,0.18);
    border-radius: 6px;
  }

  .status-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.18em;
    color: #10b981;
  }
  .status-tag-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 6px #10b981;
    animation: dotPulse 1.6s ease-in-out infinite;
  }

  /* === EMBLEM ANIMATIONS === */
  .trace { stroke-dasharray: 200; stroke-dashoffset: 200; animation: traceDraw 2s ease-out forwards; }
  .trace.t2 { animation-delay: 0.15s; }
  .trace.t3 { animation-delay: 0.3s; }
  .trace.t4 { animation-delay: 0.45s; }
  .trace.t5 { animation-delay: 0.6s; }
  @keyframes traceDraw { to { stroke-dashoffset: 0; } }
  .chip { animation: chipPulse 2.4s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
  @keyframes chipPulse { 0%,100% { filter: drop-shadow(0 0 0 transparent); } 50% { filter: drop-shadow(0 0 6px currentColor); } }
  .emblem-pulse { animation: emblemPulseGrow 2.8s ease-out infinite; }
  @keyframes emblemPulseGrow {
    0%   { r: 18; opacity: 0.7; }
    100% { r: 60; opacity: 0;   }
  }

  .graph-line { stroke-dasharray: 80; stroke-dashoffset: 80; animation: lineDraw 1.4s ease-out forwards; }
  @keyframes lineDraw { to { stroke-dashoffset: 0; } }
  .graph-node { opacity: 0; animation: nodeFade 0.5s ease-out forwards; }
  @keyframes nodeFade { to { opacity: 0.85; } }
  .graph-hub { animation: hubPulse 2s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
  @keyframes hubPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }

  .pulse-ring { animation: pulseRing 2.4s ease-out infinite; transform-origin: center; transform-box: fill-box; }
  @keyframes pulseRing {
    0%   { transform: scale(0.4); opacity: 0.9; }
    100% { transform: scale(2.2); opacity: 0;   }
  }
  .pulse-core { animation: corePulse 1.6s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
  @keyframes corePulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.3); } }

  .bcast-tri { animation: bcastSlide 3s ease-in-out infinite; transform-origin: 80px 100px; transform-box: fill-box; }
  @keyframes bcastSlide { 0%,100% { transform: translateX(0); } 50% { transform: translateX(6px); } }
  .bcast-front { animation: chipPulse 2.4s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
  .bcast-arc { stroke-dasharray: 60; stroke-dashoffset: 60; animation: lineDraw 1.6s ease-out infinite alternate; }
`;
