import { useEffect, useRef, useState } from 'react';

interface Experience {
  id: number;
  year: string;
  role: string;
  company: string;
  description: string;
  tags: string[];
  accent: string;
  glyph: string;
}

const experiences: Experience[] = [
  {
    id: 1,
    year: '2018',
    role: 'Academic Foundation',
    company: 'B.Tech Computer Science',
    description: 'Mastered algorithms, data structures, and software engineering fundamentals.',
    tags: ['Algorithms', 'Data Structures', 'OOP'],
    accent: '#a78bfa',
    glyph: '◆',
  },
  {
    id: 2,
    year: '2019 – 2021',
    role: 'Full-Stack Developer',
    company: 'Innomick Technology',
    description: 'Delivered 6+ MERN applications and built interactive bots at scale.',
    tags: ['Node.js', 'React', 'MongoDB'],
    accent: '#6366f1',
    glyph: '▲',
  },
  {
    id: 3,
    year: '2021 – 2022',
    role: 'Senior MERN Consultant',
    company: 'Capgemini',
    description: 'Led the SmartSkarp recycling platform, optimizing pickup routing via AWS.',
    tags: ['AWS', 'NestJS', 'PostgreSQL'],
    accent: '#3b82f6',
    glyph: '●',
  },
  {
    id: 4,
    year: '2022 – Present',
    role: 'Senior Backend Developer',
    company: 'Part Analytics (Altium)',
    description: 'Building AI-powered supply chain modules and optimizing distributed clusters.',
    tags: ['Python', 'AI/ML', 'Microservices'],
    accent: '#10b981',
    glyph: '★',
  },
];

