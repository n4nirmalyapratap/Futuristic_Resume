import { useEffect, useRef, useState } from 'react';

interface Experience {
  id: number;
  year: string;
  role: string;
  company: string;
  description: string;
  tags: string[];
  accent: string;
}

const experiences: Experience[] = [
  {
    id: 1,
    year: '2018',
    role: 'Academic Foundation',
    company: 'B.Tech Computer Science',
    description: 'Mastered algorithms and software engineering fundamentals.',
    tags: ['Algorithms', 'Data Structures', 'OOP'],
    accent: '#a78bfa',
  },
  {
    id: 2,
    year: '2019 – 2021',
    role: 'Full-Stack Developer',
    company: 'Innomick Technology',
    description: 'Delivered 6+ MERN applications and built interactive bots at scale.',
    tags: ['Node.js', 'React', 'MongoDB'],
    accent: '#6366f1',
  },
  {
    id: 3,
    year: '2021 – 2022',
    role: 'Senior MERN Consultant',
    company: 'Capgemini',
    description: 'Led the SmartSkarp recycling platform, optimizing pickup routing via AWS.',
    tags: ['AWS', 'NestJS', 'PostgreSQL'],
    accent: '#3b82f6',
  },
  {
    id: 4,
    year: '2022 – Present',
    role: 'Senior Backend Developer',
    company: 'Part Analytics (Altium)',
    description: 'Building AI-powered supply chain modules and optimizing distributed clusters.',
    tags: ['Python', 'AI/ML', 'Microservices'],
    accent: '#10b981',
  },
];

function Card3D({ exp, index }: { exp: Experience; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setTilt({ x: dy * -10, y: dx * 10 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const delay = index * 120;

  return (
    <div
      ref={ref}
      className="timeline-card-wrapper"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translateY(0) translateZ(0)'
          : `translateY(60px) translateZ(-80px)`,
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {/* Step number — floats outside the card */}
      <div
        className="step-badge"
        style={{ borderColor: exp.accent, color: exp.accent, boxShadow: `0 0 18px ${exp.accent}55` }}
      >
        {String(index + 1).padStart(2, '0')}
      </div>

      {/* 3D tilt card */}
      <div
        className="card-3d"
        style={{
          transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.15s ease',
          borderColor: `${exp.accent}30`,
          boxShadow: `0 0 0 1px ${exp.accent}20, 0 20px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)`,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Glow line at top of card */}
        <div
          className="card-glow-line"
          style={{ background: `linear-gradient(90deg, transparent, ${exp.accent}, transparent)` }}
        />

        {/* Year badge */}
        <span
          className="year-pill"
          style={{ background: `${exp.accent}20`, color: exp.accent, borderColor: `${exp.accent}40` }}
        >
          {exp.year}
        </span>

        <h3 className="card-role">{exp.role}</h3>
        <h4 className="card-company" style={{ color: exp.accent }}>
          {exp.company}
        </h4>
        <p className="card-desc">{exp.description}</p>

        <div className="card-tags">
          {exp.tags.map(tag => (
            <span
              key={tag}
              className="card-tag"
              style={{ background: `${exp.accent}15`, color: exp.accent }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Subtle inner shimmer on tilt */}
        <div
          className="card-shimmer"
          style={{
            background: `radial-gradient(circle at ${50 + tilt.y * 5}% ${50 + tilt.x * 5}%, ${exp.accent}12 0%, transparent 70%)`,
          }}
        />
      </div>
    </div>
  );
}

export default function ExperienceTimeline() {
  return (
    <div className="timeline-root">
      {/* Vertical glowing rail */}
      <div className="timeline-rail">
        <div className="timeline-rail-glow" />
      </div>

      <div className="timeline-grid">
        {experiences.map((exp, i) => (
          <Card3D key={exp.id} exp={exp} index={i} />
        ))}
      </div>

      <style>{`
        .timeline-root {
          position: relative;
          max-width: 900px;
          margin: 0 auto;
          padding: 2rem 0 4rem;
        }

        .timeline-rail {
          position: absolute;
          left: 50%;
          top: 0;
          bottom: 0;
          width: 1px;
          transform: translateX(-50%);
          background: linear-gradient(to bottom, transparent, rgba(99,102,241,0.15), rgba(99,102,241,0.5), rgba(16,185,129,0.5), rgba(16,185,129,0.15), transparent);
          z-index: 0;
        }

        .timeline-rail-glow {
          position: absolute;
          inset: 0;
          background: inherit;
          filter: blur(4px);
          opacity: 0.6;
        }

        .timeline-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem 5rem;
          position: relative;
          z-index: 1;
        }

        .timeline-card-wrapper {
          position: relative;
          /* Alternating sides: odd items right-align (push right), even left-align */
        }

        /* Odd (1st, 3rd) → right column, Even (2nd, 4th) → left column shift */
        .timeline-card-wrapper:nth-child(odd) {
          grid-column: 1;
          text-align: right;
        }
        .timeline-card-wrapper:nth-child(even) {
          grid-column: 2;
          text-align: left;
          margin-top: 3rem;
        }

        .step-badge {
          display: inline-block;
          font-size: 2.5rem;
          font-weight: 900;
          font-family: 'Inter', sans-serif;
          letter-spacing: -0.04em;
          line-height: 1;
          margin-bottom: 0.75rem;
          border-bottom: 2px solid;
          padding-bottom: 0.25rem;
          opacity: 0.9;
        }

        .card-3d {
          background: rgba(255,255,255,0.035);
          border: 1px solid;
          border-radius: 16px;
          padding: 1.75rem;
          position: relative;
          overflow: hidden;
          cursor: default;
          backdrop-filter: blur(8px);
          transform-style: preserve-3d;
          will-change: transform;
        }

        .card-glow-line {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          opacity: 0.8;
        }

        .year-pill {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          border: 1px solid;
          margin-bottom: 0.85rem;
        }

        .card-role {
          font-size: 1.15rem;
          font-weight: 800;
          margin-bottom: 0.3rem;
          background: linear-gradient(135deg, #ffffff, rgba(255,255,255,0.7));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .card-company {
          font-size: 0.9rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
        }

        .card-desc {
          font-size: 0.85rem;
          color: rgba(255,255,255,0.5);
          line-height: 1.6;
          margin-bottom: 1rem;
        }

        .card-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          justify-content: inherit;
        }

        .timeline-card-wrapper:nth-child(odd) .card-tags {
          justify-content: flex-end;
        }

        .card-tag {
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          padding: 0.2rem 0.6rem;
          border-radius: 999px;
          text-transform: uppercase;
        }

        .card-shimmer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          border-radius: 16px;
          transition: background 0.1s ease;
        }

        @media (max-width: 640px) {
          .timeline-rail { display: none; }
          .timeline-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          .timeline-card-wrapper:nth-child(odd),
          .timeline-card-wrapper:nth-child(even) {
            grid-column: 1;
            text-align: left;
            margin-top: 0;
          }
          .timeline-card-wrapper:nth-child(odd) .card-tags {
            justify-content: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
