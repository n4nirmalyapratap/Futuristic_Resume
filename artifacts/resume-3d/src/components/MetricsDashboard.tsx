import { useEffect, useRef, useState } from 'react';

interface Metric {
  id: string;
  /** Numeric value (e.g. 6, 25, 40). */
  value: number;
  suffix: string;
  label: string;
  /** What the dial fills to, 0-100. */
  fillPercent: number;
  /** Short delta caption shown next to the sparkline (e.g. "+18% YoY"). */
  delta: string;
  /** Sparkline series — values 0-1 normalized, ~16 points. */
  spark: number[];
  /** Accent color (hex). */
  color: string;
  glow: string;
  /** SVG icon (24x24 viewbox) shown above the dial. */
  icon: 'shield' | 'spark' | 'rocket';
}

const METRICS: Metric[] = [
  {
    id: 'years',
    value: 6,
    suffix: '+',
    label: 'Years Experience',
    fillPercent: 75,
    delta: '6 YR · MERN → AI/ML',
    spark: [0.15, 0.22, 0.28, 0.34, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.74, 0.78, 0.82, 0.88, 0.95],
    color: '#a78bfa',
    glow: '#a78bfa55',
    icon: 'shield',
  },
  {
    id: 'cost',
    value: 25,
    suffix: '%',
    label: 'Cost Reduction',
    fillPercent: 25,
    delta: 'AWS Spend ↓ Q3',
    spark: [0.95, 0.92, 0.88, 0.85, 0.78, 0.72, 0.65, 0.58, 0.55, 0.48, 0.42, 0.4, 0.38, 0.35, 0.32, 0.28],
    color: '#6366f1',
    glow: '#6366f155',
    icon: 'spark',
  },
  {
    id: 'efficiency',
    value: 40,
    suffix: '%',
    label: 'Efficiency Gain',
    fillPercent: 40,
    delta: 'Pipeline P95 ↑',
    spark: [0.2, 0.18, 0.25, 0.3, 0.28, 0.38, 0.42, 0.5, 0.55, 0.62, 0.68, 0.72, 0.78, 0.85, 0.92, 0.98],
    color: '#10b981',
    glow: '#10b98155',
    icon: 'rocket',
  },
];

function Icon({ name, color }: { name: Metric['icon']; color: string }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (name === 'shield')
    return <svg {...common}><path d="M12 2 L4 6 V12 C4 17 7 21 12 22 C17 21 20 17 20 12 V6 Z" /><path d="M9 12 L11 14 L15 10" /></svg>;
  if (name === 'spark')
    return <svg {...common}><path d="M12 3 L13 10 L20 11 L13 12 L12 19 L11 12 L4 11 L11 10 Z" /></svg>;
  return <svg {...common}><path d="M5 19 C 5 14 9 10 14 9 L 19 5 L 18 10 C 17 15 13 19 8 19 Z" /><circle cx="14" cy="9" r="1.5" /></svg>;
}

interface DialProps {
  metric: Metric;
  index: number;
  active: boolean;
}

