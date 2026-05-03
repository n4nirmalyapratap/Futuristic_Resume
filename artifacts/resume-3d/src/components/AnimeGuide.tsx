import { useEffect, useRef, useState, useCallback } from 'react';
import luffyImg from '@/assets/luffy.png';

interface Perch {
  id: string;
  selector: string;
  text: string;
  emoji?: string;
  highlightSelector?: string;
}

const perches: Perch[] = [
  {
    id: 'hero-cta',
    selector: '#hero a[href="#contact"]',
    text: "Yosh! I'm Luffy! Click 'Get in touch' to message Nirmalya! Shishishi!",
    emoji: '🏴‍☠️',
    highlightSelector: '#hero a[href="#contact"]',
  },
  {
    id: 'about-stats',
    selector: '#about h3',
    text: '6+ years of code! That\'s longer than my Grand Line adventures!',
    emoji: '⚡',
    highlightSelector: '#about',
  },
  {
    id: 'skills-card',
    selector: '#skills h3',
    text: 'Backend = his Devil Fruit power! Hover the glowing nodes to see all his stacks!',
    emoji: '🍖',
    highlightSelector: '#skills .glass-card',
  },
  {
    id: 'experience-cards',
    selector: '#experience h3',
    text: 'Move your mouse over the cards — they tilt in 3D! Try it!',
    emoji: '✨',
    highlightSelector: '#experience',
  },
  {
    id: 'projects-cards',
    selector: '#projects h3',
    text: 'Real production ships! Click any card to set sail to the live demo!',
    emoji: '⚓',
    highlightSelector: '#projects',
  },
  {
    id: 'contact',
    selector: '#contact h3',
    text: 'You made it! Pick any link to join the crew! Shishishi!',
    emoji: '🤝',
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
  const [typed, setTyped] = useState('');

  const rafRef = useRef<number | null>(null);
  const arrivedRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const typeIntervalRef = useRef<number | null>(null);

  // Compute perch position from a selector
  const computePerchPos = useCallback((selector: string): Position | null => {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return null;
    // Sit on top edge, slightly to the right
    return {
      x: r.left + r.width * 0.7,
      y: r.top - 70,
    };
  }, []);

  // Pick a visible perch (try current + next few)
  const findVisiblePerch = useCallback((startIdx: number): { idx: number; pos: Position } | null => {
    for (let i = 0; i < perches.length; i++) {
      const idx = (startIdx + i) % perches.length;
      const p = perches[idx];
      const el = document.querySelector(p.selector) as HTMLElement | null;
      if (!el) continue;
      const r = el.getBoundingClientRect();
      // Must be at least partially in viewport
      if (r.bottom > 80 && r.top < window.innerHeight - 80 && r.width > 0) {
        const computedPos = computePerchPos(p.selector);
        if (computedPos) return { idx, pos: computedPos };
      }
    }
    return null;
  }, [computePerchPos]);

  // Highlight element with a pulse
  const highlightElement = useCallback((selector: string) => {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return;
    el.classList.add('luffy-highlight');
    setTimeout(() => el.classList.remove('luffy-highlight'), 2000);
  }, []);

  // Type out text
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

  // Move to next perch
  const goToNextPerch = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setBubble(null);
    setTyped('');
    arrivedRef.current = false;

    const found = findVisiblePerch(perchIdx + 1);
    if (!found) {
      // No visible perches — go to a corner and wait
      setTarget({ x: window.innerWidth - 120, y: window.innerHeight - 140 });
      setMoving(true);
      return;
    }
    setPerchIdx(found.idx);
    setTarget(found.pos);
    setMoving(true);
  }, [findVisiblePerch, perchIdx]);

  // Initial mount: find a perch and go
  useEffect(() => {
    if (!enabled) return;
    const init = () => {
      const found = findVisiblePerch(0);
      if (found) {
        setPos({ x: -100, y: found.pos.y });
        setPerchIdx(found.idx);
        setTarget(found.pos);
        setMoving(true);
      }
    };
    const t = setTimeout(init, 800);
    return () => clearTimeout(t);
  }, [enabled, findVisiblePerch]);

  // Re-evaluate target perch on scroll/resize (Luffy follows the section he's perched on)
  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      // Update current perch's target position if it's still on screen
      const p = perches[perchIdx];
      const newPos = computePerchPos(p.selector);
      if (newPos) {
        setTarget(newPos);
      }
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

        // Face direction
        if (Math.abs(dx) > 2) {
          setFacing(dx > 0 ? 'right' : 'left');
        }

        if (dist < 3) {
          if (!arrivedRef.current) {
            arrivedRef.current = true;
            setMoving(false);
            // Arrived → show tip
            const p = perches[perchIdx];
            setBubble(p.text);
            setEmoji(p.emoji ?? null);
            typeText(p.text);
            if (p.highlightSelector) {
              setTimeout(() => highlightElement(p.highlightSelector!), 400);
            }
            // Auto-advance after bubble has time to read
            advanceTimerRef.current = window.setTimeout(() => {
              goToNextPerch();
            }, Math.max(7000, p.text.length * 60 + 4000));
          }
          return prev;
        }

        const speed = Math.min(0.08, 8 / dist); // smoothly slow as we arrive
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

  // Cleanup on disable
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    };
  }, []);

  const handleNext = () => goToNextPerch();

  if (!enabled) {
    return (
      <button
        onClick={() => setEnabled(true)}
        className="fixed bottom-4 right-4 z-[1000] px-3 py-2 rounded-full bg-red-500/20 border border-red-400/40 backdrop-blur text-white text-sm font-bold hover:scale-105 transition-transform shadow-lg"
        title="Bring Luffy back"
      >
        🏴‍☠️ Bring Luffy back
      </button>
    );
  }

  const bubbleOnLeft = pos.x > window.innerWidth - 280;

  return (
    <>
      <div
        className="luffy-root"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
        }}
      >
        {/* Dust puff when moving */}
        {moving && <div className={`luffy-dust ${facing}`} />}

        {/* Character */}
        <div
          className={`luffy-char ${moving ? 'running' : 'sitting'}`}
          style={{ transform: `scaleX(${facing === 'left' ? -1 : 1})` }}
        >
          <img src={luffyImg} alt="Luffy" draggable={false} className="luffy-img" />
        </div>

        {/* Speech bubble */}
        {bubble && typed && !moving && (
          <div className={`luffy-bubble ${bubbleOnLeft ? 'left' : 'right'}`}>
            <button
              className="luffy-close"
              onClick={(e) => { e.stopPropagation(); setBubble(null); setTyped(''); }}
              aria-label="Close"
            >×</button>
            <div className="luffy-text">
              {emoji && <span className="luffy-emoji">{emoji}</span>}
              {typed}
              {typed.length < bubble.length && <span className="luffy-caret">▎</span>}
            </div>
            {typed.length >= bubble.length && (
              <button className="luffy-next" onClick={handleNext}>
                Next adventure →
              </button>
            )}
          </div>
        )}

        {/* Hide button (appears on hover) */}
        <button
          className="luffy-hide"
          onClick={() => setEnabled(false)}
          title="Send Luffy off"
          aria-label="Hide"
        >×</button>
      </div>

      <style>{`
        .luffy-root {
          position: fixed;
          width: 0;
          height: 0;
          z-index: 9999;
          pointer-events: none;
          transition: none;
        }

        .luffy-char {
          position: absolute;
          left: -45px;
          top: -45px;
          width: 90px;
          height: 90px;
          will-change: transform;
        }

        .luffy-char.sitting {
          animation: luffySit 2.2s ease-in-out infinite;
        }
        .luffy-char.running {
          animation: luffyRun 0.28s ease-in-out infinite;
        }

        @keyframes luffySit {
          0%, 100% { translate: 0 0; }
          50%      { translate: 0 -4px; }
        }
        @keyframes luffyRun {
          0%   { translate: 0 0; rotate: -3deg; }
          50%  { translate: 0 -10px; rotate: 3deg; }
          100% { translate: 0 0; rotate: -3deg; }
        }

        .luffy-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5));
          user-select: none;
          -webkit-user-drag: none;
        }

        .luffy-dust {
          position: absolute;
          bottom: -38px;
          width: 30px;
          height: 12px;
          background: radial-gradient(ellipse, rgba(255,255,255,0.25) 0%, transparent 70%);
          border-radius: 50%;
          animation: luffyDust 0.4s ease-out infinite;
          pointer-events: none;
        }
        .luffy-dust.right { left: -45px; }
        .luffy-dust.left  { right: -45px; }

        @keyframes luffyDust {
          0%   { opacity: 0.7; transform: scale(0.6); }
          100% { opacity: 0;   transform: scale(1.4) translateY(4px); }
        }

        .luffy-bubble {
          position: absolute;
          top: -50px;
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
        .luffy-bubble.right { left: 55px; }
        .luffy-bubble.left  { right: 55px; }

        .luffy-bubble.right::before {
          content: '';
          position: absolute;
          left: -16px;
          top: 32px;
          width: 0;
          height: 0;
          border-top: 10px solid transparent;
          border-bottom: 10px solid transparent;
          border-right: 16px solid #1a1a1a;
        }
        .luffy-bubble.right::after {
          content: '';
          position: absolute;
          left: -12px;
          top: 33px;
          width: 0;
          height: 0;
          border-top: 9px solid transparent;
          border-bottom: 9px solid transparent;
          border-right: 14px solid #fffef0;
        }
        .luffy-bubble.left::before {
          content: '';
          position: absolute;
          right: -16px;
          top: 32px;
          width: 0;
          height: 0;
          border-top: 10px solid transparent;
          border-bottom: 10px solid transparent;
          border-left: 16px solid #1a1a1a;
        }
        .luffy-bubble.left::after {
          content: '';
          position: absolute;
          right: -12px;
          top: 33px;
          width: 0;
          height: 0;
          border-top: 9px solid transparent;
          border-bottom: 9px solid transparent;
          border-left: 14px solid #fffef0;
        }

        @keyframes luffyBubbleIn {
          from { opacity: 0; transform: translateY(8px) scale(0.7); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .luffy-text {
          color: #1a1a1a;
          font-size: 13px;
          line-height: 1.45;
          font-weight: 600;
          padding-right: 14px;
          font-family: 'Comic Sans MS', 'Inter', cursive, sans-serif;
        }

        .luffy-emoji {
          margin-right: 6px;
          font-size: 15px;
        }

        .luffy-caret {
          color: #dc2626;
          margin-left: 1px;
          animation: luffyBlink 0.7s steps(2) infinite;
        }

        @keyframes luffyBlink {
          0%, 50% { opacity: 1; }
          51%,100%{ opacity: 0; }
        }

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
          transition: transform 0.1s ease;
          box-shadow: 2px 2px 0 #1a1a1a;
          font-family: 'Comic Sans MS', 'Inter', cursive, sans-serif;
        }
        .luffy-next:hover {
          transform: translate(-1px, -1px);
          box-shadow: 3px 3px 0 #1a1a1a;
        }
        .luffy-next:active {
          transform: translate(2px, 2px);
          box-shadow: 0 0 0 #1a1a1a;
        }

        .luffy-close {
          position: absolute;
          top: 4px;
          right: 8px;
          width: 18px;
          height: 18px;
          background: transparent;
          border: none;
          color: #1a1a1a;
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
          padding: 0;
          font-weight: 900;
          font-family: inherit;
        }
        .luffy-close:hover { color: #dc2626; }

        .luffy-hide {
          position: absolute;
          left: 22px;
          top: -52px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(0,0,0,0.7);
          border: 1px solid rgba(255,255,255,0.2);
          color: rgba(255,255,255,0.85);
          font-size: 13px;
          line-height: 1;
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.2s ease;
          pointer-events: auto;
          font-family: inherit;
        }
        .luffy-root:hover .luffy-hide { opacity: 1; }
        .luffy-hide:hover { background: #dc2626; }

        /* Highlight pulse on perched element */
        .luffy-highlight {
          animation: luffyPulse 1.8s ease-out;
        }

        @keyframes luffyPulse {
          0%   { box-shadow: 0 0 0 0 rgba(220,38,38,0.6), 0 0 0 0 rgba(245,158,11,0.4); }
          50%  { box-shadow: 0 0 0 6px rgba(220,38,38,0.25), 0 0 0 12px rgba(245,158,11,0.15); }
          100% { box-shadow: 0 0 0 0 rgba(220,38,38,0), 0 0 0 0 rgba(245,158,11,0); }
        }

        @media (max-width: 640px) {
          .luffy-root { display: none; }
        }
      `}</style>
    </>
  );
}
