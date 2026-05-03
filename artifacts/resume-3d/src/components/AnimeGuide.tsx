import { useEffect, useRef, useState, useCallback } from 'react';
import luffyImg from '@/assets/luffy.png';

interface Perch {
  id: string;
  perchSelector: string;   // where Luffy sits
  scrollSelector: string;  // what to scroll into view
  text: string;
  emoji?: string;
  highlightSelector?: string;
  gesture?: 'wave' | 'point' | 'jump' | 'cheer';
}

const perches: Perch[] = [
  {
    id: 'hero',
    perchSelector: '#hero a[href="#contact"]',
    scrollSelector: '#hero',
    text: "Yosh! I'm Luffy! Welcome to Nirmalya's universe! Click me to keep exploring! Shishishi!",
    emoji: '🏴‍☠️',
    gesture: 'wave',
    highlightSelector: '#hero a[href="#contact"]',
  },
  {
    id: 'about',
    perchSelector: '#about h3',
    scrollSelector: '#about',
    text: '6+ years of code! Even longer than my Grand Line journey! Watch the numbers count up!',
    emoji: '⚡',
    gesture: 'cheer',
    highlightSelector: '#about',
  },
  {
    id: 'skills',
    perchSelector: '#skills h3',
    scrollSelector: '#skills',
    text: 'Backend is his Devil Fruit power! Hover the glowing nodes — they react! Try it!',
    emoji: '🍖',
    gesture: 'point',
    highlightSelector: '#skills .glass-card',
  },
  {
    id: 'experience',
    perchSelector: '#experience h3',
    scrollSelector: '#experience',
    text: 'Move your mouse over the cards — they tilt in 3D space! So cool!',
    emoji: '✨',
    gesture: 'point',
    highlightSelector: '#experience',
  },
  {
    id: 'projects',
    perchSelector: '#projects h3',
    scrollSelector: '#projects',
    text: "Real production ships! Click any card to set sail to the live demo!",
    emoji: '⚓',
    gesture: 'point',
    highlightSelector: '#projects',
  },
  {
    id: 'contact',
    perchSelector: '#contact h3',
    scrollSelector: '#contact',
    text: "You made it! Pick any link to join the crew! Shishishi!",
    emoji: '🤝',
    gesture: 'wave',
    highlightSelector: '#contact',
  },
];

interface Position { x: number; y: number; }

