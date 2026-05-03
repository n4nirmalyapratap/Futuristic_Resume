import { useEffect, useRef, useState, useCallback } from 'react';
import luffyIdle from '@/assets/luffy.png';
import luffyPoint from '@/assets/luffy_point.png';
import luffyWave from '@/assets/luffy_wave.png';
import luffyCheer from '@/assets/luffy_cheer.png';

type Pose = 'idle' | 'point' | 'wave' | 'cheer';

interface Tip {
  id: string;
  scrollSelector: string;
  text: string;
  emoji?: string;
  pose: Pose;
  highlightSelector?: string;
  /** which side of viewport to anchor Luffy to (so he points "into" the page) */
  side: 'left' | 'right';
}

const tips: Tip[] = [
  {
    id: 'hero',
    scrollSelector: '#hero',
    text: "Yosh! I'm Luffy! Welcome to Nirmalya's universe! Click Next when you're ready to explore!",
    emoji: '🏴‍☠️',
    pose: 'wave',
    highlightSelector: '#hero a[href="#contact"]',
    side: 'right',
  },
  {
    id: 'about',
    scrollSelector: '#about',
    text: "6+ years of coding adventures! Watch the numbers count up — they're his treasure haul!",
    emoji: '⚡',
    pose: 'cheer',
    highlightSelector: '#about',
    side: 'right',
  },
  {
    id: 'skills',
    scrollSelector: '#skills',
    text: "Backend is his Devil Fruit power! See that golden 'Core Mastery' card? Hover the glowing nodes too!",
    emoji: '🍖',
    pose: 'point',
    highlightSelector: '#skills .glass-card',
    side: 'left',
  },
  {
    id: 'experience',
    scrollSelector: '#experience',
    text: "Move your mouse over each timeline card — they tilt in 3D! Try it!",
    emoji: '✨',
    pose: 'point',
    highlightSelector: '#experience',
    side: 'right',
  },
  {
    id: 'projects',
    scrollSelector: '#projects',
    text: "Real production ships he's launched! Click any card to set sail to the live demo!",
    emoji: '⚓',
    pose: 'point',
    highlightSelector: '#projects',
    side: 'left',
  },
  {
    id: 'contact',
    scrollSelector: '#contact',
    text: "You made it to the end, nakama! Pick any link below to join the crew!",
    emoji: '🤝',
    pose: 'wave',
    highlightSelector: '#contact',
    side: 'right',
  },
];

const POSE_IMAGES: Record<Pose, string> = {
  idle: luffyIdle,
  point: luffyPoint,
  wave: luffyWave,
  cheer: luffyCheer,
};

type GuideState = 'intro' | 'touring' | 'finished' | 'leaving' | 'gone';

