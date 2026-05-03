import { useEffect, useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Download, Mail, Github, Linkedin, ChevronDown } from 'lucide-react';
import HeroScene from '@/components/HeroScene';
import SkillConstellation from '@/components/SkillConstellation';
import ParticleSphere from '@/components/ParticleSphere';
import ProjectCard from '@/components/ProjectCard';
import ExperienceTimeline from '@/components/ExperienceTimeline';
import { WebGLErrorBoundary } from '@/components/WebGLErrorBoundary';
import { useWebGL } from '@/hooks/useWebGL';
import AnimeGuide from '@/components/AnimeGuide';
import FloatingBackdrop from '@/components/FloatingBackdrop';
import RevealOnScroll from '@/components/RevealOnScroll';
import Tilt3D from '@/components/Tilt3D';

function Counter({ end, label, duration = 2000, suffix = "" }: { end: number, label: string, duration?: number, suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;
    let hasStarted = false;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !hasStarted) {
        hasStarted = true;
        
        const updateCounter = (timestamp: number) => {
          if (!startTime) startTime = timestamp;
          const progress = timestamp - startTime;
          const percentage = Math.min(progress / duration, 1);
          
          // Easing: easeOutQuart
          const easeOut = 1 - Math.pow(1 - percentage, 4);
          
          setCount(Math.floor(end * easeOut));
          
          if (percentage < 1) {
            animationFrame = requestAnimationFrame(updateCounter);
          }
        };
        
        animationFrame = requestAnimationFrame(updateCounter);
      }
    }, { threshold: 0.5 });

    if (ref.current) observer.observe(ref.current);

    return () => {
      if (ref.current) observer.unobserve(ref.current);
      cancelAnimationFrame(animationFrame);
    };
  }, [end, duration]);

  return (
    <Tilt3D max={14} scale={1.04} className="h-full">
      <div ref={ref} className="flex flex-col items-center text-center p-6 glass-card rounded-2xl glow-pulse h-full">
        <div className="text-5xl md:text-6xl font-bold text-gradient mb-2" style={{ transform: 'translateZ(40px)' }}>{count}{suffix}</div>
        <div className="text-sm text-muted-foreground uppercase tracking-widest" style={{ transform: 'translateZ(20px)' }}>{label}</div>
      </div>
    </Tilt3D>
  );
}