export default function AnimeGuide() {
  const [enabled, setEnabled] = useState(true);
  const [pos, setPos] = useState<Position>({ x: -200, y: -200 });
  const [target, setTarget] = useState<Position>({ x: 200, y: 200 });
  const [moving, setMoving] = useState(false);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [perchIdx, setPerchIdx] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [emoji, setEmoji] = useState<string | null>(null);
  const [gesture, setGesture] = useState<Perch['gesture']>(undefined);
  const [typed, setTyped] = useState('');
  const [arrivedJump, setArrivedJump] = useState(false);

  const rafRef = useRef<number | null>(null);
  const arrivedRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const typeIntervalRef = useRef<number | null>(null);
  const scrollDebounceRef = useRef<number | null>(null);

  const computePerchPos = useCallback((selector: string): Position | null => {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return null;
    return {
      x: Math.min(window.innerWidth - 80, r.left + r.width * 0.7),
      y: Math.max(80, r.top - 70),
    };
  }, []);

  const highlightElement = useCallback((selector: string) => {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return;
    el.classList.add('luffy-highlight');
    setTimeout(() => el.classList.remove('luffy-highlight'), 2200);
  }, []);

  const typeText = useCallback((text: string) => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    setTyped('');
    let i = 0;
    typeIntervalRef.current = window.setInterval(() => {
      i++;
      setTyped(text.slice(0, i));
      if (i >= text.length && typeIntervalRef.current) {
        clearInterval(typeIntervalRef.current);
        typeIntervalRef.current = null;
      }
    }, 28);
  }, []);

  // Advance to a specific perch index (with scroll)
  const goToPerch = useCallback((idx: number) => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    setBubble(null);
    setTyped('');
    setArrivedJump(false);
    arrivedRef.current = false;

    const wrappedIdx = ((idx % perches.length) + perches.length) % perches.length;
    const p = perches[wrappedIdx];

    // Scroll the target section into view first
    const scrollEl = document.querySelector(p.scrollSelector) as HTMLElement | null;
    if (scrollEl) {
      scrollEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setPerchIdx(wrappedIdx);

    // Wait for scroll to settle, then compute target pos
    setTimeout(() => {
      const newPos = computePerchPos(p.perchSelector);
      if (newPos) {
        setTarget(newPos);
        setMoving(true);
      }
    }, 700);
  }, [computePerchPos]);

  const goToNextPerch = useCallback(() => {
    goToPerch(perchIdx + 1);
  }, [perchIdx, goToPerch]);

  // Initial mount: go to first perch
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => {
      const p = perches[0];
      const newPos = computePerchPos(p.perchSelector);
      if (newPos) {
        setPos({ x: -100, y: newPos.y });
        setTarget(newPos);
        setMoving(true);
      }
    }, 800);
    return () => clearTimeout(t);
  }, [enabled, computePerchPos]);

  // On scroll/resize, re-anchor to current perch
  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
      scrollDebounceRef.current = window.setTimeout(() => {
        const p = perches[perchIdx];
        const newPos = computePerchPos(p.perchSelector);
        if (newPos) setTarget(newPos);
      }, 80);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [enabled, perchIdx, computePerchPos]);

  // Animation loop
  useEffect(() => {
    if (!enabled) return;
    const animate = () => {
      setPos(prev => {
        const dx = target.x - prev.x;
        const dy = target.y - prev.y;
        const dist = Math.hypot(dx, dy);

        if (Math.abs(dx) > 2) {
          setFacing(dx > 0 ? 'right' : 'left');
        }

        if (dist < 3) {
          if (!arrivedRef.current) {
            arrivedRef.current = true;
            setMoving(false);
            setArrivedJump(true);
            setTimeout(() => setArrivedJump(false), 600);

            const p = perches[perchIdx];
            setTimeout(() => {
              setBubble(p.text);
              setEmoji(p.emoji ?? null);
              setGesture(p.gesture);
              typeText(p.text);
              if (p.highlightSelector) {
                setTimeout(() => highlightElement(p.highlightSelector!), 300);
              }
            }, 500);

            advanceTimerRef.current = window.setTimeout(() => {
              goToNextPerch();
            }, Math.max(8000, p.text.length * 60 + 5000));
          }
          return prev;
        }

        const speed = Math.min(0.09, 10 / dist);
        return {
          x: prev.x + dx * speed,
          y: prev.y + dy * speed,
        };
      });
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [enabled, target, perchIdx, typeText, highlightElement, goToNextPerch]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
      if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
    };
  }, []);

  if (!enabled) {
    return (
      <button
        onClick={() => setEnabled(true)}
        className="fixed bottom-6 right-6 z-[1000] px-4 py-2.5 rounded-full bg-gradient-to-br from-red-500 to-amber-500 border-2 border-black text-white text-sm font-extrabold hover:scale-110 transition-transform shadow-[3px_3px_0_#000] flex items-center gap-2"
        title="Bring Luffy back"
      >
        <span style={{ fontSize: '18px' }}>🏴‍☠️</span> Bring Luffy back
      </button>
    );
  }

  const bubbleOnLeft = pos.x > window.innerWidth - 280;

  // Animation class composition
  const charClasses = [
    'luffy-char',
    moving ? 'running' : 'idle',
    arrivedJump ? 'arrived' : '',
    bubble && typed ? 'talking' : '',
    gesture === 'wave' && bubble ? 'wave' : '',
    gesture === 'cheer' && bubble ? 'cheer' : '',
    gesture === 'point' && bubble ? 'point' : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      <div
        className="luffy-root"
        style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      >
        {/* Dust puff when running */}
        {moving && <div className={`luffy-dust ${facing}`} />}

        {/* Click hint ring (idle, when bubble is up) */}
        {!moving && bubble && (
          <div className="luffy-click-ring" />
        )}

        {/* Gesture overlay (waving hand, pointing, cheering) */}
        {!moving && bubble && gesture === 'wave' && (
          <div className={`luffy-gesture wave ${facing}`}>✋</div>
        )}
        {!moving && bubble && gesture === 'point' && (
          <div className={`luffy-gesture point ${facing}`}>👉</div>
        )}
        {!moving && bubble && gesture === 'cheer' && (
          <>
            <div className="luffy-gesture cheer-l">⭐</div>
            <div className="luffy-gesture cheer-r">✨</div>
          </>
        )}

        {/* The character himself - clickable */}
        <button
          className="luffy-char-wrap"
          onClick={goToNextPerch}
          title="Click for next stop!"
          aria-label="Next section"
          style={{ transform: `scaleX(${facing === 'left' ? -1 : 1})` }}
        >
          <div className={charClasses}>
            <img src={luffyImg} alt="Luffy" draggable={false} className="luffy-img" />
          </div>
        </button>

        {/* Speech bubble */}
        {bubble && typed && !moving && (
          <div className={`luffy-bubble ${bubbleOnLeft ? 'left' : 'right'}`}>
            <div className="luffy-text">
              {emoji && <span className="luffy-emoji">{emoji}</span>}
              {typed}
              {typed.length < bubble.length && <span className="luffy-caret">▎</span>}
            </div>
            {typed.length >= bubble.length && (
              <button className="luffy-next" onClick={goToNextPerch}>
                Next adventure →
              </button>
            )}
          </div>
        )}

        {/* Always-visible remove button */}
        <button
          className="luffy-remove"
          onClick={(e) => { e.stopPropagation(); setEnabled(false); }}
          title="Send Luffy off the ship"
          aria-label="Remove Luffy"
        >×</button>
      </div>

      <style>{`
        .luffy-root {
          position: fixed;
          width: 0;
          height: 0;
          z-index: 9999;
          pointer-events: none;
        }

        .luffy-char-wrap {
          position: absolute;
          left: -45px;
          top: -45px;
          width: 90px;
          height: 90px;
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
          pointer-events: auto;
          will-change: transform;
        }
        .luffy-char-wrap:hover .luffy-char {
          filter: brightness(1.1) drop-shadow(0 0 12px rgba(245,158,11,0.6));
        }
        .luffy-char-wrap:active .luffy-char {
          transform: scale(0.92);
        }

        .luffy-char {
          width: 100%;
          height: 100%;
          transition: filter 0.2s ease, transform 0.1s ease;
          will-change: transform;
        }

        /* === IDLE: gentle breathing + occasional head bob === */
        .luffy-char.idle {
          animation: luffyBreathe 2.5s ease-in-out infinite;
        }
        @keyframes luffyBreathe {
          0%, 100% { transform: translateY(0) scale(1, 1); }
          50%      { transform: translateY(-3px) scale(1.02, 0.98); }
        }

        /* === RUNNING: bouncy tilt with leg-swing fake === */
        .luffy-char.running {
          animation: luffyRunBounce 0.32s ease-in-out infinite, luffyRunTilt 0.32s ease-in-out infinite;
        }
        @keyframes luffyRunBounce {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-12px); }
        }
        @keyframes luffyRunTilt {
          0%   { rotate: -6deg; }
          50%  { rotate: 6deg; }
          100% { rotate: -6deg; }
        }

        /* === ARRIVED: dramatic jump squash-and-stretch === */
        .luffy-char.arrived {
          animation: luffyLand 0.6s cubic-bezier(0.22, 1.6, 0.36, 1);
        }
        @keyframes luffyLand {
          0%   { transform: translateY(-30px) scale(0.85, 1.2); }
          40%  { transform: translateY(0)    scale(1.2, 0.75); }
          70%  { transform: translateY(-6px) scale(0.95, 1.08); }
          100% { transform: translateY(0)    scale(1, 1); }
        }

        /* === TALKING: subtle bobbing / "saying things" energy === */
        .luffy-char.talking {
          animation: luffyTalk 0.55s ease-in-out infinite;
        }
        @keyframes luffyTalk {
          0%, 100% { transform: translateY(0)   rotate(-1.5deg); }
          50%      { transform: translateY(-4px) rotate(1.5deg); }
        }

        /* === WAVE: rocks side to side energetically === */
        .luffy-char.wave {
          animation: luffyWaveBody 0.5s ease-in-out infinite;
        }
        @keyframes luffyWaveBody {
          0%, 100% { transform: rotate(-4deg) translateX(-2px); }
          50%      { transform: rotate(4deg)  translateX(2px); }
        }

        /* === CHEER: jumps in place with excitement === */
        .luffy-char.cheer {
          animation: luffyCheer 0.55s cubic-bezier(0.5, 0, 0.5, 1.6) infinite;
        }
        @keyframes luffyCheer {
          0%, 100% { transform: translateY(0)    scale(1,    1);    }
          25%      { transform: translateY(-8px) scale(0.95, 1.06); }
          50%      { transform: translateY(0)    scale(1.06, 0.94); }
          75%      { transform: translateY(-4px) scale(0.98, 1.03); }
        }

        /* === POINT: leans forward to point at thing === */
        .luffy-char.point {
          animation: luffyPoint 1s ease-in-out infinite;
        }
        @keyframes luffyPoint {
          0%, 100% { transform: rotate(0deg)   translateX(0); }
          50%      { transform: rotate(-8deg)  translateX(4px); }
        }

        .luffy-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5));
          user-select: none;
          -webkit-user-drag: none;
          pointer-events: none;
        }

        /* === Click hint ring (pulses around Luffy when bubble is shown) === */
        .luffy-click-ring {
          position: absolute;
          left: -52px;
          top: -52px;
          width: 104px;
          height: 104px;
          border-radius: 50%;
          border: 2px dashed rgba(245,158,11,0.6);
          animation: luffyClickRing 2s ease-in-out infinite;
          pointer-events: none;
        }
        @keyframes luffyClickRing {
          0%, 100% { transform: rotate(0deg) scale(1);    opacity: 0.6; }
          50%      { transform: rotate(180deg) scale(1.08); opacity: 0.9; }
        }

        /* === Gesture emoji overlays === */
        .luffy-gesture {
          position: absolute;
          font-size: 26px;
          pointer-events: none;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        }
        .luffy-gesture.wave.right { left: 25px; top: -38px; animation: gestureWave 0.5s ease-in-out infinite; }
        .luffy-gesture.wave.left  { right: 25px; top: -38px; animation: gestureWave 0.5s ease-in-out infinite; transform: scaleX(-1); }
        @keyframes gestureWave {
          0%, 100% { transform: rotate(-20deg) translateY(0); }
          50%      { transform: rotate(20deg)  translateY(-3px); }
        }
        .luffy-gesture.wave.left {
          animation-name: gestureWaveFlip;
        }
        @keyframes gestureWaveFlip {
          0%, 100% { transform: scaleX(-1) rotate(-20deg) translateY(0); }
          50%      { transform: scaleX(-1) rotate(20deg)  translateY(-3px); }
        }

        .luffy-gesture.point.right { left: 30px; top: -10px; animation: gesturePoint 1s ease-in-out infinite; }
        .luffy-gesture.point.left  { right: 30px; top: -10px; transform: scaleX(-1); animation: gesturePointFlip 1s ease-in-out infinite; }
        @keyframes gesturePoint {
          0%, 100% { transform: translateX(0)  rotate(-5deg); }
          50%      { transform: translateX(8px) rotate(5deg); }
        }
        @keyframes gesturePointFlip {
          0%, 100% { transform: scaleX(-1) translateX(0)  rotate(-5deg); }
          50%      { transform: scaleX(-1) translateX(8px) rotate(5deg); }
        }

        .luffy-gesture.cheer-l { left: -50px;  top: -50px; font-size: 22px; animation: gestureSparkle 1.4s ease-in-out infinite; }
        .luffy-gesture.cheer-r { right: -50px; top: -45px; font-size: 22px; animation: gestureSparkle 1.4s ease-in-out infinite 0.4s; }
        @keyframes gestureSparkle {
          0%, 100% { transform: scale(0.7) rotate(0deg);    opacity: 0.5; }
          50%      { transform: scale(1.2) rotate(180deg);  opacity: 1;   }
        }

        /* === Dust puff === */
        .luffy-dust {
          position: absolute;
          bottom: -40px;
          width: 32px;
          height: 12px;
          background: radial-gradient(ellipse, rgba(255,255,255,0.3) 0%, transparent 70%);
          border-radius: 50%;
          animation: luffyDust 0.4s ease-out infinite;
          pointer-events: none;
        }
        .luffy-dust.right { left: -45px; }
        .luffy-dust.left  { right: -45px; }
        @keyframes luffyDust {
          0%   { opacity: 0.7; transform: scale(0.5); }
          100% { opacity: 0;   transform: scale(1.5) translateY(4px); }
        }

        /* === Speech bubble === */
        .luffy-bubble {
          position: absolute;
          top: -55px;
          width: 240px;
          background: linear-gradient(135deg, #fffef0, #fff8d6);
          border: 2.5px solid #1a1a1a;
          border-radius: 18px;
          padding: 12px 14px;
          box-shadow: 4px 5px 0 rgba(0,0,0,0.85);
          pointer-events: auto;
          font-family: 'Inter', sans-serif;
          animation: luffyBubbleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .luffy-bubble.right { left: 60px; }
        .luffy-bubble.left  { right: 60px; }

        .luffy-bubble.right::before, .luffy-bubble.left::before {
          content: '';
          position: absolute;
          top: 32px;
          width: 0;
          height: 0;
          border-top: 10px solid transparent;
          border-bottom: 10px solid transparent;
        }
        .luffy-bubble.right::before { left: -16px;  border-right: 16px solid #1a1a1a; }
        .luffy-bubble.left::before  { right: -16px; border-left:  16px solid #1a1a1a; }
        .luffy-bubble.right::after, .luffy-bubble.left::after {
          content: '';
          position: absolute;
          top: 33px;
          width: 0;
          height: 0;
          border-top: 9px solid transparent;
          border-bottom: 9px solid transparent;
        }
        .luffy-bubble.right::after { left: -12px;  border-right: 14px solid #fffef0; }
        .luffy-bubble.left::after  { right: -12px; border-left:  14px solid #fffef0; }

        @keyframes luffyBubbleIn {
          from { opacity: 0; transform: translateY(8px) scale(0.7); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .luffy-text {
          color: #1a1a1a;
          font-size: 13px;
          line-height: 1.45;
          font-weight: 600;
          font-family: 'Comic Sans MS', 'Inter', cursive, sans-serif;
        }
        .luffy-emoji { margin-right: 6px; font-size: 15px; }
        .luffy-caret { color: #dc2626; margin-left: 1px; animation: luffyBlink 0.7s steps(2) infinite; }
        @keyframes luffyBlink { 0%,50%{opacity:1;} 51%,100%{opacity:0;} }

        .luffy-next {
          margin-top: 10px;
          width: 100%;
          background: #dc2626;
          color: #fff;
          border: 2px solid #1a1a1a;
          border-radius: 12px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.04em;
          cursor: pointer;
          transition: transform 0.1s ease, box-shadow 0.1s ease;
          box-shadow: 2px 2px 0 #1a1a1a;
          font-family: 'Comic Sans MS', 'Inter', cursive, sans-serif;
        }
        .luffy-next:hover { transform: translate(-1px, -1px); box-shadow: 3px 3px 0 #1a1a1a; }
        .luffy-next:active { transform: translate(2px, 2px); box-shadow: 0 0 0 #1a1a1a; }

        /* === Always-visible remove button === */
        .luffy-remove {
          position: absolute;
          left: 25px;
          top: -55px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #dc2626;
          border: 2px solid #1a1a1a;
          color: #fff;
          font-size: 16px;
          font-weight: 900;
          line-height: 1;
          cursor: pointer;
          pointer-events: auto;
          font-family: inherit;
          box-shadow: 2px 2px 0 rgba(0,0,0,0.6);
          transition: transform 0.15s ease, background 0.15s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }
        .luffy-remove:hover {
          transform: scale(1.15) rotate(90deg);
          background: #b91c1c;
        }

        /* === Element highlight pulse === */
        .luffy-highlight {
          animation: luffyPulse 2s ease-out;
        }
        @keyframes luffyPulse {
          0%   { box-shadow: 0 0 0 0 rgba(220,38,38,0.7), 0 0 0 0 rgba(245,158,11,0.5); }
          50%  { box-shadow: 0 0 0 10px rgba(220,38,38,0.25), 0 0 0 20px rgba(245,158,11,0.12); }
          100% { box-shadow: 0 0 0 0 rgba(220,38,38,0), 0 0 0 0 rgba(245,158,11,0); }
        }

        @media (max-width: 640px) {
          .luffy-root { display: none; }
        }
      `}</style>
    </>
  );
}
