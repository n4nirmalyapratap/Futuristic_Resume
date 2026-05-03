import { useEffect, useRef, useState, useCallback } from 'react';
import mascotImg from '@/assets/mascot.png';

type SectionKey = 'hero' | 'about' | 'skills' | 'experience' | 'projects' | 'contact';

interface Tip {
  text: string;
  cta?: { label: string; selector: string };
  emoji?: string;
}

const tipsBySection: Record<SectionKey, Tip[]> = {
  hero: [
    { text: "Hi! I'm Niko ✨ I'll show you around Nirmalya's universe!", emoji: '👋' },
    { text: "Try clicking 'Get in touch' — Nirmalya replies fast!", cta: { label: 'Show me', selector: 'a[href="#contact"]' } },
  ],
  about: [
    { text: "6+ years shipping production systems — that's a lot of code! 🚀", emoji: '⚡' },
    { text: "Watch the numbers count up as you scroll. Pretty neat, right?", emoji: '✨' },
  ],
  skills: [
    { text: "Hover any glowing node — they react! Backend is his core mastery.", emoji: '🎯', cta: { label: 'Try it', selector: '#skills canvas' } },
    { text: "Each color = a category. Purple is his backend powerhouse stack!", emoji: '💜' },
  ],
  experience: [
    { text: "Move your mouse over the cards — they tilt in real 3D space!", emoji: '🪄', cta: { label: 'Cool!', selector: '#experience' } },
    { text: "From B.Tech to Senior at Altium — quite the journey!", emoji: '📈' },
  ],
  projects: [
    { text: "Real production projects! Click any card to see the live demo.", emoji: '🔥', cta: { label: 'Explore', selector: '#projects' } },
    { text: "Altium Cluster Manager handles enterprise-scale workloads ⚙️" },
  ],
  contact: [
    { text: "You made it! Pick your favorite way to reach Nirmalya 💌", emoji: '🎉' },
    { text: "Don't be shy — he loves a good chat about backends!", emoji: '☕' },
  ],
};

