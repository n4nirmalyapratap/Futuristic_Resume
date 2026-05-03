import { useEffect, useRef, useState } from 'react';

interface Module {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  skills: string[];
  /** Mastery level shown on the gauge bar (0-100). */
  level: number;
}

const MODULES: Module[] = [
  {
    id: '01',
    title: 'Core Mastery',
    subtitle: 'Backend Systems',
    color: '#6366f1',
    skills: ['Node.js', 'Python', 'NestJS', 'Django', 'Express'],
    level: 95,
  },
  {
    id: '02',
    title: 'Cloud & Data',
    subtitle: 'Infrastructure',
    color: '#3b82f6',
    skills: ['AWS', 'Azure', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker'],
    level: 88,
  },
  {
    id: '03',
    title: 'Frontend',
    subtitle: 'Interface Layer',
    color: '#10b981',
    skills: ['React', 'Angular', 'TypeScript', 'HTML5/CSS3'],
    level: 80,
  },
  {
    id: '04',
    title: 'DevOps',
    subtitle: 'Workflow & Scale',
    color: '#f59e0b',
    skills: ['CI/CD', 'Git', 'JIRA', 'Microservices'],
    level: 84,
  },
];

function ModulePanel({ mod, index, hovered, onHover }: {
  mod: Module;
  index: number;
  hovered: boolean;
  onHover: (id: string | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [gaugeValue, setGaugeValue] = useState(0);

  // Reveal on scroll
  useEffect(() => {
    const obs = new IntersectionObserver(
      e => {
        if (e[0].isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  // Animate the gauge bar after it becomes visible
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setGaugeValue(mod.level), 150 + index * 120);
    return () => clearTimeout(t);
  }, [visible, mod.level, index]);

  const delay = index * 100;

  return (
    <div
      ref={ref}
      className={`module-panel ${hovered ? 'is-hovered' : ''}`}
      onMouseEnter={() => onHover(mod.id)}
      onMouseLeave={() => onHover(null)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(0) translateZ(0)' : 'translateX(-30px) translateZ(-40px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        // CSS variables consumed by the panel's pseudo-elements
        ['--accent' as string]: mod.color,
        ['--accent-glow' as string]: `${mod.color}55`,
        ['--accent-line' as string]: `${mod.color}90`,
      } as React.CSSProperties}
    >
      {/* Top corner brackets — sci-fi HUD frame */}
      <span className="hud-corner tl" />
      <span className="hud-corner tr" />
      <span className="hud-corner bl" />
      <span className="hud-corner br" />

      {/* Scanline overlay */}
      <div className="scanlines" />

      {/* Header row: ID + status orb + title + live dot */}
      <div className="module-head">
        <span className="module-id">[{mod.id}]</span>
        <div className="module-orb-wrap">
          <span className="module-orb" />
          <span className="module-orb-pulse" />
        </div>
        <div className="module-title-wrap">
          <h4 className="module-title">{mod.title}</h4>
          <span className="module-sub">{mod.subtitle}</span>
        </div>
        <span className="module-live">
          <span className="live-dot" /> LIVE
        </span>
      </div>

      {/* Skills as chips */}
      <div className="module-chips">
        {mod.skills.map((s, i) => (
          <span
            key={s}
            className="chip"
            style={{
              transitionDelay: `${i * 30}ms`,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(8px)',
            }}
          >
            {s}
          </span>
        ))}
      </div>

      {/* Bottom: signal-strength gauge + numeric readout */}
      <div className="module-gauge-row">
        <div className="module-gauge">
          <div
            className="module-gauge-fill"
            style={{ width: `${gaugeValue}%` }}
          />
          {/* Tick marks */}
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="gauge-tick" style={{ left: `${i * 10}%` }} />
          ))}
        </div>
        <span className="module-gauge-value">{gaugeValue}%</span>
      </div>
    </div>
  );
}

export default function SkillsConsole() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [headVisible, setHeadVisible] = useState(false);
  const headRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      e => {
        if (e[0].isIntersecting) {
          setHeadVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (headRef.current) obs.observe(headRef.current);
    return () => obs.disconnect();
  }, []);

  // Cursor blink for terminal lines
  const [blink, setBlink] = useState(true);
  useEffect(() => {
    const i = setInterval(() => setBlink(b => !b), 600);
    return () => clearInterval(i);
  }, []);

  return (
    <div className="skills-console">
      {/* === Header / heading === */}
      <div
        ref={headRef}
        className="console-head"
        style={{
          opacity: headVisible ? 1 : 0,
          transform: headVisible ? 'translateX(0)' : 'translateX(-20px)',
          transition: 'opacity 0.6s ease, transform 0.7s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        <div className="console-status">
          <span className="status-dot" /> SYS.LINK ESTABLISHED
        </div>
        <div className="console-eyebrow">
          <span className="eyebrow-bracket">&lt;</span>
          TECHNICAL ECOSYSTEM
          <span className="eyebrow-bracket">/&gt;</span>
        </div>
        <h3 className="console-title">
          <span className="heading-3d">Skill</span>
          <br />
          <span className="heading-3d teal text-gradient">Universe</span>
        </h3>
        <p className="console-hint">
          <span className="hint-arrow">→</span> Hover any node to scan
        </p>
      </div>

      {/* === Module panels === */}
      <div className="modules">
        {MODULES.map((m, i) => (
          <ModulePanel
            key={m.id}
            mod={m}
            index={i}
            hovered={hovered === m.id}
            onHover={setHovered}
          />
        ))}
      </div>

      {/* === Bottom terminal readout === */}
      <div className="console-foot">
        <span className="foot-prompt">$</span> scanning skill_universe<span className="foot-dots">...</span>
        <span className={`foot-cursor ${blink ? 'on' : 'off'}`}>▮</span>
      </div>

      <style>{`
        .skills-console {
          font-family: 'Inter', sans-serif;
          color: #fff;
        }

        /* === Header === */
        .console-head { margin-bottom: 1.5rem; }
        .console-status {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          color: #10b981;
          padding: 0.3rem 0.7rem;
          border: 1px solid rgba(16,185,129,0.4);
          background: rgba(16,185,129,0.08);
          border-radius: 4px;
          margin-bottom: 1rem;
          box-shadow: 0 0 12px rgba(16,185,129,0.15);
        }
        .status-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
          animation: dotPulse 1.4s ease-in-out infinite;
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%      { opacity: 1;   transform: scale(1.4); }
        }
        .console-eyebrow {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          color: #2dd4bf;
          margin-bottom: 0.6rem;
        }
        .eyebrow-bracket { color: rgba(255,255,255,0.35); margin: 0 0.25rem; }
        .console-title {
          font-size: 2.5rem;
          font-weight: 900;
          line-height: 1;
          margin-bottom: 0.6rem;
        }
        .console-hint {
          font-size: 0.78rem;
          color: rgba(255,255,255,0.5);
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          letter-spacing: 0.05em;
        }
        .hint-arrow { color: #2dd4bf; font-weight: 700; margin-right: 0.3rem; }

        /* === Modules === */
        .modules {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .module-panel {
          position: relative;
          padding: 0.95rem 1rem 0.85rem;
          background:
            linear-gradient(180deg, rgba(15,20,38,0.65), rgba(8,12,25,0.85));
          border: 1px solid var(--accent-line);
          border-radius: 10px;
          backdrop-filter: blur(10px);
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease, border-color 0.3s ease;
          will-change: transform;
        }
        .module-panel.is-hovered {
          transform: translateX(4px);
          background:
            linear-gradient(180deg, rgba(20,28,55,0.85), rgba(10,15,32,0.95));
          box-shadow:
            0 0 0 1px var(--accent),
            0 0 25px var(--accent-glow),
            inset 0 0 30px rgba(255,255,255,0.02);
        }

        /* Bracket corners */
        .hud-corner {
          position: absolute;
          width: 10px;
          height: 10px;
          border: 1.5px solid var(--accent);
          opacity: 0.85;
          pointer-events: none;
        }
        .hud-corner.tl { top: -1px; left: -1px;  border-right: 0; border-bottom: 0; border-top-left-radius: 4px; }
        .hud-corner.tr { top: -1px; right: -1px; border-left: 0;  border-bottom: 0; border-top-right-radius: 4px; }
        .hud-corner.bl { bottom: -1px; left: -1px;  border-right: 0; border-top: 0; border-bottom-left-radius: 4px; }
        .hud-corner.br { bottom: -1px; right: -1px; border-left: 0;  border-top: 0; border-bottom-right-radius: 4px; }

        /* Scanlines */
        .scanlines {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 3px,
            rgba(255,255,255,0.022) 3px,
            rgba(255,255,255,0.022) 4px
          );
          opacity: 0.5;
        }
        .module-panel.is-hovered .scanlines { opacity: 0.9; }

        /* Header row */
        .module-head {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          margin-bottom: 0.6rem;
          position: relative;
          z-index: 1;
        }
        .module-id {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.7rem;
          font-weight: 800;
          color: var(--accent);
          letter-spacing: 0.05em;
          opacity: 0.9;
        }
        .module-orb-wrap {
          position: relative;
          width: 12px;
          height: 12px;
          flex-shrink: 0;
        }
        .module-orb {
          position: absolute;
          inset: 2px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 10px var(--accent), 0 0 18px var(--accent-glow);
        }
        .module-orb-pulse {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px solid var(--accent);
          opacity: 0;
          animation: orbPulse 2.2s ease-out infinite;
        }
        @keyframes orbPulse {
          0%   { transform: scale(0.6); opacity: 0.85; }
          100% { transform: scale(2.2); opacity: 0;    }
        }
        .module-title-wrap { flex: 1; min-width: 0; line-height: 1.1; }
        .module-title {
          font-size: 0.92rem;
          font-weight: 800;
          color: #fff;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .module-sub {
          display: block;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.62rem;
          font-weight: 600;
          color: rgba(255,255,255,0.4);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          margin-top: 0.1rem;
        }
        .module-live {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.55rem;
          font-weight: 800;
          color: rgba(255,255,255,0.5);
          letter-spacing: 0.18em;
        }
        .live-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 6px var(--accent);
          animation: dotPulse 1.6s ease-in-out infinite;
        }

        /* Chips */
        .module-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.3rem 0.35rem;
          margin-bottom: 0.7rem;
          position: relative;
          z-index: 1;
        }
        .chip {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          padding: 0.2rem 0.55rem;
          border-radius: 4px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.78);
          transition: opacity 0.5s ease, transform 0.5s ease, background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
        }
        .module-panel.is-hovered .chip {
          background: var(--accent-glow);
          border-color: var(--accent);
          color: #fff;
        }

        /* Gauge */
        .module-gauge-row {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          position: relative;
          z-index: 1;
        }
        .module-gauge {
          flex: 1;
          position: relative;
          height: 6px;
          background: rgba(255,255,255,0.06);
          border-radius: 1px;
          overflow: hidden;
        }
        .module-gauge-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent), var(--accent), #ffffff);
          background-size: 200% 100%;
          background-position: 0% 50%;
          box-shadow: 0 0 10px var(--accent-glow);
          transition: width 1.4s cubic-bezier(0.22, 1, 0.36, 1);
          animation: gaugeShine 3s linear infinite;
        }
        @keyframes gaugeShine {
          0%   { background-position: 200% 50%; }
          100% { background-position: -200% 50%; }
        }
        .gauge-tick {
          position: absolute;
          top: 0; bottom: 0;
          width: 1px;
          background: rgba(0,0,0,0.4);
        }
        .module-gauge-value {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.65rem;
          font-weight: 800;
          color: var(--accent);
          letter-spacing: 0.05em;
          min-width: 32px;
          text-align: right;
          text-shadow: 0 0 6px var(--accent-glow);
        }

        /* Footer terminal */
        .console-foot {
          margin-top: 1rem;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.68rem;
          color: rgba(255,255,255,0.4);
          letter-spacing: 0.04em;
          padding: 0.5rem 0.7rem;
          background: rgba(0,0,0,0.25);
          border-left: 2px solid #2dd4bf;
          border-radius: 0 4px 4px 0;
        }
        .foot-prompt { color: #2dd4bf; font-weight: 800; margin-right: 0.4rem; }
        .foot-dots { letter-spacing: 0.3em; color: rgba(255,255,255,0.55); }
        .foot-cursor {
          display: inline-block;
          margin-left: 0.3rem;
          color: #2dd4bf;
          transition: opacity 0.05s linear;
        }
        .foot-cursor.on { opacity: 1; }
        .foot-cursor.off { opacity: 0; }
      `}</style>
    </div>
  );
}
