import { useEffect, useRef, useState, ReactNode } from 'react';

type Direction = 'up' | 'left' | 'right' | 'flip';

interface RevealOnScrollProps {
  children: ReactNode;
  delay?: number;
  direction?: Direction;
  className?: string;
}

export default function RevealOnScroll({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setTimeout(() => setVisible(true), delay);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  const initial: Record<Direction, string> = {
    up:    'perspective(1200px) translateY(60px) rotateX(20deg)   scale(0.95)',
    left:  'perspective(1200px) translateX(-80px) rotateY(-25deg) scale(0.95)',
    right: 'perspective(1200px) translateX(80px)  rotateY(25deg)  scale(0.95)',
    flip:  'perspective(1200px) translateY(40px) rotateX(-35deg)  scale(0.92)',
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: visible
          ? 'perspective(1200px) translate3d(0,0,0) rotateX(0) rotateY(0) scale(1)'
          : initial[direction],
        opacity: visible ? 1 : 0,
        transition: 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.7s ease-out',
        transformOrigin: 'center bottom',
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}