export default function ExperienceTimeline() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // 0 to 1 across the whole voyage
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isMobile) return;

    const update = () => {
      if (!sectionRef.current) return;
      const r = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      // We treat scroll progress as: 0 when section top hits viewport top,
      // 1 when bottom of section minus 1 viewport reaches viewport top.
      const total = sectionRef.current.offsetHeight - vh;
      const scrolled = -r.top;
      const p = Math.max(0, Math.min(1, scrolled / total));
      setProgress(p);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isMobile]);

  // === MOBILE: simple stacked cards ===
  if (isMobile) {
    return (
      <div className="voyage-mobile-root">
        {experiences.map((exp, i) => (
          <div key={exp.id} className="voyage-mobile-card" style={{ borderColor: `${exp.accent}40`, boxShadow: `0 0 30px ${exp.accent}20` }}>
            <div className="vm-glyph" style={{ color: exp.accent }}>{exp.glyph}</div>
            <div className="vm-step">CHAPTER {String(i + 1).padStart(2, '0')}</div>
            <div className="vm-year" style={{ color: exp.accent }}>{exp.year}</div>
            <h3 className="vm-role">{exp.role}</h3>
            <h4 className="vm-company" style={{ color: exp.accent }}>{exp.company}</h4>
            <p className="vm-desc">{exp.description}</p>
            <div className="vm-tags">
              {exp.tags.map(t => (
                <span key={t} className="vm-tag" style={{ background: `${exp.accent}20`, color: exp.accent }}>{t}</span>
              ))}
            </div>
          </div>
        ))}
        <style>{`
          .voyage-mobile-root { display: flex; flex-direction: column; gap: 1.5rem; max-width: 600px; margin: 0 auto; }
          .voyage-mobile-card { background: rgba(255,255,255,0.04); border: 1.5px solid; border-radius: 16px; padding: 1.5rem; backdrop-filter: blur(8px); }
          .vm-glyph { font-size: 2rem; line-height: 1; margin-bottom: 0.5rem; }
          .vm-step { font-size: 0.7rem; font-weight: 800; letter-spacing: 0.2em; color: rgba(255,255,255,0.4); margin-bottom: 0.4rem; }
          .vm-year { font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: 0.05em; }
          .vm-role { font-size: 1.15rem; font-weight: 800; color: #fff; margin-bottom: 0.25rem; }
          .vm-company { font-size: 0.9rem; font-weight: 600; margin-bottom: 0.75rem; }
          .vm-desc { font-size: 0.85rem; color: rgba(255,255,255,0.55); line-height: 1.6; margin-bottom: 1rem; }
          .vm-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; }
          .vm-tag { font-size: 0.68rem; font-weight: 600; letter-spacing: 0.06em; padding: 0.2rem 0.6rem; border-radius: 999px; text-transform: uppercase; }
        `}</style>
      </div>
    );
  }

  // === DESKTOP: 3D HYPERSPACE VOYAGE ===
  // Each card occupies a 1/N segment of the scroll progress
  const N = experiences.length;
  const activeFloat = progress * N;        // e.g. 1.6 = between card 1 and 2, closer to 2
  const activeIdx = Math.min(N - 1, Math.floor(activeFloat));

  return (
    <div ref={sectionRef} className="voyage-section">
      <div className="voyage-sticky">
        {/* === Synthwave grid floor & ceiling === */}
        <div className="voyage-grid-floor" style={{ '--scroll-shift': `${progress * 100}px` } as React.CSSProperties} />
        <div className="voyage-grid-ceil"  style={{ '--scroll-shift': `${progress * 100}px` } as React.CSSProperties} />

        {/* === Speed streaks === */}
        <div className="voyage-streaks">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="streak"
              style={{
                top:    `${(i * 73) % 100}%`,
                left:   `${(i * 47) % 100}%`,
                animationDelay: `${(i * 0.13) % 1.5}s`,
                animationDuration: `${0.8 + (i % 5) * 0.2}s`,
              }}
            />
          ))}
        </div>

        {/* === Sun / horizon glow === */}
        <div className="voyage-horizon" style={{ background: `radial-gradient(ellipse at center, ${experiences[activeIdx].accent}50 0%, transparent 60%)` }} />

        {/* === 3D card stage === */}
        <div className="voyage-stage">
          {experiences.map((exp, i) => {
            // distance from active position in "segment units"
            const dist = i - activeFloat + 0.5;
            // map to 3D values
            const z = -Math.abs(dist) * 320; // farther = more negative Z
            const xOffset = dist * 380;
            const opacity = Math.max(0, 1 - Math.abs(dist) * 0.6);
            const isActive = Math.abs(dist) < 0.5;
            const scale = isActive ? 1 : 0.8;
            const rotateY = -dist * 18;

            return (
              <div
                key={exp.id}
                className={`voyage-card ${isActive ? 'is-active' : ''}`}
                style={{
                  transform: `translate3d(${xOffset}px, 0, ${z}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  borderColor: `${exp.accent}80`,
                  boxShadow: isActive
                    ? `0 0 40px ${exp.accent}60, 0 0 100px ${exp.accent}30, inset 0 1px 0 rgba(255,255,255,0.08)`
                    : `0 0 20px ${exp.accent}30`,
                  zIndex: 10 - Math.round(Math.abs(dist) * 10),
                }}
              >
                {/* Gigantic ghost year behind card */}
                <div className="voyage-ghost-year" style={{ color: `${exp.accent}15` }}>
                  {exp.year.split(' ')[0]}
                </div>

                <div
                  className="voyage-card-glyph"
                  style={{ color: exp.accent, textShadow: `0 0 20px ${exp.accent}, 0 0 40px ${exp.accent}80` }}
                >
                  {exp.glyph}
                </div>

                <div className="voyage-chapter">CHAPTER {String(i + 1).padStart(2, '0')}</div>

                <div className="voyage-year-pill" style={{ background: `${exp.accent}20`, color: exp.accent, borderColor: `${exp.accent}60` }}>
                  {exp.year}
                </div>

                <h3 className="voyage-role">{exp.role}</h3>
                <h4 className="voyage-company" style={{ color: exp.accent, textShadow: `0 0 12px ${exp.accent}80` }}>
                  {exp.company}
                </h4>
                <p className="voyage-desc">{exp.description}</p>

                <div className="voyage-tags">
                  {exp.tags.map(t => (
                    <span key={t} className="voyage-tag" style={{ background: `${exp.accent}20`, color: exp.accent, borderColor: `${exp.accent}60` }}>
                      {t}
                    </span>
                  ))}
                </div>

                {/* Glowing top border line */}
                <div className="voyage-card-line" style={{ background: `linear-gradient(90deg, transparent, ${exp.accent}, transparent)` }} />
              </div>
            );
          })}
        </div>

        {/* === Bottom progress rail with year markers === */}
        <div className="voyage-rail">
          <div className="voyage-rail-track">
            <div
              className="voyage-rail-fill"
              style={{
                width: `${progress * 100}%`,
                background: `linear-gradient(90deg, #a78bfa, #6366f1, #3b82f6, #10b981)`,
                boxShadow: `0 0 14px ${experiences[activeIdx].accent}cc`,
              }}
            />
            <div
              className="voyage-rail-dot"
              style={{
                left: `${progress * 100}%`,
                background: experiences[activeIdx].accent,
                boxShadow: `0 0 18px ${experiences[activeIdx].accent}, 0 0 36px ${experiences[activeIdx].accent}80`,
              }}
            />
          </div>
          <div className="voyage-rail-labels">
            {experiences.map((exp, i) => (
              <div
                key={exp.id}
                className={`voyage-rail-label ${i === activeIdx ? 'active' : ''}`}
                style={{
                  left: `${((i + 0.5) / N) * 100}%`,
                  color: i === activeIdx ? exp.accent : 'rgba(255,255,255,0.35)',
                  textShadow: i === activeIdx ? `0 0 10px ${exp.accent}80` : 'none',
                }}
              >
                <span className="voyage-rail-glyph">{exp.glyph}</span>
                <span className="voyage-rail-year">{exp.year.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* === Top HUD: scroll hint === */}
        <div className="voyage-hud">
          <div className="voyage-hud-label">CAREER VOYAGE</div>
          <div className="voyage-hud-counter">{String(activeIdx + 1).padStart(2, '0')} <span className="voyage-hud-slash">/</span> {String(N).padStart(2, '0')}</div>
          <div className="voyage-hud-hint">{progress > 0.95 ? 'Voyage complete →' : '↓ scroll to advance'}</div>
        </div>
      </div>

      <style>{`
        /* Section is taller than viewport so we have room to scroll-jack */
        .voyage-section {
          position: relative;
          height: 380vh;
          margin: 0 -1.5rem;
        }
        .voyage-sticky {
          position: sticky;
          top: 0;
          height: 100vh;
          width: 100%;
          overflow: hidden;
          perspective: 1400px;
          background:
            radial-gradient(ellipse at center 70%, rgba(99,102,241,0.08), transparent 60%),
            linear-gradient(180deg, transparent 0%, rgba(10,15,30,0.4) 50%, transparent 100%);
        }

        /* === Synthwave grid floor (perspective-tilted) === */
        .voyage-grid-floor, .voyage-grid-ceil {
          position: absolute;
          left: -50%;
          width: 200%;
          height: 70vh;
          background-image:
            linear-gradient(rgba(99,102,241,0.35) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.25) 1px, transparent 1px);
          background-size: 60px 60px;
          background-position: 0 var(--scroll-shift);
          opacity: 0.5;
          transition: background-position 0.05s linear;
        }
        .voyage-grid-floor {
          bottom: -10vh;
          transform: perspective(800px) rotateX(72deg);
          transform-origin: top center;
          mask-image: linear-gradient(to top, black 0%, transparent 90%);
          -webkit-mask-image: linear-gradient(to top, black 0%, transparent 90%);
        }
        .voyage-grid-ceil {
          top: -10vh;
          transform: perspective(800px) rotateX(-72deg);
          transform-origin: bottom center;
          opacity: 0.25;
          mask-image: linear-gradient(to bottom, black 0%, transparent 90%);
          -webkit-mask-image: linear-gradient(to bottom, black 0%, transparent 90%);
        }

        /* === Speed streaks === */
        .voyage-streaks {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }
        .streak {
          position: absolute;
          width: 2px;
          height: 60px;
          background: linear-gradient(to bottom, transparent, rgba(167,139,250,0.6), transparent);
          animation: streakFly linear infinite;
          opacity: 0.5;
        }
        @keyframes streakFly {
          0%   { transform: translate3d(0, -50vh, 0)   scaleY(0.4); opacity: 0; }
          30%  {                                          opacity: 0.7; }
          100% { transform: translate3d(0,  50vh, 0)   scaleY(2);   opacity: 0; }
        }

        /* === Horizon sun glow === */
        .voyage-horizon {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 80vw;
          height: 60vh;
          transform: translate(-50%, -50%);
          pointer-events: none;
          transition: background 0.6s ease;
          filter: blur(20px);
        }

        /* === 3D card stage === */
        .voyage-stage {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          transform-style: preserve-3d;
          perspective: 1400px;
        }

        .voyage-card {
          position: absolute;
          width: 380px;
          padding: 1.75rem 1.75rem 1.5rem;
          background: linear-gradient(180deg, rgba(15, 20, 38, 0.85), rgba(8, 12, 25, 0.95));
          border: 1.5px solid;
          border-radius: 18px;
          backdrop-filter: blur(12px);
          transform-style: preserve-3d;
          will-change: transform, opacity;
          transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
                      opacity 0.4s ease,
                      box-shadow 0.4s ease;
          overflow: hidden;
        }

        .voyage-card.is-active {
          /* prominently lifted */
        }

        .voyage-card-line {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          opacity: 0.9;
        }

        .voyage-ghost-year {
          position: absolute;
          top: -20px;
          right: -10px;
          font-size: 7rem;
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.8;
          pointer-events: none;
          opacity: 1;
          z-index: 0;
        }

        .voyage-card-glyph {
          font-size: 2.2rem;
          line-height: 1;
          margin-bottom: 0.5rem;
          position: relative;
          z-index: 1;
        }

        .voyage-chapter {
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.25em;
          color: rgba(255,255,255,0.4);
          margin-bottom: 0.6rem;
          position: relative;
          z-index: 1;
        }

        .voyage-year-pill {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 0.3rem 0.85rem;
          border-radius: 999px;
          border: 1.5px solid;
          margin-bottom: 0.85rem;
          position: relative;
          z-index: 1;
        }

        .voyage-role {
          font-size: 1.5rem;
          font-weight: 900;
          color: #fff;
          margin-bottom: 0.25rem;
          letter-spacing: -0.02em;
          line-height: 1.15;
          position: relative;
          z-index: 1;
        }

        .voyage-company {
          font-size: 0.95rem;
          font-weight: 700;
          margin-bottom: 0.85rem;
          position: relative;
          z-index: 1;
        }

        .voyage-desc {
          font-size: 0.88rem;
          color: rgba(255,255,255,0.65);
          line-height: 1.55;
          margin-bottom: 1rem;
          position: relative;
          z-index: 1;
        }

        .voyage-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          position: relative;
          z-index: 1;
        }
        .voyage-tag {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          padding: 0.25rem 0.7rem;
          border-radius: 999px;
          border: 1px solid;
          text-transform: uppercase;
        }

        /* === Bottom progress rail === */
        .voyage-rail {
          position: absolute;
          bottom: 6vh;
          left: 50%;
          transform: translateX(-50%);
          width: min(720px, 80%);
          z-index: 20;
        }
        .voyage-rail-track {
          position: relative;
          height: 3px;
          background: rgba(255,255,255,0.08);
          border-radius: 2px;
        }
        .voyage-rail-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 0.05s linear;
        }
        .voyage-rail-dot {
          position: absolute;
          top: 50%;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: left 0.05s linear, background 0.3s ease;
        }
        .voyage-rail-labels {
          position: relative;
          height: 36px;
          margin-top: 14px;
        }
        .voyage-rail-label {
          position: absolute;
          transform: translateX(-50%);
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          text-align: center;
          line-height: 1.2;
          transition: color 0.3s ease, transform 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .voyage-rail-label.active {
          transform: translateX(-50%) scale(1.15);
        }
        .voyage-rail-glyph { font-size: 1rem; }
        .voyage-rail-year { font-size: 0.65rem; }

        /* === Top HUD === */
        .voyage-hud {
          position: absolute;
          top: 5vh;
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
          z-index: 20;
          pointer-events: none;
        }
        .voyage-hud-label {
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.4em;
          color: rgba(255,255,255,0.4);
          margin-bottom: 0.25rem;
        }
        .voyage-hud-counter {
          font-size: 2.5rem;
          font-weight: 900;
          letter-spacing: 0.05em;
          color: #fff;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }
        .voyage-hud-slash {
          color: rgba(255,255,255,0.3);
          font-weight: 400;
          margin: 0 0.2rem;
        }
        .voyage-hud-hint {
          margin-top: 0.4rem;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.2em;
          color: rgba(255,255,255,0.45);
          animation: hintPulse 2s ease-in-out infinite;
        }
        @keyframes hintPulse {
          0%, 100% { opacity: 0.4; }
          50%      { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
