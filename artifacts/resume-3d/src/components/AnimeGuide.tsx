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
}

const tips: Tip[] = [
  {
    id: 'hero',
    scrollSelector: '#hero',
    text: "Yosh! I'm Luffy — your tactical guide! You just docked at Nirmalya's command deck. Hit Next to start the briefing!",
    emoji: '🏴‍☠️',
    pose: 'wave',
    highlightSelector: '.tactical-nav',
  },
  {
    id: 'about',
    scrollSelector: '#about',
    text: "Mission control dashboard! Live gauges, sparklines, 6+ years of telemetry — that's his treasure log!",
    emoji: '📡',
    pose: 'cheer',
    highlightSelector: '#about',
  },
  {
    id: 'skills',
    scrollSelector: '#skills',
    text: "Backend is his Devil Fruit power! Read the SKILLS_CONSOLE then hover the atom-style constellation!",
    emoji: '🍖',
    pose: 'point',
    highlightSelector: '#skills',
  },
  {
    id: 'experience',
    scrollSelector: '#experience',
    text: "Hyperspace timeline! Scroll slowly through this section — each station unlocks as you pass!",
    emoji: '✨',
    pose: 'point',
    highlightSelector: '#experience',
  },
  {
    id: 'projects',
    scrollSelector: '#projects',
    text: "Mission Dossier Terminal! Files auto-cycle, but click any record on the left to lock-on. ACCESS LIVE jumps to the deployed app!",
    emoji: '⚓',
    pose: 'point',
    highlightSelector: '#projects',
  },
  {
    id: 'contact',
    scrollSelector: '#contact',
    text: "Transmission Terminal — uplink secured, nakama! Tap a comms channel to hail Nirmalya. EOT!",
    emoji: '🤝',
    pose: 'wave',
    highlightSelector: '#contact',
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
  const [collapsed, setCollapsed] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);

  const typeIntervalRef = useRef<number | null>(null);
  const autoAdvanceRef = useRef<number | null>(null);
  const currentTip = tips[tipIdx];

  const cancelAutoAdvance = useCallback(() => {
    if (autoAdvanceRef.current) {
      clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  }, []);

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
    }, 26);
  }, []);

  const showTip = useCallback((idx: number) => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    cancelAutoAdvance();
    setTipIdx(idx);
    setTyped('');
    setArrived(false);

    const tip = tips[idx];
    const scrollEl = document.querySelector(tip.scrollSelector) as HTMLElement | null;
    if (scrollEl) scrollEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

    setTimeout(() => {
      setArrived(true);
      typeText(tip.text);
      if (tip.highlightSelector) {
        setTimeout(() => highlightElement(tip.highlightSelector!), 400);
      }
    }, 600);
  }, [typeText, highlightElement, cancelAutoAdvance]);

  useEffect(() => {
    if (state !== 'intro') return;
    const t = setTimeout(() => {
      setState('touring');
      showTip(0);
    }, 900);
    return () => clearTimeout(t);
  }, [state, showTip]);

  const advance = useCallback(() => {
    if (tipIdx >= tips.length - 1) {
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
      cancelAutoAdvance();
      setState('finished');
    } else {
      showTip(tipIdx + 1);
    }
  }, [tipIdx, showTip, cancelAutoAdvance]);

  const next = useCallback(() => {
    setAutoPlay(false);   // user took control
    advance();
  }, [advance]);

  const back = useCallback(() => {
    setAutoPlay(false);
    if (tipIdx > 0) showTip(tipIdx - 1);
  }, [tipIdx, showTip]);

  const skipTour = useCallback(() => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    cancelAutoAdvance();
    setAutoPlay(false);
    setState('leaving');
    setTimeout(() => setState('gone'), 1100);
  }, [cancelAutoAdvance]);

  const restartTour = useCallback(() => {
    setAutoPlay(false);   // restart is always manual
    setState('touring');
    setCollapsed(false);
    showTip(0);
  }, [showTip]);

  // Auto-advance: when typing finishes during autoPlay, schedule the next step
  useEffect(() => {
    if (!autoPlay) return;
    if (state !== 'touring') return;
    if (!arrived) return;
    if (!currentTip) return;
    if (typed.length < currentTip.text.length) return;

    cancelAutoAdvance();
    autoAdvanceRef.current = window.setTimeout(() => {
      advance();
    }, 3500); // ~3.5s pause after typing completes

    return () => cancelAutoAdvance();
  }, [autoPlay, state, arrived, typed, currentTip, advance, cancelAutoAdvance]);

  useEffect(() => {
    return () => {
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
      cancelAutoAdvance();
    };
  }, [cancelAutoAdvance]);

  // Recall button after dismiss
  if (state === 'gone') {
    return (
      <button
        onClick={restartTour}
        className="fixed bottom-4 right-4 z-[1000] px-4 py-2.5 rounded-full bg-gradient-to-br from-red-500 to-amber-500 border-2 border-black text-white text-sm font-extrabold hover:scale-110 transition-transform shadow-[3px_3px_0_#000] flex items-center gap-2"
        title="Bring Luffy back to start the tour"
      >
        <span style={{ fontSize: '18px' }}>🏴‍☠️</span> Restart tour
      </button>
    );
  }

  // Collapsed peek mode — just a tiny Luffy in the corner
  if (collapsed && state === 'touring') {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed bottom-4 right-4 z-[1000] w-16 h-16 rounded-full bg-gradient-to-br from-amber-400/40 to-red-500/40 backdrop-blur-md border-2 border-black/80 hover:scale-110 transition-transform shadow-[3px_3px_0_#000] p-0 overflow-visible flex items-center justify-center group"
        title="Bring Luffy back"
        aria-label="Expand Luffy guide"
      >
        <img
          src={POSE_IMAGES[currentTip.pose]}
          alt="Luffy"
          className="w-14 h-14 object-contain animate-bounce"
          style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}
          draggable={false}
        />
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 border-2 border-black text-[10px] font-black text-white flex items-center justify-center animate-pulse">
          {tipIdx + 1}
        </span>
      </button>
    );
  }

  const isLeaving = state === 'leaving';
  const isFinished = state === 'finished';
  const showFinishedPose = isFinished;
  const poseImg = showFinishedPose ? POSE_IMAGES.cheer : POSE_IMAGES[currentTip.pose];

  return (
    <div className={`luffy-dock ${isLeaving ? 'leaving' : 'arriving'}`}>
      {/* Character on the left */}
      <div className="luffy-char-wrap">
        <img
          src={poseImg}
          alt="Luffy"
          draggable={false}
          className={`luffy-img pose-${showFinishedPose ? 'cheer' : currentTip.pose}`}
        />
        {(currentTip.pose === 'cheer' || isFinished) && (
          <>
            <div className="luffy-spark s1">⭐</div>
            <div className="luffy-spark s2">✨</div>
          </>
        )}
      </div>

      {/* Slim horizontal bubble */}
      <div className="luffy-bar">
        {/* Progress dots */}
        <div className="luffy-progress">
          {tips.map((_, i) => (
            <span key={i} className={`luffy-dot ${i === tipIdx ? 'active' : ''} ${i < tipIdx ? 'done' : ''}`} />
          ))}
          <span className="luffy-step-label">{isFinished ? 'Done!' : `${tipIdx + 1} / ${tips.length}`}</span>
        </div>

        {/* Text or finished message */}
        {isFinished ? (
          <div className="luffy-text">
            <strong>🎉 Tour complete, nakama!</strong> Want to walk through it again, or explore on your own?
          </div>
        ) : (
          <div className="luffy-text">
            {currentTip.emoji && <span className="luffy-emoji">{currentTip.emoji}</span>}
            {typed}
            {typed.length < currentTip.text.length && <span className="luffy-caret">▎</span>}
          </div>
        )}

        {/* Actions */}
        <div className="luffy-actions">
          {isFinished ? (
            <>
              <button className="luffy-btn ghost" onClick={restartTour}>↻ Start over</button>
              <button className="luffy-btn primary" onClick={skipTour}>Let me explore</button>
            </>
          ) : (
            <>
              <button
                className={`luffy-btn ghost icon auto-pill ${autoPlay ? 'on' : 'off'}`}
                onClick={() => {
                  if (autoPlay) {
                    cancelAutoAdvance();
                    setAutoPlay(false);
                  } else {
                    setAutoPlay(true);
                  }
                }}
                title={autoPlay ? 'Pause auto-tour — take control' : 'Resume auto-tour'}
              >
                {autoPlay ? <><span className="auto-dot" /> Auto</> : <>▶ Auto</>}
              </button>
              {tipIdx > 0 && (
                <button className="luffy-btn ghost icon" onClick={back} title="Back">←</button>
              )}
              <button className="luffy-btn primary" onClick={next}>
                {tipIdx >= tips.length - 1 ? 'Finish' : 'Next →'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Top-right controls: minimize + close */}
      <div className="luffy-controls">
        {!isFinished && !isLeaving && (
          <button
            className="luffy-icon-btn"
            onClick={() => setCollapsed(true)}
            title="Minimize Luffy"
            aria-label="Minimize"
          >−</button>
        )}
        {!isLeaving && (
          <button
            className="luffy-icon-btn close"
            onClick={skipTour}
            title="Close tour"
            aria-label="Close"
          >×</button>
        )}
      </div>

      <style>{`
        .luffy-dock {
          position: fixed;
          left: 50%;
          bottom: 14px;
          transform: translateX(-50%);
          z-index: 9999;
          display: flex;
          align-items: flex-end;
          gap: 0;
          width: min(720px, calc(100vw - 28px));
          pointer-events: none;
          font-family: 'Inter', sans-serif;
        }
        .luffy-dock.arriving { animation: dockIn  0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .luffy-dock.leaving  { animation: dockOut 1s cubic-bezier(0.55, 0, 0.95, 0.6) forwards; }
        @keyframes dockIn  { from { transform: translateX(-50%) translateY(120%); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes dockOut {
          0%   { transform: translateX(-50%) translateY(0)    rotate(0deg); opacity: 1; }
          50%  { transform: translateX(-50%) translateY(-30px) rotate(8deg); opacity: 1; }
          100% { transform: translateX(-50%) translateY(140%) rotate(-12deg); opacity: 0; }
        }

        /* === Character === */
        .luffy-char-wrap {
          position: relative;
          width: 90px;
          height: 100px;
          flex-shrink: 0;
          pointer-events: auto;
          margin-right: -8px;
          z-index: 2;
        }
        .luffy-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 4px 10px rgba(0,0,0,0.55));
          user-select: none;
          -webkit-user-drag: none;
          will-change: transform;
        }
        .luffy-img.pose-idle, .luffy-img.pose-wave {
          animation: luffyBreathe 2.6s ease-in-out infinite;
        }
        @keyframes luffyBreathe {
          0%, 100% { transform: translateY(0)    scale(1, 1); }
          50%      { transform: translateY(-3px) scale(1.015, 0.985); }
        }
        .luffy-img.pose-cheer {
          animation: luffyCheerJump 0.7s cubic-bezier(0.5, 0, 0.5, 1.5) infinite;
        }
        @keyframes luffyCheerJump {
          0%, 100% { transform: translateY(0)    scale(1,    1); }
          50%      { transform: translateY(-8px) scale(0.97, 1.04); }
        }
        .luffy-img.pose-point {
          animation: luffyPointLean 1.2s ease-in-out infinite;
        }
        @keyframes luffyPointLean {
          0%, 100% { transform: translateX(0)  rotate(0deg); }
          50%      { transform: translateX(3px) rotate(-2deg); }
        }

        .luffy-spark {
          position: absolute;
          font-size: 16px;
          pointer-events: none;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        }
        .luffy-spark.s1 { top: 6px; left: -6px;  animation: luffySpark 1.4s ease-in-out infinite; }
        .luffy-spark.s2 { top: -2px; right: -4px; animation: luffySpark 1.4s ease-in-out infinite 0.4s; font-size: 18px; }
        @keyframes luffySpark {
          0%, 100% { transform: scale(0.6) rotate(0deg);   opacity: 0.5; }
          50%      { transform: scale(1.2) rotate(180deg); opacity: 1;   }
        }

        /* === HUD console bar === */
        .luffy-bar {
          flex: 1;
          background: linear-gradient(180deg, rgba(15,20,38,0.92), rgba(8,12,25,0.96));
          border: 1px solid rgba(45,212,191,0.45);
          border-radius: 12px;
          padding: 10px 16px 10px 18px;
          box-shadow:
            0 10px 30px rgba(0,0,0,0.55),
            0 0 24px rgba(45,212,191,0.18),
            inset 0 1px 0 rgba(255,255,255,0.05);
          backdrop-filter: blur(12px);
          pointer-events: auto;
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 14px;
          min-height: 64px;
          position: relative;
          animation: barIn 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
          color: #fff;
        }
        @keyframes barIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

        /* HUD bracket corners */
        .luffy-bar::before, .luffy-bar::after {
          content: '';
          position: absolute;
          width: 10px; height: 10px;
          border: 1.5px solid #2dd4bf;
          opacity: 0.85;
          pointer-events: none;
        }
        .luffy-bar::before { top: -1px; left: -1px;  border-right: 0; border-bottom: 0; border-top-left-radius: 4px; }
        .luffy-bar::after  { bottom: -1px; right: -1px; border-left: 0; border-top: 0;  border-bottom-right-radius: 4px; }

        /* Speech-bubble pointer toward Luffy (recolored to teal HUD) */
        .luffy-pointer {
          position: absolute;
          left: -8px; top: 50%;
          transform: translateY(-50%);
          width: 0; height: 0;
          border-top: 8px solid transparent;
          border-bottom: 8px solid transparent;
          border-right: 10px solid rgba(45,212,191,0.45);
          filter: drop-shadow(-1px 0 0 rgba(45,212,191,0.45));
        }

        .luffy-progress {
          display: flex;
          align-items: center;
          gap: 0;
          flex-direction: row;
          flex-wrap: wrap;
          min-width: 60px;
          max-width: 70px;
        }
        .luffy-progress > span:not(.luffy-step-label) {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(255,255,255,0.18);
          margin: 1px;
          transition: background 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
        }
        .luffy-dot.done   { background: #6366f1 !important; box-shadow: 0 0 4px rgba(99,102,241,0.6); }
        .luffy-dot.active { background: #2dd4bf !important; transform: scale(1.5); box-shadow: 0 0 8px rgba(45,212,191,0.9); }
        .luffy-step-label {
          width: 100%;
          text-align: center;
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          font-weight: 800;
          color: #2dd4bf;
          margin-top: 2px;
          letter-spacing: 0.12em;
        }

        .luffy-text {
          color: rgba(255,255,255,0.92);
          font-size: 13px;
          line-height: 1.45;
          font-weight: 500;
          font-family: 'JetBrains Mono', 'Inter', monospace;
          letter-spacing: 0.005em;
        }
        .luffy-text strong { color: #2dd4bf; font-size: 13px; font-weight: 800; letter-spacing: 0.04em; }
        .luffy-emoji { margin-right: 6px; font-size: 14px; filter: drop-shadow(0 0 4px rgba(45,212,191,0.4)); }
        .luffy-caret { color: #2dd4bf; margin-left: 2px; animation: blink 0.7s steps(2) infinite; text-shadow: 0 0 6px rgba(45,212,191,0.6); }
        @keyframes blink { 0%,50%{opacity:1;} 51%,100%{opacity:0;} }

        .luffy-actions {
          display: flex;
          gap: 6px;
          align-items: center;
          flex-shrink: 0;
        }
        .luffy-btn {
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 6px;
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
          font-family: 'JetBrains Mono', monospace;
          white-space: nowrap;
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.75);
        }
        .luffy-btn:hover  { transform: translateY(-1px); border-color: rgba(45,212,191,0.5); color: #fff; background: rgba(45,212,191,0.08); }
        .luffy-btn:active { transform: translateY(1px); }
        .luffy-btn.primary {
          background: linear-gradient(135deg, #2dd4bf, #6366f1);
          border-color: rgba(45,212,191,0.7);
          color: #fff;
          box-shadow: 0 0 14px rgba(45,212,191,0.35);
        }
        .luffy-btn.primary:hover {
          background: linear-gradient(135deg, #5eead4, #818cf8);
          box-shadow: 0 0 22px rgba(45,212,191,0.55);
          color: #fff;
        }
        .luffy-btn.ghost   { background: rgba(255,255,255,0.04); }
        .luffy-btn.icon    { padding: 6px 10px; font-size: 13px; letter-spacing: 0; }
        .luffy-btn.auto-pill {
          padding: 5px 10px;
          font-size: 10px;
          display: flex;
          align-items: center;
          gap: 5px;
          letter-spacing: 0.18em;
        }
        .luffy-btn.auto-pill.on  { color: #2dd4bf; border-color: rgba(45,212,191,0.4); }
        .luffy-btn.auto-pill.off { color: rgba(255,255,255,0.5); }
        .luffy-btn.auto-pill.on:hover  { background: rgba(45,212,191,0.12); }
        .auto-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #2dd4bf;
          box-shadow: 0 0 0 0 rgba(45,212,191,0.7);
          animation: autoPulse 1.4s ease-out infinite;
          display: inline-block;
        }
        @keyframes autoPulse {
          0%   { box-shadow: 0 0 0 0   rgba(45,212,191,0.7); }
          70%  { box-shadow: 0 0 0 8px rgba(45,212,191,0);   }
          100% { box-shadow: 0 0 0 0   rgba(45,212,191,0);   }
        }

        /* === Top controls (minimize + close) === */
        .luffy-controls {
          position: absolute;
          top: -10px;
          right: -8px;
          display: flex;
          gap: 4px;
          pointer-events: auto;
        }
        .luffy-icon-btn {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(15,20,38,0.95);
          border: 1px solid rgba(45,212,191,0.5);
          color: rgba(255,255,255,0.85);
          font-size: 14px;
          font-weight: 900;
          line-height: 1;
          cursor: pointer;
          font-family: 'JetBrains Mono', monospace;
          box-shadow: 0 0 10px rgba(0,0,0,0.5);
          transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }
        .luffy-icon-btn.close { background: rgba(239,68,68,0.85); border-color: #ef4444; color: #fff; }
        .luffy-icon-btn:hover { transform: scale(1.18); border-color: #2dd4bf; }
        .luffy-icon-btn.close:hover { background: #b91c1c; transform: scale(1.18) rotate(90deg); }

        /* === Element highlight pulse === */
        .luffy-highlight {
          animation: luffyPulse 2.2s ease-out;
          border-radius: 12px;
        }
        @keyframes luffyPulse {
          0%   { box-shadow: 0 0 0 0   rgba(220,38,38,0.7), 0 0 0 0   rgba(245,158,11,0.5); }
          50%  { box-shadow: 0 0 0 12px rgba(220,38,38,0.22), 0 0 0 24px rgba(245,158,11,0.10); }
          100% { box-shadow: 0 0 0 0   rgba(220,38,38,0),    0 0 0 0   rgba(245,158,11,0);    }
        }

        @media (max-width: 640px) { .luffy-dock { display: none; } }
        @media (max-width: 900px) {
          .luffy-dock { width: calc(100vw - 24px); }
          .luffy-text { font-size: 12px; }
        }
      `}</style>
    </div>
  );
}
