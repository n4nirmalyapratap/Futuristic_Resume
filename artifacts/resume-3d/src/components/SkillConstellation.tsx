import { useRef, useMemo, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface Skill {
  name: string;
  category: 'Backend' | 'Cloud' | 'Frontend' | 'DevOps';
}

const skillsData: Skill[] = [
  { name: 'Node.js',       category: 'Backend'  },
  { name: 'Python',        category: 'Backend'  },
  { name: 'NestJS',        category: 'Backend'  },
  { name: 'Django',        category: 'Backend'  },
  { name: 'Express',       category: 'Backend'  },
  { name: 'AWS',           category: 'Cloud'    },
  { name: 'Azure',         category: 'Cloud'    },
  { name: 'PostgreSQL',    category: 'Cloud'    },
  { name: 'MongoDB',       category: 'Cloud'    },
  { name: 'Redis',         category: 'Cloud'    },
  { name: 'Docker',        category: 'Cloud'    },
  { name: 'React',         category: 'Frontend' },
  { name: 'Angular',       category: 'Frontend' },
  { name: 'TypeScript',    category: 'Frontend' },
  { name: 'HTML5/CSS3',    category: 'Frontend' },
  { name: 'CI/CD',         category: 'DevOps'   },
  { name: 'Git',           category: 'DevOps'   },
  { name: 'JIRA',          category: 'DevOps'   },
  { name: 'Microservices', category: 'DevOps'   },
];

interface CategoryConfig {
  color: string;
  emissive: string;
  /** Euler angles for the orbital plane (in radians). */
  tilt: [number, number, number];
  /** Orbit radius. */
  radius: number;
  /** Speed of skills traversing the ring (rad/s). Negative = reverse. */
  speed: number;
  /** Orbit ring thickness (visual only). */
  ringWidth: number;
  /** Phase offset along the ring. */
  phase: number;
}

const CATEGORY_CONFIG: Record<Skill['category'], CategoryConfig> = {
  Backend:  { color: '#6366f1', emissive: '#4338ca', tilt: [0,         0,            0],         radius: 2.2, speed:  0.12, ringWidth: 0.018, phase: 0    },
  Cloud:    { color: '#3b82f6', emissive: '#1e40af', tilt: [Math.PI/4, 0,            Math.PI/6], radius: 3.3, speed: -0.09, ringWidth: 0.018, phase: 0.4  },
  Frontend: { color: '#10b981', emissive: '#047857', tilt: [-Math.PI/4,Math.PI/6,    0],         radius: 4.2, speed:  0.07, ringWidth: 0.018, phase: 1.2  },
  DevOps:   { color: '#f59e0b', emissive: '#b45309', tilt: [Math.PI/2, Math.PI/4,    0],         radius: 5.0, speed: -0.05, ringWidth: 0.018, phase: 2.1  },
};

// Group skills by category, preserving order
const SKILLS_BY_CATEGORY: Record<Skill['category'], Skill[]> = {
  Backend:  skillsData.filter(s => s.category === 'Backend'),
  Cloud:    skillsData.filter(s => s.category === 'Cloud'),
  Frontend: skillsData.filter(s => s.category === 'Frontend'),
  DevOps:   skillsData.filter(s => s.category === 'DevOps'),
};

// === Central core ===
function Core() {
  const coreRef = useRef<THREE.Mesh>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.4;
      coreRef.current.rotation.y = t * 0.55;
      const s = 1 + Math.sin(t * 1.4) * 0.08;
      coreRef.current.scale.setScalar(s);
    }
    if (auraRef.current) {
      const s = 1 + Math.sin(t * 1.2) * 0.18;
      auraRef.current.scale.setScalar(s);
      const mat = auraRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.18 + Math.sin(t * 1.2) * 0.08;
    }
  });

  return (
    <group>
      {/* Aura */}
      <mesh ref={auraRef}>
        <sphereGeometry args={[0.9, 24, 24]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.18} />
      </mesh>
      {/* Faceted core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#a78bfa"
          emissiveIntensity={1.6}
          metalness={0.7}
          roughness={0.2}
          flatShading
        />
      </mesh>
      {/* Inner wireframe shell */}
      <mesh>
        <icosahedronGeometry args={[0.78, 1]} />
        <meshBasicMaterial color="#a78bfa" wireframe transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

// === Orbit ring (a thin glowing torus) ===
function OrbitRing({
  config,
  highlighted,
}: {
  config: CategoryConfig;
  highlighted: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ringRef.current) return;
    const mat = ringRef.current.material as THREE.MeshBasicMaterial;
    const target = highlighted ? 0.85 : 0.22;
    mat.opacity += (target - mat.opacity) * 0.12;
  });

  return (
    <mesh ref={ringRef} rotation={config.tilt}>
      <torusGeometry args={[config.radius, config.ringWidth, 8, 128]} />
      <meshBasicMaterial color={config.color} transparent opacity={0.22} />
    </mesh>
  );
}

