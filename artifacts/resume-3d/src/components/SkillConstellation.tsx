import { useRef, useMemo, useState, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line, Html } from '@react-three/drei';
import * as THREE from 'three';

const skillsData = [
  { name: 'Node.js',      category: 'Backend',  color: '#6366f1' },
  { name: 'Python',       category: 'Backend',  color: '#6366f1' },
  { name: 'NestJS',       category: 'Backend',  color: '#6366f1' },
  { name: 'Django',       category: 'Backend',  color: '#6366f1' },
  { name: 'Express',      category: 'Backend',  color: '#6366f1' },
  { name: 'AWS',          category: 'Cloud',    color: '#3b82f6' },
  { name: 'Azure',        category: 'Cloud',    color: '#3b82f6' },
  { name: 'PostgreSQL',   category: 'Cloud',    color: '#3b82f6' },
  { name: 'MongoDB',      category: 'Cloud',    color: '#3b82f6' },
  { name: 'Redis',        category: 'Cloud',    color: '#3b82f6' },
  { name: 'Docker',       category: 'Cloud',    color: '#3b82f6' },
  { name: 'React',        category: 'Frontend', color: '#10b981' },
  { name: 'Angular',      category: 'Frontend', color: '#10b981' },
  { name: 'TypeScript',   category: 'Frontend', color: '#10b981' },
  { name: 'HTML5/CSS3',   category: 'Frontend', color: '#10b981' },
  { name: 'CI/CD',        category: 'DevOps',   color: '#f59e0b' },
  { name: 'Git',          category: 'DevOps',   color: '#f59e0b' },
  { name: 'JIRA',         category: 'DevOps',   color: '#f59e0b' },
  { name: 'Microservices',category: 'DevOps',   color: '#f59e0b' },
];

interface NodeProps {
  position: THREE.Vector3;
  name: string;
  color: string;
  category: string;
  isHovered: boolean;
  onHover: (name: string | null) => void;
}

function SkillNode({ position, name, color, category, isHovered, onHover }: NodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const scaleRef = useRef(1);
  const { camera } = useThree();

  // Calculate if this node faces the camera (dot product)
  const facingRef = useRef(1);

  useFrame(() => {
    if (!meshRef.current) return;

    // World position of this node
    const worldPos = new THREE.Vector3();
    meshRef.current.getWorldPosition(worldPos);

    // Dot product with camera direction — positive means facing camera
    const toCam = camera.position.clone().sub(worldPos).normalize();
    facingRef.current = worldPos.clone().normalize().dot(toCam);

    // Scale animation
    const target = isHovered ? 1.9 : 1;
    scaleRef.current += (target - scaleRef.current) * 0.14;
    meshRef.current.scale.setScalar(scaleRef.current);

    // Pulse rings on hover
    if (ring1Ref.current) {
      if (isHovered) {
        const t = Date.now() * 0.006;
        const p = 1 + Math.sin(t) * 0.18;
        ring1Ref.current.scale.setScalar(p * 2.4);
        (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity =
          0.35 + Math.sin(t) * 0.2;
      } else {
        ring1Ref.current.scale.setScalar(0.001);
        (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity = 0;
      }
    }
    if (ring2Ref.current) {
      if (isHovered) {
        const t = Date.now() * 0.003 + 1.5;
        const p = 1 + Math.sin(t) * 0.1;
        ring2Ref.current.scale.setScalar(p * 3.8);
        (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity =
          0.12 + Math.sin(t) * 0.07;
      } else {
        ring2Ref.current.scale.setScalar(0.001);
        (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity = 0;
      }
    }

    // Dim sphere when facing away from camera
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    const facing = facingRef.current;
    const targetOpacity = isHovered ? 1 : (facing > 0 ? 0.85 : 0.25);
    mat.opacity += (targetOpacity - mat.opacity) * 0.1;
  });

  return (
    <group
      position={position}
      onPointerOver={e => { e.stopPropagation(); onHover(name); }}
      onPointerOut={() => onHover(null)}
    >
      {/* Core sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshBasicMaterial color={isHovered ? '#ffffff' : color} transparent opacity={0.85} />
      </mesh>

      {/* Wireframe shell */}
      <mesh scale={1.3}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isHovered ? 0.5 : 0.15}
          wireframe
        />
      </mesh>

      {/* Pulse ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
        <ringGeometry args={[0.22, 0.28, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Pulse ring 2 */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
        <ringGeometry args={[0.22, 0.26, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* HTML tooltip — only when hovered, always camera-facing */}
      {isHovered && (
        <Html
          center
          position={[0, 0.72, 0]}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[100, 0]}
        >
          <div
            style={{
              background: 'rgba(10,15,30,0.92)',
              border: `1px solid ${color}60`,
              borderRadius: '10px',
              padding: '8px 14px',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              boxShadow: `0 0 20px ${color}44`,
              backdropFilter: 'blur(8px)',
            }}
          >
            <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>
              {name}
            </div>
            <div style={{ color: color, fontWeight: 600, fontSize: '10px', fontFamily: 'Inter, sans-serif', letterSpacing: '0.08em', marginTop: '2px', textTransform: 'uppercase' }}>
              {category}
            </div>
          </div>
        </Html>
      )}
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

  const nodes = useMemo(() => {
    return skillsData.map((skill, i) => {
      const phi = Math.acos(-1 + (2 * i) / skillsData.length);
      const theta = Math.sqrt(skillsData.length * Math.PI) * phi;
      const r = 3.6;
      return {
        ...skill,
        position: new THREE.Vector3(
          r * Math.cos(theta) * Math.sin(phi),
          r * Math.sin(theta) * Math.sin(phi),
          r * Math.cos(phi),
        ),
      };
    });
  }, []);

  const lines = useMemo(() => {
    const out: { start: THREE.Vector3; end: THREE.Vector3; color: string }[] = [];
    const categories = [...new Set(nodes.map(n => n.category))];
    categories.forEach(cat => {
      const catNodes = nodes.filter(n => n.category === cat);
      for (let i = 0; i < catNodes.length; i++) {
        for (let j = i + 1; j < catNodes.length; j++) {
          if (catNodes[i].position.distanceTo(catNodes[j].position) < 5) {
            out.push({ start: catNodes[i].position, end: catNodes[j].position, color: catNodes[i].color });
          }
        }
      }
    });
    return out;
  }, [nodes]);

  useFrame(() => {
    if (!groupRef.current) return;
    const speed = isHovering.current ? 0.00015 : 0.0012;
    groupRef.current.rotation.y += speed;
    groupRef.current.rotation.x += speed * 0.4;
  });

  const hoveredNode = hoveredSkill ? nodes.find(n => n.name === hoveredSkill) : null;

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => {
        const connectedToHovered = hoveredNode && (
          line.start.distanceTo(hoveredNode.position) < 0.01 ||
          line.end.distanceTo(hoveredNode.position) < 0.01
        );
        return (
          <Line
            key={i}
            points={[line.start, line.end]}
            color={line.color}
            lineWidth={connectedToHovered ? 2 : 1}
            transparent
            opacity={connectedToHovered ? 0.75 : hoveredSkill ? 0.06 : 0.2}
          />
        );
      })}

      {nodes.map((node, i) => (
        <SkillNode
          key={i}
          {...node}
          isHovered={hoveredSkill === node.name}
          onHover={handleHover}
        />
      ))}
    </group>
  );
}