export default function AnimeGuide() {
  const [state, setState] = useState<GuideState>('intro');
  const [tipIdx, setTipIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [arrived, setArrived] = useState(false);

  const typeIntervalRef = useRef<number | null>(null);

  const currentTip = tips[tipIdx];
  const side = currentTip?.side ?? 'right';

  const highlightElement = useCallback((selector: string) => {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return;
    el.classList.add('luffy-highlight');
    setTimeout(() => el.classList.remove('luffy-highlight'), 2400);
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

  const showTip = useCallback((idx: number) => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    setTipIdx(idx);
    setTyped('');
    setArrived(false);

    const tip = tips[idx];
    const scrollEl = document.querySelector(tip.scrollSelector) as HTMLElement | null;
    if (scrollEl) {
      scrollEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Wait for scroll, then "arrive" (animates slide-in on the side)
    setTimeout(() => {
      setArrived(true);
      typeText(tip.text);
      if (tip.highlightSelector) {
        setTimeout(() => highlightElement(tip.highlightSelector!), 400);
      }
    }, 650);
  }, [typeText, highlightElement]);

  // Initial intro after page load
  useEffect(() => {
    if (state !== 'intro') return;
    const t = setTimeout(() => {
      setState('touring');
      showTip(0);
    }, 1000);
    return () => clearTimeout(t);
  }, [state, showTip]);

  const next = useCallback(() => {
    if (tipIdx >= tips.length - 1) {
      // Tour complete!
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
      setState('finished');
    } else {
      showTip(tipIdx + 1);
    }
  }, [tipIdx, showTip]);

  const back = useCallback(() => {
    if (tipIdx > 0) showTip(tipIdx - 1);
  }, [tipIdx, showTip]);

  const skipTour = useCallback(() => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    setState('leaving');
    // Slide off screen, then hide
    setTimeout(() => setState('gone'), 1100);
  }, []);

  const restartTour = useCallback(() => {
    setState('touring');
    showTip(0);
  }, [showTip]);

  useEffect(() => {
    return () => { if (typeIntervalRef.current) clearInterval(typeIntervalRef.current); };
  }, []);

  // Once gone -> show recall button
  if (state === 'gone') {
    return (
      <button
        onClick={restartTour}
        className="fixed bottom-6 right-6 z-[1000] px-4 py-2.5 rounded-full bg-gradient-to-br from-red-500 to-amber-500 border-2 border-black text-white text-sm font-extrabold hover:scale-110 transition-transform shadow-[3px_3px_0_#000] flex items-center gap-2"
        title="Bring Luffy back to start the tour"
      >
        <span style={{ fontSize: '18px' }}>🏴‍☠️</span> Restart tour with Luffy
      </button>
    );
  }

  const isLeaving = state === 'leaving';
  const isFinished = state === 'finished';
  const showFinishedPose = isFinished;
  const poseImg = showFinishedPose ? POSE_IMAGES.cheer : (currentTip ? POSE_IMAGES[currentTip.pose] : POSE_IMAGES.idle);
  const showBubble = arrived && state === 'touring' && currentTip;

  return (
    <div className={`luffy-root ${side} ${isLeaving ? 'leaving' : 'arriving'}`}>
      {/* Bubble */}
      {showBubble && (
        <div className={`luffy-bubble ${side}`}>
          <div className="luffy-progress">
            {tips.map((_, i) => (
              <span key={i} className={`luffy-dot ${i === tipIdx ? 'active' : ''} ${i < tipIdx ? 'done' : ''}`} />
            ))}
          </div>
          <div className="luffy-text">
            {currentTip.emoji && <span className="luffy-emoji">{currentTip.emoji}</span>}
            {typed}
            {typed.length < currentTip.text.length && <span className="luffy-caret">▎</span>}
          </div>
          <div className="luffy-actions">
            {tipIdx > 0 && (
              <button className="luffy-btn ghost" onClick={back}>← Back</button>
            )}
            <button className="luffy-btn ghost small" onClick={skipTour} title="Let me explore on my own">
              Skip
            </button>
            <button className="luffy-btn primary" onClick={next}>
              {tipIdx >= tips.length - 1 ? 'Finish' : 'Next →'}
            </button>
          </div>
        </div>
      )}

      {/* Finished card */}
      {isFinished && (
        <div className={`luffy-bubble ${side} luffy-finished`}>
          <div className="luffy-text" style={{ fontSize: '14px' }}>
            <strong>🎉 Tour complete, nakama!</strong>
            <br />
            <span style={{ fontSize: '12px' }}>
              Want to walk through it again, or explore on your own?
            </span>
          </div>
          <div className="luffy-actions">
            <button className="luffy-btn ghost" onClick={restartTour}>↻ Start over</button>
            <button className="luffy-btn primary" onClick={skipTour}>Let me explore</button>
          </div>
        </div>
      )}

      {/* Character */}
      <div className="luffy-char-wrap">
        <img
          src={poseImg}
          alt="Luffy"
          draggable={false}
          className={`luffy-img pose-${showFinishedPose ? 'cheer' : currentTip?.pose ?? 'idle'} ${arrived || isFinished ? 'breathing' : 'entering'}`}
        />

        {/* Sparkles for cheer */}
        {(currentTip?.pose === 'cheer' || isFinished) && (
          <>
            <div className="luffy-spark s1">⭐</div>
            <div className="luffy-spark s2">✨</div>
            <div className="luffy-spark s3">⭐</div>
          </>
        )}
      </div>

      {/* Always-visible close X */}
      {!isLeaving && (
        <button className="luffy-close" onClick={skipTour} title="Close & explore on your own" aria-label="Close">
          ×
        </button>
      )}

      <style>{`
        .luffy-root {
          position: fixed;
          bottom: 0;
          z-index: 9999;
          pointer-events: none;
          width: 320px;
          max-width: 38vw;
          padding: 0 14px 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .luffy-root.right { right: 0; }
        .luffy-root.left  { left: 0; }

        .luffy-root.arriving {
          animation: luffySlideIn 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
        .luffy-root.leaving {
          animation: luffySlideOut 1s cubic-bezier(0.55, 0, 0.95, 0.6) forwards;
        }
        @keyframes luffySlideIn {
          from { transform: translateY(120%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes luffySlideOut {
          0%   { transform: translateY(0)    rotate(0deg); opacity: 1; }
          50%  { transform: translateY(-30px) rotate(8deg); opacity: 1; }
          100% { transform: translateY(140%) rotate(-12deg); opacity: 0; }
        }

        /* === Character image === */
        .luffy-char-wrap {
          position: relative;
          width: 130px;
          height: 130px;
          pointer-events: auto;
          margin-top: 6px;
        }

        .luffy-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 8px 16px rgba(0,0,0,0.55));
          user-select: none;
          -webkit-user-drag: none;
          will-change: transform;
        }
        .luffy-root.left .luffy-img { transform: scaleX(-1); }

        /* Pose-specific subtle living motion (NOT gimmicky rotation — small natural breathing/sway only) */
        .luffy-img.breathing {
          animation: luffyBreathe 2.6s ease-in-out infinite;
        }
        .luffy-root.left .luffy-img.breathing {
          animation-name: luffyBreatheFlipped;
        }
        @keyframes luffyBreathe {
          0%, 100% { transform: translateY(0)    scale(1, 1); }
          50%      { transform: translateY(-3px) scale(1.015, 0.985); }
        }
        @keyframes luffyBreatheFlipped {
          0%, 100% { transform: scaleX(-1) translateY(0)    scale(1, 1); }
          50%      { transform: scaleX(-1) translateY(-3px) scale(1.015, 0.985); }
        }

        /* Pose-specific accents (very subtle) */
        .luffy-img.pose-wave {
          animation: luffyWaveBob 1.4s ease-in-out infinite;
        }
        .luffy-root.left .luffy-img.pose-wave {
          animation-name: luffyWaveBobFlipped;
        }
        @keyframes luffyWaveBob {
          0%, 100% { transform: translateY(0)    rotate(-1.5deg); }
          50%      { transform: translateY(-4px) rotate(1.5deg); }
        }
        @keyframes luffyWaveBobFlipped {
          0%, 100% { transform: scaleX(-1) translateY(0)    rotate(1.5deg); }
          50%      { transform: scaleX(-1) translateY(-4px) rotate(-1.5deg); }
        }

        .luffy-img.pose-cheer {
          animation: luffyCheerJump 0.7s cubic-bezier(0.5, 0, 0.5, 1.5) infinite;
        }
        .luffy-root.left .luffy-img.pose-cheer {
          animation-name: luffyCheerJumpFlipped;
        }
        @keyframes luffyCheerJump {
          0%, 100% { transform: translateY(0)    scale(1,    1); }
          50%      { transform: translateY(-10px) scale(0.97, 1.04); }
        }
        @keyframes luffyCheerJumpFlipped {
          0%, 100% { transform: scaleX(-1) translateY(0)    scale(1,    1); }
          50%      { transform: scaleX(-1) translateY(-10px) scale(0.97, 1.04); }
        }

        .luffy-img.pose-point {
          animation: luffyPointLean 1.2s ease-in-out infinite;
        }
        .luffy-root.left .luffy-img.pose-point {
          animation-name: luffyPointLeanFlipped;
        }
        @keyframes luffyPointLean {
          0%, 100% { transform: translateX(0)  rotate(0deg); }
          50%      { transform: translateX(4px) rotate(-2deg); }
        }
        @keyframes luffyPointLeanFlipped {
          0%, 100% { transform: scaleX(-1) translateX(0)  rotate(0deg); }
          50%      { transform: scaleX(-1) translateX(4px) rotate(-2deg); }
        }

        /* Sparkles */
        .luffy-spark {
          position: absolute;
          font-size: 18px;
          pointer-events: none;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        }
        .luffy-spark.s1 { top: 8px;  left: -8px;  animation: luffySpark 1.4s ease-in-out infinite; }
        .luffy-spark.s2 { top: -2px; right: -6px; animation: luffySpark 1.4s ease-in-out infinite 0.4s; font-size: 22px; }
        .luffy-spark.s3 { top: 30px; right: -14px; animation: luffySpark 1.4s ease-in-out infinite 0.8s; font-size: 16px; }
        @keyframes luffySpark {
          0%, 100% { transform: scale(0.6) rotate(0deg);   opacity: 0.5; }
          50%      { transform: scale(1.2) rotate(180deg); opacity: 1;   }
        }

        /* === Bubble === */
        .luffy-bubble {
          background: linear-gradient(135deg, #fffef0, #fff8d6);
          border: 2.5px solid #1a1a1a;
          border-radius: 18px;
          padding: 14px 16px 12px;
          box-shadow: 4px 5px 0 rgba(0,0,0,0.85);
          pointer-events: auto;
          font-family: 'Inter', sans-serif;
          width: 100%;
          margin-bottom: 8px;
          position: relative;
          animation: luffyBubbleIn 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes luffyBubbleIn {
          from { opacity: 0; transform: translateY(8px) scale(0.92); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }
        .luffy-bubble.right::after, .luffy-bubble.left::after {
          content: '';
          position: absolute;
          bottom: -14px;
          width: 0;
          height: 0;
          border-left:  10px solid transparent;
          border-right: 10px solid transparent;
          border-top:   16px solid #1a1a1a;
        }
        .luffy-bubble.right::after { right: 32px; }
        .luffy-bubble.left::after  { left: 32px; }

        /* progress dots */
        .luffy-progress {
          display: flex;
          gap: 5px;
          margin-bottom: 8px;
        }
        .luffy-dot {
          flex: 1;
          height: 4px;
          border-radius: 2px;
          background: #d4d0b8;
          transition: background 0.3s ease;
        }
        .luffy-dot.done   { background: #f59e0b; }
        .luffy-dot.active { background: #dc2626; }

        .luffy-text {
          color: #1a1a1a;
          font-size: 13px;
          line-height: 1.45;
          font-weight: 600;
          font-family: 'Comic Sans MS', 'Inter', cursive, sans-serif;
          min-height: 40px;
        }
        .luffy-emoji { margin-right: 6px; font-size: 15px; }
        .luffy-caret { color: #dc2626; margin-left: 1px; animation: luffyBlink 0.7s steps(2) infinite; }
        @keyframes luffyBlink { 0%,50%{opacity:1;} 51%,100%{opacity:0;} }

        .luffy-actions {
          display: flex;
          gap: 6px;
          margin-top: 12px;
          align-items: center;
          justify-content: flex-end;
        }
        .luffy-btn {
          border: 2px solid #1a1a1a;
          border-radius: 10px;
          padding: 6px 12px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.03em;
          cursor: pointer;
          transition: transform 0.1s ease, box-shadow 0.1s ease;
          font-family: 'Comic Sans MS', 'Inter', cursive, sans-serif;
          box-shadow: 2px 2px 0 #1a1a1a;
        }
        .luffy-btn:hover  { transform: translate(-1px, -1px); box-shadow: 3px 3px 0 #1a1a1a; }
        .luffy-btn:active { transform: translate(2px, 2px);  box-shadow: 0 0 0 #1a1a1a; }
        .luffy-btn.primary { background: #dc2626; color: #fff; }
        .luffy-btn.ghost   { background: #fffef0; color: #1a1a1a; }
        .luffy-btn.small   { padding: 6px 10px; font-size: 11px; opacity: 0.85; }

        /* finished card uses same bubble styling, slightly different layout */
        .luffy-finished .luffy-text strong {
          color: #dc2626;
          font-size: 15px;
          display: inline-block;
          margin-bottom: 4px;
        }

        /* Close X */
        .luffy-close {
          position: absolute;
          top: -2px;
          right: 6px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #dc2626;
          border: 2px solid #1a1a1a;
          color: #fff;
          font-size: 18px;
          font-weight: 900;
          line-height: 1;
          cursor: pointer;
          pointer-events: auto;
          font-family: inherit;
          box-shadow: 2px 2px 0 rgba(0,0,0,0.6);
          transition: transform 0.18s ease, background 0.18s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          z-index: 2;
        }
        .luffy-root.left .luffy-close { right: auto; left: 6px; }
        .luffy-close:hover {
          transform: scale(1.15) rotate(90deg);
          background: #b91c1c;
        }

        /* Element highlight pulse */
        .luffy-highlight {
          animation: luffyPulse 2.2s ease-out;
          border-radius: 12px;
        }
        @keyframes luffyPulse {
          0%   { box-shadow: 0 0 0 0  rgba(220,38,38,0.7), 0 0 0 0  rgba(245,158,11,0.5); }
          50%  { box-shadow: 0 0 0 12px rgba(220,38,38,0.22), 0 0 0 24px rgba(245,158,11,0.10); }
          100% { box-shadow: 0 0 0 0  rgba(220,38,38,0),    0 0 0 0  rgba(245,158,11,0);    }
        }

        @media (max-width: 640px) {
          .luffy-root { display: none; }
        }
      `}</style>
    </div>
  );
}
