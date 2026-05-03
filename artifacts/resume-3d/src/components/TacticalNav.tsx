import { useEffect, useState } from 'react';

interface TacticalNavProps {
  scrollTo: (id: string) => void;
  scrolled: boolean;
  visible: boolean;
}

const NAV_ITEMS: { id: string; label: string }[] = [
  { id: 'about',      label: 'ABOUT' },
  { id: 'skills',     label: 'SKILLS' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'projects',   label: 'PROJECTS' },
  { id: 'contact',    label: 'CONTACT' },
];

export default function TacticalNav({ scrollTo, scrolled, visible }: TacticalNavProps) {
  const [active, setActive] = useState<string>('hero');
  const [now, setNow] = useState(new Date());

  // Live clock
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

  // Scroll-spy: track which section is in view
  useEffect(() => {
    const ids = ['hero', ...NAV_ITEMS.map(n => n.id)];
    const obs = new IntersectionObserver(
      entries => {
        // Pick the entry with the largest intersection ratio that's intersecting
        const inView = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (inView[0]) setActive(inView[0].target.id);
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: '-15% 0px -50% 0px' }
    );
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <nav
        className={`tac-nav ${scrolled ? 'is-scrolled' : ''} ${visible ? '' : 'is-hidden'}`}
        aria-label="Primary"
      >
        {/* Top hairline scan bar */}
        <div className="tac-hairline" />

        <div className="tac-row">
          {/* === Logo block === */}
          <button className="tac-logo" onClick={() => scrollTo('hero')} aria-label="Home">
            <span className="tac-logo-bracket">◢</span>
            <span className="tac-logo-text">
              N<span className="tac-logo-dot">.</span>PRATAP
            </span>
            <span className="tac-logo-meta">
              <span className="tac-logo-id">[ID·NP-7741-Δ]</span>
              <span className="tac-logo-clr">CLEARANCE: <b>ALPHA</b></span>
            </span>
          </button>

          {/* === Center nav items === */}
          <div className="tac-items" role="menubar">
            {NAV_ITEMS.map((item, i) => {
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  role="menuitem"
                  className={`tac-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => scrollTo(item.id)}
                >
                  <span className="tac-item-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="tac-item-slash">/</span>
                  <span className="tac-item-label">{item.label}</span>
                  <span className="tac-item-underline" />
                </button>
              );
            })}
          </div>

          {/* === Right status block === */}
          <div className="tac-status">
            <span className="tac-rec" aria-label="Recording">
              <span className="tac-rec-dot" />
              <span>REC</span>
            </span>
            <span className="tac-divider" />
            <span className="tac-clock">
              <span className="tac-clock-label">UTC</span>
              <span className="tac-clock-time">{timeStr}</span>
            </span>
            <span className="tac-divider" />
            <span className="tac-online">
              <span className="tac-online-dot" />
              ONLINE
            </span>
          </div>
        </div>
      </nav>

      <style>{`
        .tac-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 50;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          color: rgba(255,255,255,0.85);
          transition: transform 0.35s ease, background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
          background: linear-gradient(180deg, rgba(8,12,25,0.55) 0%, rgba(8,12,25,0) 100%);
          border-bottom: 1px solid transparent;
        }
        .tac-nav.is-scrolled {
          background: rgba(8,12,25,0.78);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(45,212,191,0.18);
          box-shadow: 0 2px 30px rgba(0,0,0,0.4), 0 0 30px rgba(45,212,191,0.05);
        }
        .tac-nav.is-hidden { transform: translateY(-100%); }

        /* Animated hairline at the very top */
        .tac-hairline {
          height: 1px;
          background: linear-gradient(90deg, transparent 0%, #6366f1 25%, #2dd4bf 50%, #6366f1 75%, transparent 100%);
          background-size: 200% 100%;
          opacity: 0.7;
          animation: hairlineSweep 6s linear infinite;
        }
        @keyframes hairlineSweep {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .tac-row {
          display: grid;
          grid-template-columns: minmax(180px, 1fr) auto minmax(180px, 1fr);
          align-items: center;
          gap: 1.5rem;
          padding: 0.65rem 1.25rem;
        }

        /* === LOGO === */
        .tac-logo {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          background: transparent;
          border: 0;
          padding: 0;
          cursor: pointer;
          color: inherit;
          justify-self: start;
        }
        .tac-logo-bracket {
          color: #2dd4bf;
          font-size: 1rem;
          line-height: 1;
          text-shadow: 0 0 8px rgba(45,212,191,0.65);
          transition: transform 0.25s ease;
        }
        .tac-logo:hover .tac-logo-bracket { transform: rotate(-15deg) scale(1.15); }
        .tac-logo-text {
          font-size: 0.95rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          color: #fff;
          line-height: 1;
        }
        .tac-logo-dot { color: #6366f1; }
        .tac-logo-meta {
          display: none;
          flex-direction: column;
          gap: 1px;
          margin-left: 0.5rem;
          padding-left: 0.65rem;
          border-left: 1px solid rgba(255,255,255,0.12);
          line-height: 1.1;
          text-align: left;
        }
        @media (min-width: 1024px) {
          .tac-logo-meta { display: inline-flex; }
        }
        .tac-logo-id {
          font-size: 0.55rem;
          color: rgba(255,255,255,0.45);
          letter-spacing: 0.1em;
        }
        .tac-logo-clr {
          font-size: 0.55rem;
          color: rgba(255,255,255,0.45);
          letter-spacing: 0.1em;
        }
        .tac-logo-clr b { color: #2dd4bf; font-weight: 800; }

        /* === NAV ITEMS === */
        .tac-items {
          display: none;
          align-items: center;
          gap: 0.25rem;
          justify-self: center;
          padding: 0.25rem 0.45rem;
          background: rgba(15,20,38,0.55);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 8px;
          backdrop-filter: blur(8px);
        }
        @media (min-width: 768px) { .tac-items { display: inline-flex; } }

        .tac-item {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.5rem 0.7rem;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: rgba(255,255,255,0.55);
          background: transparent;
          border: 0;
          border-radius: 5px;
          cursor: pointer;
          transition: color 0.2s ease, background 0.2s ease;
        }
        .tac-item-num {
          font-size: 0.55rem;
          color: rgba(45,212,191,0.6);
          font-weight: 800;
        }
        .tac-item-slash { color: rgba(255,255,255,0.25); font-weight: 400; }
        .tac-item-label { color: inherit; }
        .tac-item-underline {
          position: absolute;
          left: 50%;
          bottom: 4px;
          width: 0;
          height: 1.5px;
          background: linear-gradient(90deg, #6366f1, #2dd4bf);
          transform: translateX(-50%);
          transition: width 0.25s ease;
          box-shadow: 0 0 6px rgba(45,212,191,0.7);
        }
        .tac-item:hover {
          color: #fff;
          background: rgba(45,212,191,0.06);
        }
        .tac-item:hover .tac-item-underline { width: 60%; }
        .tac-item.is-active {
          color: #fff;
          background: rgba(99,102,241,0.12);
        }
        .tac-item.is-active .tac-item-num { color: #2dd4bf; }
        .tac-item.is-active .tac-item-underline { width: 80%; }

        /* === STATUS === */
        .tac-status {
          display: none;
          align-items: center;
          gap: 0.55rem;
          justify-self: end;
          font-size: 0.6rem;
          letter-spacing: 0.14em;
          color: rgba(255,255,255,0.55);
        }
        @media (min-width: 640px) { .tac-status { display: inline-flex; } }

        .tac-divider { width: 1px; height: 12px; background: rgba(255,255,255,0.12); }

        .tac-rec {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          color: #ef4444;
          font-weight: 800;
        }
        .tac-rec-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 8px #ef4444;
          animation: blinkFast 1s steps(2, end) infinite;
        }
        @keyframes blinkFast { 50% { opacity: 0.25; } }

        .tac-clock { display: inline-flex; align-items: baseline; gap: 0.3rem; }
        .tac-clock-label { color: rgba(255,255,255,0.35); font-weight: 700; }
        .tac-clock-time {
          color: #fff;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.04em;
        }

        .tac-online {
          display: none;
          align-items: center;
          gap: 0.3rem;
          color: #10b981;
          font-weight: 800;
        }
        @media (min-width: 1024px) { .tac-online { display: inline-flex; } }
        .tac-online-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
          animation: dotPulse 1.6s ease-in-out infinite;
        }
        @keyframes dotPulse { 0%,100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.4); } }

        /* Mobile compact */
        @media (max-width: 767px) {
          .tac-row { grid-template-columns: 1fr auto; padding: 0.5rem 0.85rem; gap: 0.6rem; }
        }
      `}</style>
    </>
  );
}
