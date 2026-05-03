import { useRef, useState, ReactNode } from 'react';

interface Tilt3DProps {
  children: ReactNode;
  className?: string;
  max?: number;
  scale?: number;
  glare?: boolean;
}

export default function Tilt3D({
  children,
  className = '',
  max = 12,
  scale = 1.02,
  glare = true,
}: Tilt3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [hover, setHover] = useState(false);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setRot({
      x: (0.5 - py) * max * 2,
      y: (px - 0.5) * max * 2,
    });
    setGlarePos({ x: px * 100, y: py * 100 });
  };

  const onLeave = () => {
    setRot({ x: 0, y: 0 });
    setHover(false);
  };

  return (
    <div
      ref={ref}
      className={`tilt-3d ${className}`}
      onMouseMove={onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={onLeave}
      style={{
        transform: `perspective(1100px) rotateX(${rot.x}deg) rotateY(${rot.y}deg) scale(${hover ? scale : 1})`,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
        position: 'relative',
      }}
    >
      {children}
      {glare && hover && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            pointerEvents: 'none',
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.18), transparent 45%)`,
            mixBlendMode: 'overlay',
            transform: 'translateZ(40px)',
          }}
        />
      )}
    </div>
  );
}