export default function AnimeGuide() {
  const [enabled, setEnabled] = useState(true);
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [bubble, setBubble] = useState<Tip | null>(null);
  const [typedText, setTypedText] = useState('');
  const [visited, setVisited] = useState<Set<SectionKey>>(new Set());
  const [currentSection, setCurrentSection] = useState<SectionKey>('hero');
  const [hasMoved, setHasMoved] = useState(false);

  const targetPos = useRef({ x: 100, y: 100 });
  const lastMouse = useRef({ x: 100, y: 100 });
  const tipIndexRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Mouse tracking with lerped follow
  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      const offsetX = lastMouse.current.x < e.clientX ? -90 : 90;
      const offsetY = -40;
      targetPos.current = { x: e.clientX + offsetX, y: e.clientY + offsetY };
      if (Math.abs(e.clientX - lastMouse.current.x) > 5) {
        setFacing(e.clientX < lastMouse.current.x ? 'left' : 'right');
      }
      lastMouse.current = { x: e.clientX, y: e.clientY };
      if (!hasMoved) setHasMoved(true);
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [enabled, hasMoved]);

  // Smooth follow loop
  useEffect(() => {
    if (!enabled) return;
    const animate = () => {
      setPos(prev => ({
        x: prev.x + (targetPos.current.x - prev.x) * 0.08,
        y: prev.y + (targetPos.current.y - prev.y) * 0.08,
      }));
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [enabled]);

  // Section observer
  useEffect(() => {
    if (!enabled) return;
    const sections: SectionKey[] = ['hero', 'about', 'skills', 'experience', 'projects', 'contact'];
    const observers: IntersectionObserver[] = [];

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        entries => {
          if (entries[0].isIntersecting && entries[0].intersectionRatio > 0.4) {
            setCurrentSection(id);
          }
        },
        { threshold: [0.4] }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach(o => o.disconnect());
  }, [enabled]);

  // Show tip when section changes (or first visit)
  useEffect(() => {
    if (!enabled) return;
    if (visited.has(currentSection)) {
      // Already visited — show secondary tip occasionally
      const t = setTimeout(() => {
        const tips = tipsBySection[currentSection];
        const tip = tips[Math.floor(Math.random() * tips.length)];
        showTip(tip);
      }, 8000);
      return () => clearTimeout(t);
    } else {
      tipIndexRef.current = 0;
      const t = setTimeout(() => {
        showTip(tipsBySection[currentSection][0]);
        setVisited(prev => new Set(prev).add(currentSection));
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [currentSection, enabled]);

  // Typewriter effect
  const showTip = useCallback((tip: Tip) => {
    setBubble(tip);
    setTypedText('');
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTypedText(tip.text.slice(0, i));
      if (i >= tip.text.length) {
        clearInterval(interval);
        // Auto-hide after a while
        setTimeout(() => setBubble(b => (b === tip ? null : b)), 6500);
      }
    }, 28);
  }, []);

  const handleCTA = useCallback((selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Pulse the target briefly
      const original = (el as HTMLElement).style.transition;
      (el as HTMLElement).style.transition = 'box-shadow 0.4s ease';
      (el as HTMLElement).style.boxShadow = '0 0 0 4px rgba(99,102,241,0.5)';
      setTimeout(() => {
        (el as HTMLElement).style.boxShadow = '';
        setTimeout(() => { (el as HTMLElement).style.transition = original; }, 400);
      }, 1500);
    }
    setBubble(null);
  }, []);

  if (!enabled) {
    return (
      <button
        onClick={() => setEnabled(true)}
        className="fixed bottom-4 right-4 z-[1000] w-12 h-12 rounded-full bg-primary/20 border border-primary/40 backdrop-blur hover:scale-110 transition-transform flex items-center justify-center text-xl"
        title="Bring Niko back"
      >
        ✨
      </button>
    );
  }

  const bubbleOnLeft = pos.x > window.innerWidth - 280;

  return (
    <>
      {/* Mascot — fixed position, follows cursor with lerp */}
      <div
        className="anime-guide-root"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
        }}
      >
        {/* Soft glow halo */}
        <div className="anime-guide-halo" />

        {/* Character */}
        <div
          className="anime-guide-char"
          style={{
            transform: `scaleX(${facing === 'left' ? -1 : 1})`,
          }}
        >
          <img
            src={mascotImg}
            alt="Niko the guide"
            draggable={false}
            className="anime-guide-img"
          />
        </div>

        {/* Speech bubble */}
        {bubble && typedText && (
          <div
            className={`anime-guide-bubble ${bubbleOnLeft ? 'left' : 'right'}`}
          >
            <button
              className="anime-guide-close"
              onClick={(e) => { e.stopPropagation(); setBubble(null); }}
              aria-label="Close tip"
            >
              ×
            </button>
            <div className="anime-guide-text">
              {bubble.emoji && <span className="anime-guide-emoji">{bubble.emoji}</span>}
              {typedText}
              {typedText.length < bubble.text.length && <span className="anime-guide-caret">▎</span>}
            </div>
            {bubble.cta && typedText.length >= bubble.text.length && (
              <button
                className="anime-guide-cta"
                onClick={() => handleCTA(bubble.cta!.selector)}
              >
                {bubble.cta.label} →
              </button>
            )}
          </div>
        )}

        {/* Hide button */}
        <button
          className="anime-guide-hide"
          onClick={() => setEnabled(false)}
          title="Hide Niko"
          aria-label="Hide guide"
        >
          ×
        </button>
      </div>

      <style>{`
        .anime-guide-root {
          position: fixed;
          width: 0;
          height: 0;
          z-index: 9999;
          pointer-events: none;
          transition: none;
        }

        .anime-guide-halo {
          position: absolute;
          left: -45px;
          top: -45px;
          width: 90px;
          height: 90px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(167,139,250,0.35) 0%, rgba(99,102,241,0.1) 50%, transparent 70%);
          animation: nikoHalo 3s ease-in-out infinite;
          pointer-events: none;
        }

        @keyframes nikoHalo {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50%      { transform: scale(1.15); opacity: 0.9; }
        }

        .anime-guide-char {
          position: absolute;
          left: -40px;
          top: -40px;
          width: 80px;
          height: 80px;
          animation: nikoFloat 2.4s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes nikoFloat {
          0%, 100% { translate: 0 0; }
          50%      { translate: 0 -6px; }
        }

        .anime-guide-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 4px 12px rgba(99,102,241,0.4));
          user-select: none;
        }

        .anime-guide-bubble {
          position: absolute;
          top: -30px;
          width: 240px;
          background: linear-gradient(135deg, rgba(20,25,45,0.97), rgba(15,20,40,0.97));
          border: 1.5px solid rgba(167,139,250,0.45);
          border-radius: 16px;
          padding: 12px 14px 12px 14px;
          box-shadow: 0 8px 32px rgba(99,102,241,0.25), 0 0 0 1px rgba(255,255,255,0.04) inset;
          backdrop-filter: blur(16px);
          pointer-events: auto;
          font-family: 'Inter', sans-serif;
          animation: nikoBubbleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .anime-guide-bubble.right { left: 50px; }
        .anime-guide-bubble.left  { right: 50px; }

        .anime-guide-bubble.right::before {
          content: '';
          position: absolute;
          left: -10px;
          top: 38px;
          width: 0;
          height: 0;
          border-top: 8px solid transparent;
          border-bottom: 8px solid transparent;
          border-right: 10px solid rgba(167,139,250,0.45);
        }
        .anime-guide-bubble.left::before {
          content: '';
          position: absolute;
          right: -10px;
          top: 38px;
          width: 0;
          height: 0;
          border-top: 8px solid transparent;
          border-bottom: 8px solid transparent;
          border-left: 10px solid rgba(167,139,250,0.45);
        }

        @keyframes nikoBubbleIn {
          from { opacity: 0; transform: translateY(8px) scale(0.85); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .anime-guide-text {
          color: #f5f5ff;
          font-size: 13px;
          line-height: 1.5;
          font-weight: 500;
          padding-right: 14px;
        }

        .anime-guide-emoji {
          margin-right: 6px;
          font-size: 14px;
        }

        .anime-guide-caret {
          color: #a78bfa;
          margin-left: 1px;
          animation: nikoBlink 0.8s steps(2) infinite;
        }

        @keyframes nikoBlink {
          0%, 50% { opacity: 1; }
          51%,100%{ opacity: 0; }
        }

        .anime-guide-cta {
          margin-top: 10px;
          width: 100%;
          background: linear-gradient(135deg, #6366f1, #a78bfa);
          color: #fff;
          border: none;
          border-radius: 10px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          box-shadow: 0 4px 12px rgba(99,102,241,0.4);
          font-family: inherit;
        }
        .anime-guide-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(99,102,241,0.6);
        }

        .anime-guide-close {
          position: absolute;
          top: 4px;
          right: 6px;
          width: 18px;
          height: 18px;
          background: transparent;
          border: none;
          color: rgba(255,255,255,0.4);
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
          padding: 0;
          font-family: inherit;
        }
        .anime-guide-close:hover { color: #fff; }

        .anime-guide-hide {
          position: absolute;
          left: 18px;
          top: -42px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(0,0,0,0.6);
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.7);
          font-size: 12px;
          line-height: 1;
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.2s ease;
          pointer-events: auto;
          font-family: inherit;
        }
        .anime-guide-root:hover .anime-guide-hide { opacity: 1; }
        .anime-guide-hide:hover { color: #fff; background: rgba(239,68,68,0.6); }

        @media (max-width: 640px) {
          .anime-guide-root { display: none; }
        }
      `}</style>
    </>
  );
}