export default function App() {
  const webGLSupported = useWebGL();
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 50);
      
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setVisible(false); // scrolling down
      } else {
        setVisible(true); // scrolling up
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const projects = [
    {
      category: "Enterprise SaaS",
      name: "Altium Designer",
      description: "Scaling global professional PCB ecosystems and cloud engineering workflows.",
      tech: ["Node.js", "AWS"],
      link: "https://www.altium.com/in"
    },
    {
      category: "AI & Big Data",
      name: "Part Analytics",
      description: "AI-powered supply chain optimization with 40% efficiency gains.",
      tech: ["Python", "PostgreSQL"],
      link: "https://partanalytics.com/"
    },
    {
      category: "Infrastructure",
      name: "Argos Enterprise",
      description: "Multi-channel notification engine (WhatsApp/Teams) for global events.",
      tech: ["NestJS", "Redis"]
    },
    {
      category: "Streaming",
      name: "BlueStudios.io",
      description: "High-traffic video platform scaled for 100K+ concurrent users.",
      tech: ["Django", "Redis"]
    }
  ];

  return (
    <div className="bg-background min-h-screen text-foreground font-sans overflow-x-hidden selection:bg-primary/30 relative">

      {/* Persistent floating 3D backdrop visible through all sections */}
      {webGLSupported && (
        <WebGLErrorBoundary>
          <FloatingBackdrop />
        </WebGLErrorBoundary>
      )}

      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-background/80 backdrop-blur-md border-b border-white/5 py-4' : 'bg-transparent py-6'} ${visible ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="container mx-auto px-6 md:px-12 flex justify-between items-center">
          <div className="text-xl font-black tracking-tighter cursor-pointer" onClick={() => scrollTo('hero')}>
            N.<span className="text-primary">PRATAP</span>
          </div>
          <div className="hidden md:flex space-x-8 text-sm font-medium">
            {['about', 'skills', 'experience', 'projects', 'contact'].map((item) => (
              <button 
                key={item} 
                onClick={() => scrollTo(item)}
                className="text-muted-foreground hover:text-white capitalize tracking-widest transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          {webGLSupported && (
            <WebGLErrorBoundary>
              <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
                <HeroScene />
              </Canvas>
            </WebGLErrorBoundary>
          )}
        </div>
        
        <div className="relative z-10 container mx-auto px-6 md:px-12 flex flex-col items-center text-center">
          <div className="inline-flex items-center space-x-2 bg-secondary/10 border border-secondary/20 rounded-full px-4 py-1.5 mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            <span className="text-xs font-semibold text-secondary tracking-widest uppercase">Available for new projects</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <span className="text-gradient">N.PRATAP</span>
          </h1>
          
          <h2 className="text-xl md:text-3xl font-medium text-gray-300 mb-8 max-w-2xl animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            Senior Full-Stack Developer
          </h2>
          
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <button 
              onClick={() => scrollTo('contact')}
              className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-medium transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
            >
              Get in touch
            </button>
            <a 
              href="https://github.com/n4nirmalya/personal_resume/raw/main/Nirmalya_Pratap.pdf"
              className="glass-card hover:bg-white/10 px-8 py-3 rounded-full font-medium transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-2"
            >
              <span>Download CV</span>
              <Download size={18} />
            </a>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce cursor-pointer z-10" onClick={() => scrollTo('about')}>
          <ChevronDown size={32} className="text-muted-foreground" />
        </div>
      </section>

      {/* About & Stats */}
      <section id="about" className="py-32 relative z-10">
        <div className="container mx-auto px-6 md:px-12">
          <RevealOnScroll direction="up">
            <div className="max-w-4xl mx-auto text-center mb-20">
              <h2 className="text-3xl md:text-5xl font-bold mb-8">
                <span className="heading-3d">Architecting</span>{' '}
                <span className="heading-3d teal text-gradient">Performance</span>
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                Crafting scalable cloud architectures and high-performance digital experiences. Specializes in architecting high-performance backends and scalable cloud solutions that drive business value.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <RevealOnScroll direction="flip" delay={0}><Counter end={6} suffix="+" label="Years Experience" /></RevealOnScroll>
            <RevealOnScroll direction="flip" delay={150}><Counter end={25} suffix="%" label="Cost Reduction" duration={2500} /></RevealOnScroll>
            <RevealOnScroll direction="flip" delay={300}><Counter end={40} suffix="%" label="Efficiency Gain" duration={3000} /></RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="py-32 relative overflow-hidden bg-background/40 backdrop-blur-sm z-10">
        <div className="container mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center">
          <div className="md:w-1/3 mb-12 md:mb-0 z-10">
            <RevealOnScroll direction="left">
              <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-2">Technical Ecosystem</h2>
              <h3 className="text-4xl font-bold mb-2">
                <span className="heading-3d">Skill</span> <br/>
                <span className="heading-3d teal text-gradient">Universe</span>
              </h3>
              <p className="text-sm text-muted-foreground mb-6">Hover over any node to explore</p>
            </RevealOnScroll>

            {/* Core Mastery — Backend only */}
            <RevealOnScroll direction="left" delay={150}>
              <Tilt3D max={10} scale={1.03}>
                <div className="gradient-border p-4 rounded-xl mb-4">
                  <div className="flex items-center space-x-2 mb-2" style={{ transform: 'translateZ(30px)' }}>
                    <div className="w-3 h-3 rounded-full bg-[#6366f1] shadow-[0_0_8px_#6366f1]"></div>
                    <h4 className="font-bold text-sm text-[#6366f1] uppercase tracking-wider">Core Mastery</h4>
                  </div>
                  <p className="text-sm text-white/70 font-medium" style={{ transform: 'translateZ(20px)' }}>Node.js · Python · NestJS · Django · Express</p>
                </div>
              </Tilt3D>
            </RevealOnScroll>

            {/* Legend for other categories */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></div>
                <span className="text-xs text-muted-foreground"><span className="text-white/60 font-medium">Cloud & Data —</span> AWS, Azure, PostgreSQL, MongoDB, Redis, Docker</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#10b981]"></div>
                <span className="text-xs text-muted-foreground"><span className="text-white/60 font-medium">Frontend —</span> React, Angular, TypeScript, HTML5/CSS3</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></div>
                <span className="text-xs text-muted-foreground"><span className="text-white/60 font-medium">DevOps —</span> CI/CD, Git, JIRA, Microservices</span>
              </div>
            </div>
          </div>
          
          <div className="md:w-2/3 h-[500px] w-full relative">
            <div className="absolute inset-0">
              {webGLSupported && (
                <WebGLErrorBoundary>
                  <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
                    <ambientLight intensity={0.5} />
                    <SkillConstellation />
                  </Canvas>
                </WebGLErrorBoundary>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="py-32 relative z-10">
        <div className="container mx-auto px-6 md:px-12">
          <RevealOnScroll direction="up">
            <div className="text-center mb-16">
              <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-2">Timeline</h2>
              <h3 className="text-4xl font-bold">
                <span className="heading-3d">Career</span>{' '}
                <span className="heading-3d teal text-gradient">Evolution</span>
              </h3>
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="up" delay={120}>
            <ExperienceTimeline />
          </RevealOnScroll>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="py-32 relative bg-background/40 backdrop-blur-sm z-10">
        <div className="container mx-auto px-6 md:px-12">
          <RevealOnScroll direction="up">
            <div className="text-center mb-16">
              <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-2">Portfolio</h2>
              <h3 className="text-4xl font-bold">
                <span className="heading-3d">Case</span>{' '}
                <span className="heading-3d teal text-gradient">Studies</span>
              </h3>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {projects.map((project, idx) => (
              <RevealOnScroll
                key={idx}
                direction={idx % 2 === 0 ? 'left' : 'right'}
                delay={idx * 120}
              >
                <ProjectCard {...project} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative h-screen w-full flex items-center justify-center overflow-hidden z-10">
        <div className="absolute inset-0 z-0 pointer-events-none">
          {webGLSupported && (
            <WebGLErrorBoundary>
              <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
                <ParticleSphere />
              </Canvas>
            </WebGLErrorBoundary>
          )}
        </div>

        <RevealOnScroll direction="flip" className="relative z-10 w-[90%] max-w-2xl">
          <Tilt3D max={8} scale={1.02}>
            <div className="glass-card p-12 rounded-3xl text-center border border-white/10 shadow-2xl glow-pulse">
              <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-2" style={{ transform: 'translateZ(30px)' }}>Let's Connect</h2>
              <h3 className="text-4xl font-bold mb-8" style={{ transform: 'translateZ(50px)' }}>
                <span className="heading-3d">Ready to build the</span>{' '}
                <span className="heading-3d teal text-gradient">future?</span>
              </h3>

              <a
                href="mailto:nirmalyapratap.np17@gmail.com"
                className="inline-block text-2xl md:text-3xl font-medium text-white hover:text-primary transition-colors mb-12"
                style={{ transform: 'translateZ(40px)' }}
              >
                nirmalyapratap.np17@gmail.com
              </a>

              <div className="flex justify-center space-x-6" style={{ transform: 'translateZ(40px)' }}>
                <a href="https://linkedin.com/in/nirmalya-pratap" target="_blank" rel="noopener noreferrer" className="bg-white/5 hover:bg-white/10 p-4 rounded-full transition-all hover:scale-110 hover:text-primary">
                  <Linkedin size={24} />
                </a>
                <a href="https://github.com/n4nirmalya" target="_blank" rel="noopener noreferrer" className="bg-white/5 hover:bg-white/10 p-4 rounded-full transition-all hover:scale-110 hover:text-primary">
                  <Github size={24} />
                </a>
                <a href="mailto:nirmalyapratap.np17@gmail.com" className="bg-white/5 hover:bg-white/10 p-4 rounded-full transition-all hover:scale-110 hover:text-primary">
                  <Mail size={24} />
                </a>
              </div>
            </div>
          </Tilt3D>
        </RevealOnScroll>
      </section>

      <footer className="py-8 border-t border-white/5 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} N.PRATAP. All rights reserved.</p>
      </footer>
      
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          opacity: 0;
          animation: fadeInUp 0.8s ease-out forwards;
        }
      `}</style>

      <AnimeGuide />
    </div>
  );
}
