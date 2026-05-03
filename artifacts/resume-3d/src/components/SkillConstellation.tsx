import { useRef, useMemo } from 'react';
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

function SkillNode({ position, name, color }: { position: THREE.Vector3, name: string, color: string }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </mesh>
      <mesh scale={1.2}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} wireframe />
      </mesh>
      <Text
        position={[0, -0.4, 0]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#0a0f1e"
      >
        {name}
      </Text>
    </group>
  );
}

export default function SkillConstellation() {
  const groupRef = useRef<THREE.Group>(null);

  // Generate random positions on a sphere surface for nodes
  const nodes = useMemo(() => {
    return skillsData.map((skill, i) => {
      const phi = Math.acos(-1 + (2 * i) / skillsData.length);
      const theta = Math.sqrt(skillsData.length * Math.PI) * phi;
      const radius = 4;
      
      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      return {
        ...skill,
        position: new THREE.Vector3(x, y, z)
      };
    });
  }, []);

  // Generate connections between nodes of same category
  const lines = useMemo(() => {
    const connections: { start: THREE.Vector3, end: THREE.Vector3, color: string }[] = [];
    
    // Connect within categories
    const categories = [...new Set(nodes.map(n => n.category))];
    
    categories.forEach(cat => {
      const catNodes = nodes.filter(n => n.category === cat);
      for (let i = 0; i < catNodes.length; i++) {
        for (let j = i + 1; j < catNodes.length; j++) {
          // Only connect if reasonably close to avoid messy spaghetti
          if (catNodes[i].position.distanceTo(catNodes[j].position) < 5) {
            connections.push({
              start: catNodes[i].position,
              end: catNodes[j].position,
              color: catNodes[i].color
            });
          }
        }
      }
    });

    return connections;
  }, [nodes]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
      groupRef.current.rotation.x += 0.0005;
    }
  });

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => (
        <Line
          key={`line-${i}`}
          points={[line.start, line.end]}
          color={line.color}
          lineWidth={1}
          transparent
          opacity={0.2}
        />
      ))}
      {nodes.map((node, i) => (
        <SkillNode key={i} {...node} />
      ))}
    </group>
  );
}
