import { useRef, useState } from 'react';

interface ProjectCardProps {
  category: string;
  name: string;
  description: string;
  tech: string[];
  link?: string;
}

export default function ProjectCard({ category, name, description, tech, link }: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10; // Max 10 deg
    const rotateY = ((x - centerX) / centerX) * 10;
    
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div 
      ref={cardRef}
      className="glass-card rounded-xl p-6 transition-all duration-200 ease-out h-full flex flex-col group cursor-pointer"
      style={{
        transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        transformStyle: 'preserve-3d'
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex justify-between items-start mb-4" style={{ transform: 'translateZ(30px)' }}>
        <span className="text-xs font-semibold tracking-wider uppercase text-secondary">{category}</span>
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        )}
      </div>
      
      <h3 className="text-2xl font-bold mb-3 text-white" style={{ transform: 'translateZ(40px)' }}>{name}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed mb-6 flex-grow" style={{ transform: 'translateZ(20px)' }}>
        {description}
      </p>
      
      <div className="flex flex-wrap gap-2 mt-auto" style={{ transform: 'translateZ(30px)' }}>
        {tech.map((t, i) => (
          <span key={i} className="text-xs py-1 px-3 rounded-full bg-white/5 border border-white/10 text-gray-300">
            {t}
          </span>
        ))}
      </div>
      
      {/* Decorative gradient blur that follows hover slightly */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 rounded-xl"
        style={{ transform: 'translateZ(0px)', zIndex: -1 }}
      />
    </div>
  );
}