function Dial({ metric, index, active }: DialProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);
  const [arcLen, setArcLen] = useState(0);

  // Reveal on scroll
  useEffect(() => {
    const obs = new IntersectionObserver(
      e => {
        if (e[0].isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  // Count-up animation
  useEffect(() => {
    if (!visible) return;
    const duration = 2200;
    const startAt = performance.now() + index * 220;
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - startAt;
      if (elapsed < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(metric.value * eased);
      setArcLen(metric.fillPercent * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, metric.value, metric.fillPercent, index]);

  // SVG dial geometry
  const size = 78;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  // Sweep covers 270° from 135° to 405° (i.e. an open-bottom gauge)
  const startAngle = 135;
  const endAngle = 135 + 270;
  const sweepAngle = (arcLen / 100) * 270;
  const arcPath = describeArc(cx, cy, r, startAngle, startAngle + sweepAngle);
  const fullArcPath = describeArc(cx, cy, r, startAngle, endAngle);

  // Tick marks
  const ticks = Array.from({ length: 22 }).map((_, i) => {
    const a = startAngle + (i / 21) * 270;
    const rad = (a - 90) * (Math.PI / 180);
    const inner = r - 3;
    const outer = r + 3;
    return {
      x1: cx + Math.cos(rad) * inner,
      y1: cy + Math.sin(rad) * inner,
      x2: cx + Math.cos(rad) * outer,
      y2: cy + Math.sin(rad) * outer,
      lit: i / 21 <= arcLen / 100,
    };
  });

  // Sparkline path
  const sparkW = 80;
  const sparkH = 14;
  const sparkPath = metric.spark
    .map((v, i) => {
      const x = (i / (metric.spark.length - 1)) * sparkW;
      const y = sparkH - v * sparkH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(' ');

  return (
    <div
      ref={ref}
      className={`dial-card ${active ? 'is-active' : ''} ${visible ? 'is-visible' : ''}`}
      style={{
        ['--accent' as string]: metric.color,
        ['--glow' as string]: metric.glow,
        transitionDelay: `${index * 90}ms`,
      } as React.CSSProperties}
    >
      {/* Bracket corners */}
      <span className="hud-corner tl" />
      <span className="hud-corner tr" />
      <span className="hud-corner bl" />
      <span className="hud-corner br" />

      {/* Scanlines */}
      <div className="dial-scanlines" />

      {/* Top row: ID + status (icon moved out of layout to keep row compact) */}
      <div className="dial-head">
        <span className="dial-id">[T-{String(index + 1).padStart(2, '0')}]</span>
        <span className="dial-status">
          <span className="dial-status-dot" /> ACTIVE
        </span>
      </div>

      {/* Body: dial on left, text on right */}
      <div className="dial-body">

      {/* Radial dial */}
      <div className="dial-svg-wrap">
        <svg width={size} height={size} className="dial-svg" viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id={`grad-${metric.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={metric.color} stopOpacity="1" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <filter id={`glow-${metric.id}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Tick marks */}
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
              stroke={t.lit ? metric.color : 'rgba(255,255,255,0.18)'}
              strokeWidth={t.lit ? 1.5 : 1}
              opacity={t.lit ? 1 : 0.6}
              style={{ transition: 'stroke 0.15s ease' }}
            />
          ))}

          {/* Background track */}
          <path
            d={fullArcPath}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />

          {/* Active sweep */}
          <path
            d={arcPath}
            fill="none"
            stroke={`url(#grad-${metric.id})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            filter={`url(#glow-${metric.id})`}
          />

          {/* Center pulsing core */}
          <circle cx={cx} cy={cy} r="14" fill={`${metric.color}10`} className="dial-center-glow" />
        </svg>

        {/* Number readout overlaid on dial */}
        <div className="dial-value-wrap">
          <div className="dial-value" style={{ color: '#fff' }}>
            {metric.suffix === '%' ? Math.round(count) : Math.floor(count)}
            <span className="dial-suffix" style={{ color: metric.color }}>{metric.suffix}</span>
          </div>
        </div>
      </div>

      {/* Right column: label + sparkline + delta */}
      <div className="dial-text">
        <div className="dial-label">{metric.label}</div>
        <div className="dial-spark-row">
          <svg width={sparkW} height={sparkH} className="dial-spark">
            <path
              d={sparkPath}
              fill="none"
              stroke={metric.color}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={visible ? 0.9 : 0}
              style={{ transition: 'opacity 1s ease 0.8s' }}
            />
            {(() => {
              const last = metric.spark[metric.spark.length - 1];
              const x = sparkW;
              const y = sparkH - last * sparkH;
              return (
                <circle cx={x} cy={y} r="2" fill={metric.color}>
                  <animate attributeName="r" values="2;3.5;2" dur="1.6s" repeatCount="indefinite" />
                </circle>
              );
            })()}
          </svg>
        </div>
        <div className="dial-delta">{metric.delta}</div>
      </div>
      </div>
    </div>
  );
}

// Polar -> Cartesian helper for the SVG arc
function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const a = (angleDeg - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}
function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default function MetricsDashboard() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

  return (
    <div className="metrics-dashboard">
      {/* === Heading bar === */}
      <div className="md-heading">
        <div className="md-eyebrow-row">
          <span className="md-eyebrow-pill">
            <span className="md-eyebrow-dot" /> PERFORMANCE TELEMETRY
          </span>
          <span className="md-eyebrow-time">UTC {timeStr}</span>
        </div>

        <h2 className="md-title">
          <span className="heading-3d">Architecting</span>{' '}
          <span className="heading-3d teal text-gradient">Performance</span>
        </h2>

        <div className="md-desc">
          <span className="md-desc-prompt">▌</span>
          <p>
            Crafting <span className="md-emph">scalable cloud architectures</span> and high-performance digital experiences. Specializes in architecting <span className="md-emph">high-performance backends</span> and scalable cloud solutions that drive measurable business value.
          </p>
        </div>
      </div>

      {/* === Unified telemetry panel === */}
      <div className="md-panel">
        {/* Bracket corners on the outer panel */}
        <span className="panel-corner tl" />
        <span className="panel-corner tr" />
        <span className="panel-corner bl" />
        <span className="panel-corner br" />

        {/* Top status strip */}
        <div className="md-panel-strip">
          <span className="strip-rec"><span className="strip-rec-dot" /> TELEMETRY FEED</span>
          <span className="strip-meta">3 CHANNELS · LIVE</span>
          <span className="strip-flex" />
          <span className="strip-meta">SAMPLE_RATE 1.0 Hz</span>
        </div>

        <div className="md-grid">
          {METRICS.map((m, i) => (
            <Dial key={m.id} metric={m} index={i} active={false} />
          ))}
        </div>
      </div>

      <style>{`
        .metrics-dashboard { font-family: 'Inter', sans-serif; color: #fff; }

        /* === Heading === */
        .md-heading { text-align: center; max-width: 880px; margin: 0 auto 2.5rem; }
        .md-eyebrow-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
        }
        .md-eyebrow-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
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
        .md-eyebrow-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #2dd4bf;
          box-shadow: 0 0 8px #2dd4bf;
          animation: dotPulse 1.4s ease-in-out infinite;
        }
        @keyframes dotPulse { 0%,100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.4); } }
        .md-eyebrow-time {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(255,255,255,0.4);
        }
        .md-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; line-height: 1.05; margin-bottom: 1.5rem; }
        .md-desc {
          display: inline-flex;
          align-items: flex-start;
          gap: 0.6rem;
          padding: 0.85rem 1.1rem;
          background: rgba(15,20,38,0.45);
          border-left: 2px solid #2dd4bf;
          border-radius: 0 8px 8px 0;
          backdrop-filter: blur(6px);
          text-align: left;
          max-width: 720px;
        }
        .md-desc-prompt { color: #2dd4bf; font-weight: 800; font-family: 'JetBrains Mono', monospace; line-height: 1.5; flex-shrink: 0; }
        .md-desc p { font-size: 0.95rem; color: rgba(255,255,255,0.65); line-height: 1.6; margin: 0; }
        .md-emph { color: #fff; font-weight: 600; background: linear-gradient(transparent 60%, rgba(45,212,191,0.15) 60%); padding: 0 2px; }

        /* === Unified panel === */
        .md-panel {
          position: relative;
          max-width: 980px;
          margin: 0 auto;
          background: linear-gradient(180deg, rgba(15,20,38,0.7), rgba(8,12,25,0.9));
          border: 1px solid rgba(45,212,191,0.35);
          border-radius: 14px;
          backdrop-filter: blur(10px);
          overflow: hidden;
          box-shadow: 0 0 0 1px rgba(255,255,255,0.02), 0 14px 50px rgba(0,0,0,0.45), 0 0 50px rgba(45,212,191,0.12);
        }
        .panel-corner {
          position: absolute;
          width: 14px; height: 14px;
          border: 1.5px solid #2dd4bf;
          opacity: 0.85; pointer-events: none;
          z-index: 2;
        }
        .panel-corner.tl { top: -1px; left: -1px;  border-right: 0; border-bottom: 0; border-top-left-radius: 6px; }
        .panel-corner.tr { top: -1px; right: -1px; border-left: 0;  border-bottom: 0; border-top-right-radius: 6px; }
        .panel-corner.bl { bottom: -1px; left: -1px;  border-right: 0; border-top: 0; border-bottom-left-radius: 6px; }
        .panel-corner.br { bottom: -1px; right: -1px; border-left: 0;  border-top: 0; border-bottom-right-radius: 6px; }

        /* Top strip */
        .md-panel-strip {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.5rem 1rem;
          background: rgba(0,0,0,0.4);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          color: rgba(255,255,255,0.45);
          flex-wrap: wrap;
        }
        .strip-rec {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          color: #ef4444;
        }
        .strip-rec-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 8px #ef4444;
          animation: dotPulse 1s ease-in-out infinite;
        }
        .strip-meta { color: rgba(255,255,255,0.45); }
        .strip-flex { flex: 1; }

        /* === Grid (now divided columns inside the single panel) === */
        .md-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
        }
        @media (max-width: 520px) { .md-grid { grid-template-columns: 1fr; } }

        /* === Dial cell (no longer a separate card — column inside the panel) === */
        .dial-card {
          position: relative;
          padding: 0.7rem 0.85rem 0.8rem;
          min-width: 0;
          background: transparent;
          border: 0;
          border-radius: 0;
          overflow: hidden;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22,1,0.36,1), background 0.35s ease;
        }
        .dial-card.is-visible { opacity: 1; transform: translateY(0); }
        /* Vertical separators between columns */
        .dial-card + .dial-card {
          border-left: 1px dashed rgba(255,255,255,0.08);
        }
        @media (max-width: 520px) {
          .dial-card + .dial-card { border-left: 0; border-top: 1px dashed rgba(255,255,255,0.08); }
        }
        .dial-card:hover {
          background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 6%, transparent), transparent);
        }

        /* Per-column accent bar at the top */
        .dial-card::before {
          content: '';
          position: absolute;
          top: 0; left: 10%; right: 10%;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
          box-shadow: 0 0 8px var(--glow);
        }
        .dial-card.is-visible::before { opacity: 0.85; }

        /* Hide the per-cell bracket corners since the panel owns the frame */
        .hud-corner { display: none; }

        .dial-scanlines {
          position: absolute; inset: 0; pointer-events: none;
          background: repeating-linear-gradient(to bottom, transparent 0, transparent 3px, rgba(255,255,255,0.025) 3px, rgba(255,255,255,0.025) 4px);
          opacity: 0.55;
        }

        /* Head row */
        .dial-head {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.4rem;
          position: relative;
          z-index: 1;
        }
        .dial-body {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          position: relative;
          z-index: 1;
        }
        .dial-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .dial-id {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.68rem;
          font-weight: 800;
          color: var(--accent);
          letter-spacing: 0.05em;
        }
        .dial-status {
          margin-left: auto;
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.55rem;
          font-weight: 800;
          color: rgba(255,255,255,0.5);
          letter-spacing: 0.18em;
        }
        .dial-status-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 6px var(--accent);
          animation: dotPulse 1.6s ease-in-out infinite;
        }

        /* Dial */
        .dial-svg-wrap {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          margin: 0;
          flex-shrink: 0;
          width: 78px; height: 78px;
        }
        .dial-svg { display: block; }
        .dial-center-glow {
          animation: centerGlow 2.2s ease-in-out infinite;
          transform-origin: center;
          transform-box: fill-box;
        }
        @keyframes centerGlow { 0%,100% { opacity: 0.4; } 50% { opacity: 0.9; } }
        .dial-value-wrap {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .dial-value {
          font-size: 1.15rem;
          font-weight: 900;
          line-height: 1;
          letter-spacing: -0.04em;
          font-variant-numeric: tabular-nums;
          text-shadow: 0 0 14px var(--glow);
          display: flex;
          align-items: baseline;
        }
        .dial-suffix { font-size: 0.7rem; font-weight: 800; margin-left: 1px; }

        /* Label */
        .dial-label {
          text-align: left;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          color: rgba(255,255,255,0.78);
          text-transform: uppercase;
          margin: 0;
          line-height: 1.15;
          position: relative;
          z-index: 1;
        }

        /* Sparkline row */
        .dial-spark-row {
          display: flex;
          align-items: center;
          margin: 0;
          position: relative;
          z-index: 1;
        }
        .dial-spark { flex-shrink: 0; }
        .dial-delta {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.55rem;
          line-height: 1.2;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          font-weight: 700;
          color: var(--accent);
          letter-spacing: 0.06em;
          text-shadow: 0 0 6px var(--glow);
        }
      `}</style>
    </div>
  );
}
