import { useRef, useMemo, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Line } from '@react-three/drei';
import * as THREE from 'three';

const skillsData = [
  { name: 'Node.js', category: 'Backend', color: '#6366f1' },
  { name: 'Python', category: 'Backend', color: '#6366f1' },
  { name: 'NestJS', category: 'Backend', color: '#6366f1' },
  { name: 'Django', category: 'Backend', color: '#6366f1' },
  { name: 'Express', category: 'Backend', color: '#6366f1' },
  { name: 'AWS', category: 'Cloud', color: '#3b82f6' },
  { name: 'Azure', category: 'Cloud', color: '#3b82f6' },
  { name: 'PostgreSQL', category: 'Cloud', color: '#3b82f6' },
  { name: 'MongoDB', category: 'Cloud', color: '#3b82f6' },
  { name: 'Redis', category: 'Cloud', color: '#3b82f6' },
  { name: 'Docker', category: 'Cloud', color: '#3b82f6' },
  { name: 'React', category: 'Frontend', color: '#10b981' },
  { name: 'Angular', category: 'Frontend', color: '#10b981' },
  { name: 'TypeScript', category: 'Frontend', color: '#10b981' },
  { name: 'HTML5/CSS3', category: 'Frontend', color: '#10b981' },
  { name: 'CI/CD', category: 'DevOps', color: '#f59e0b' },
  { name: 'Git', category: 'DevOps', color: '#f59e0b' },
  { name: 'JIRA', category: 'DevOps', color: '#f59e0b' },
  { name: 'Microservices', category: 'DevOps', color: '#f59e0b' },
];

interface SkillNodeProps {
  position: THREE.Vector3;
  name: string;
  color: string;
  category: string;
  isHovered: boolean;
  onHover: (name: string | null) => void;
}

function SkillNode({ position, name, color, isHovered, onHover }: SkillNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const targetScale = useRef(1);
  const currentScale = useRef(1);

  useFrame((state) => {
    if (!meshRef.current) return;
    targetScale.current = isHovered ? 1.8 : 1;
    currentScale.current += (targetScale.current - currentScale.current) * 0.12;
    meshRef.current.scale.setScalar(currentScale.current);

    if (isHovered) {
      if (ringRef.current) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 6) * 0.15;
        ringRef.current.scale.setScalar(pulse * 2.2);
        (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
          0.4 + Math.sin(state.clock.elapsedTime * 6) * 0.2;
      }
      if (outerRingRef.current) {
        const pulse2 = 1 + Math.sin(state.clock.elapsedTime * 3 + 1) * 0.1;
        outerRingRef.current.scale.setScalar(pulse2 * 3.5);
        (outerRingRef.current.material as THREE.MeshBasicMaterial).opacity =
          0.15 + Math.sin(state.clock.elapsedTime * 3) * 0.08;
      }
    } else {
      if (ringRef.current) ringRef.current.scale.setScalar(0);
      if (outerRingRef.current) outerRingRef.current.scale.setScalar(0);
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => { e.stopPropagation(); onHover(name); }}
      onPointerOut={() => onHover(null)}
    >
      {/* Inner glow sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshBasicMaterial
          color={isHovered ? '#ffffff' : color}
          transparent
          opacity={isHovered ? 1 : 0.85}
        />
      </mesh>

      {/* Wireframe outer */}
      <mesh scale={isHovered ? 1.4 : 1.25}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={isHovered ? 0.5 : 0.2} wireframe />
      </mesh>

      {/* Pulsing ring 1 (flat disk) */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} scale={0}>
        <ringGeometry args={[0.22, 0.28, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Pulsing ring 2 (larger, dimmer) */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]} scale={0}>
        <ringGeometry args={[0.22, 0.26, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Label */}
      <Text
        position={[0, isHovered ? -0.58 : -0.45, 0]}
        fontSize={isHovered ? 0.32 : 0.22}
        color={isHovered ? '#ffffff' : '#cccccc'}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.025}
        outlineColor="#0a0f1e"
      >
        {name}
      </Text>

      {/* Category label on hover */}
      {isHovered && (
        <Text
          position={[0, 0.52, 0]}
          fontSize={0.18}
          color={color}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#0a0f1e"
        >
          {'● ' + skillsData.find(s => s.name === name)?.category}
        </Text>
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
      const radius = 3.6;
      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);
      return { ...skill, position: new THREE.Vector3(x, y, z) };
    });
  }, []);

  const lines = useMemo(() => {
    const connections: { start: THREE.Vector3; end: THREE.Vector3; color: string }[] = [];
    const categories = [...new Set(nodes.map(n => n.category))];
    categories.forEach(cat => {
      const catNodes = nodes.filter(n => n.category === cat);
      for (let i = 0; i < catNodes.length; i++) {
        for (let j = i + 1; j < catNodes.length; j++) {
          if (catNodes[i].position.distanceTo(catNodes[j].position) < 5) {
            connections.push({
              start: catNodes[i].position,
              end: catNodes[j].position,
              color: catNodes[i].color,
            });
          }
        }
      }
    });
    return connections;
  }, [nodes]);

  useFrame(() => {
    if (groupRef.current) {
      // Slow down rotation on hover
      const speed = isHovering.current ? 0.0002 : 0.0012;
      groupRef.current.rotation.y += speed;
      groupRef.current.rotation.x += speed * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => {
        const isConnectedToHovered =
          hoveredSkill &&
          nodes.find(n => n.name === hoveredSkill)?.position &&
          (line.start.distanceTo(nodes.find(n => n.name === hoveredSkill)!.position) < 0.01 ||
            line.end.distanceTo(nodes.find(n => n.name === hoveredSkill)!.position) < 0.01);
        return (
          <Line
            key={`line-${i}`}
            points={[line.start, line.end]}
            color={line.color}
            lineWidth={isConnectedToHovered ? 2 : 1}
            transparent
            opacity={isConnectedToHovered ? 0.7 : hoveredSkill ? 0.08 : 0.2}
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