// === A single skill crystal that orbits its ring ===
interface CrystalProps {
  skill: Skill;
  config: CategoryConfig;
  /** Index of this skill in its category's group. */
  indexInCategory: number;
  /** Total skills in this category. */
  totalInCategory: number;
  isHovered: boolean;
  isAnyHovered: boolean;
  onHover: (name: string | null) => void;
}

function SkillCrystal({
  skill,
  config,
  indexInCategory,
  totalInCategory,
  isHovered,
  isAnyHovered,
  onHover,
}: CrystalProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(1);

  // Where on the ring this skill sits, in radians around the orbit
  const baseAngle = (indexInCategory / totalInCategory) * Math.PI * 2 + config.phase;

  // Pre-build the inner-rotation matrix for the orbital tilt — applied via parent group rotation
  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    const angle = baseAngle + t * config.speed;

    // Position on the local-XZ orbit (radius * (cos, 0, sin)),
    // then the parent group will tilt the whole orbital plane.
    if (groupRef.current) {
      groupRef.current.position.set(
        config.radius * Math.cos(angle),
        0,
        config.radius * Math.sin(angle),
      );
    }

    if (meshRef.current) {
      // Auto-spin
      meshRef.current.rotation.x = t * 0.9 + indexInCategory;
      meshRef.current.rotation.y = t * 1.3 + indexInCategory * 0.7;

      // Hover scale
      const target = isHovered ? 1.9 : 1;
      scaleRef.current += (target - scaleRef.current) * 0.16;
      meshRef.current.scale.setScalar(scaleRef.current);
    }

    if (haloRef.current) {
      const targetOpacity = isHovered ? 0.55 : 0;
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity += (targetOpacity - mat.opacity) * 0.15;
      const pulse = isHovered ? 1 + Math.sin(t * 5) * 0.12 : 1;
      haloRef.current.scale.setScalar(pulse);
    }

    // Update label visibility based on facing camera
    if (labelRef.current && groupRef.current) {
      const worldPos = new THREE.Vector3();
      groupRef.current.getWorldPosition(worldPos);
      const toCam = camera.position.clone().sub(worldPos).normalize();
      // dot of node's outward direction ~ position vector with camera direction
      const facing = worldPos.clone().normalize().dot(toCam);

      let opacity: number;
      if (isHovered) {
        opacity = 1;
      } else if (isAnyHovered) {
        opacity = 0; // dim other labels when one is selected
      } else {
        // Only show when reasonably facing the camera
        opacity = facing > 0.1 ? Math.min(1, (facing - 0.1) * 2.2) * 0.85 : 0;
      }
      labelRef.current.style.opacity = String(opacity);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Crystal */}
      <mesh
        ref={meshRef}
        onPointerOver={e => { e.stopPropagation(); onHover(skill.name); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = 'auto'; }}
      >
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial
          color={isHovered ? '#ffffff' : config.color}
          emissive={config.emissive}
          emissiveIntensity={isHovered ? 2.2 : 1.1}
          metalness={0.85}
          roughness={0.15}
          flatShading
        />
      </mesh>

      {/* Wireframe shell */}
      <mesh scale={1.4}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshBasicMaterial color={config.color} wireframe transparent opacity={isHovered ? 0.5 : 0.2} />
      </mesh>

      {/* Hover halo (flat ring facing camera-ish via lookAt is overkill — billboard via group is fine) */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshBasicMaterial color={config.color} transparent opacity={0} />
      </mesh>

      {/* Label */}
      <Html center position={[0, 0.45, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
        <div
          ref={labelRef}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: isHovered ? '13px' : '10px',
            fontWeight: isHovered ? 800 : 700,
            letterSpacing: '0.05em',
            color: '#fff',
            background: isHovered ? 'rgba(10,15,30,0.95)' : 'transparent',
            border: isHovered ? `1px solid ${config.color}80` : 'none',
            borderRadius: '8px',
            padding: isHovered ? '6px 10px' : '0',
            whiteSpace: 'nowrap',
            textAlign: 'center',
            textShadow: isHovered ? 'none' : `0 0 8px ${config.color}, 0 0 14px ${config.color}99`,
            boxShadow: isHovered ? `0 0 20px ${config.color}66` : 'none',
            transition: 'opacity 0.15s ease, font-size 0.2s ease, padding 0.2s ease, background 0.2s ease',
            opacity: 0,
          }}
        >
          {skill.name}
          {isHovered && (
            <div style={{
              fontSize: '9px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: config.color,
              marginTop: '3px',
              textTransform: 'uppercase',
            }}>
              {skill.category}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

// === Per-category orbital plane (rotates as a unit so tilt applies) ===
function OrbitalPlane({
  category,
  hoveredSkill,
  onHover,
}: {
  category: Skill['category'];
  hoveredSkill: string | null;
  onHover: (name: string | null) => void;
}) {
  const config = CATEGORY_CONFIG[category];
  const skills = SKILLS_BY_CATEGORY[category];
  const isAnyHovered = hoveredSkill !== null;
  const highlighted = skills.some(s => s.name === hoveredSkill);

  return (
    <group rotation={config.tilt}>
      <OrbitRing config={{ ...config, tilt: [0, 0, 0] }} highlighted={highlighted} />
      {skills.map((skill, i) => (
        <SkillCrystal
          key={skill.name}
          skill={skill}
          config={{ ...config, tilt: [0, 0, 0] }}
          indexInCategory={i}
          totalInCategory={skills.length}
          isHovered={hoveredSkill === skill.name}
          isAnyHovered={isAnyHovered}
          onHover={onHover}
        />
      ))}
    </group>
  );
}

export default function SkillConstellation() {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const isHovering = useRef(false);

  const handleHover = useCallback((name: string | null) => {
    setHoveredSkill(name);
    isHovering.current = name !== null;
  }, []);

  // Slow gentle rotation of the whole atom — pause when hovering for readability
  useFrame(() => {
    if (!groupRef.current) return;
    const speed = isHovering.current ? 0.0002 : 0.0018;
    groupRef.current.rotation.y += speed;
    groupRef.current.rotation.x += speed * 0.25;
  });

  const categories: Skill['category'][] = useMemo(
    () => ['Backend', 'Cloud', 'Frontend', 'DevOps'],
    [],
  );

  return (
    <group ref={groupRef}>
      {/* Soft scene lights so the metallic crystals catch light */}
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 0, 0]} intensity={1.2} color="#a78bfa" distance={12} decay={2} />
      <directionalLight position={[5, 5, 5]} intensity={0.6} />
      <directionalLight position={[-5, -3, -5]} intensity={0.3} color="#6366f1" />

      <Core />

      {categories.map(cat => (
        <OrbitalPlane
          key={cat}
          category={cat}
          hoveredSkill={hoveredSkill}
          onHover={handleHover}
        />
      ))}
    </group>
  );
}
