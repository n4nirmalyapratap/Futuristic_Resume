import { useEffect, useRef, useState } from 'react';

interface Experience {
  year: string;
  role: string;
  company: string;
  description: string;
  id: number;
}

const experiences: Experience[] = [
  {
    id: 1,
    year: "2018",
    role: "Academic Foundation",
    company: "B.Tech Computer Science",
    description: "Mastered algorithms and software engineering fundamentals."
  },
  {
    id: 2,
    year: "2019–2021",
    role: "Full-Stack Developer",
    company: "Innomick Technology",
    description: "Delivered 6+ MERN applications and built interactive bots."
  },
  {
    id: 3,
    year: "2021–2022",
    role: "Senior MERN Consultant",
    company: "Capgemini",
    description: "Led the SmartSkarp recycling platform, optimizing pickup via AWS."
  },
  {
    id: 4,
    year: "2022–Present",
    role: "Senior Backend Developer",
    company: "Part Analytics (Altium)",
    description: "Building AI-powered modules and optimizing complex clusters."
  }
];

function TimelineItem({ exp, index }: { exp: Experience; index: number }) {
  const itemRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const isEven = index % 2 === 0;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entries[0].target);
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -50px 0px' }
    );

    if (itemRef.current) {
      observer.observe(itemRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={itemRef}
      className={`relative flex w-full my-8 ${isEven ? 'justify-start' : 'justify-end'} opacity-0`}
      style={{
        animation: isVisible 
          ? `slideIn${isEven ? 'Left' : 'Right'} 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards` 
          : 'none',
        animationDelay: `${index * 0.1}s`
      }}
    >
      {/* Connector line dot */}
      <div className="absolute left-1/2 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-primary z-10 border-4 border-background shadow-[0_0_15px_rgba(99,102,241,0.6)]"></div>
      
      <div className={`w-5/12 ${isEven ? 'pr-12 text-right' : 'pl-12 text-left'}`}>
        <div className="glass-card p-6 rounded-xl relative hover:-translate-y-1 transition-transform duration-300">
          {/* Arrow pointer */}
          <div className={`absolute top-6 w-0 h-0 border-y-8 border-y-transparent ${isEven ? '-right-4 border-l-[16px] border-l-[rgba(255,255,255,0.08)]' : '-left-4 border-r-[16px] border-r-[rgba(255,255,255,0.08)]'}`}></div>
          
          <span className="inline-block px-3 py-1 bg-primary/20 text-primary text-xs font-bold rounded-full mb-3 tracking-wider">
            {exp.year}
          </span>
          <h3 className="text-xl font-bold mb-1 text-gradient">{exp.role}</h3>
          <h4 className="text-md font-medium text-secondary mb-3">{exp.company}</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">{exp.description}</p>
        </div>
      </div>
      
      <style>{`
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-50px) translateZ(-100px); }
          to { opacity: 1; transform: translateX(0) translateZ(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(50px) translateZ(-100px); }
          to { opacity: 1; transform: translateX(0) translateZ(0); }
        }
      `}</style>
    </div>
  );
}

export default function ExperienceTimeline() {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-10">
      {/* Central continuous line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent -translate-x-1/2 z-0 shadow-[0_0_10px_rgba(99,102,241,0.3)]"></div>
      
      <div className="flex flex-col w-full">
        {experiences.map((exp, index) => (
          <TimelineItem key={exp.id} exp={exp} index={index} />
        ))}
      </div>
    </div>
  );
}
