import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars, Float } from '@react-three/drei';
import * as THREE from 'three';

function WireframeShape({ position, scale, geometry, speed }: { position: [number, number, number], scale: number, geometry: any, speed: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += 0.002 * speed;
    meshRef.current.rotation.y += 0.003 * speed;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <primitive object={geometry} attach="geometry" />
        <meshBasicMaterial color="#6366f1" wireframe transparent opacity={0.15} />
      </mesh>
    </Float>
  );
}

function ParallaxGroup({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const { mouse } = useThree();

  useFrame(() => {
    if (!groupRef.current) return;
    // Subtle parallax effect
    const targetX = (mouse.x * 2);
    const targetY = (mouse.y * 2);
    
    groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.05;
    groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.05;
  });

  return <group ref={groupRef}>{children}</group>;
}

export default function HeroScene() {
  const icosahedron = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const octahedron = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const tetrahedron = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);

  return (
    <>
      <color attach="background" args={['#0a0f1e']} />
      <ambientLight intensity={0.5} />
      <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
      
      <ParallaxGroup>
        <WireframeShape position={[-4, 2, -5]} scale={2.5} geometry={icosahedron} speed={1} />
        <WireframeShape position={[5, -1, -8]} scale={3} geometry={octahedron} speed={0.8} />
        <WireframeShape position={[-2, -3, -4]} scale={1.5} geometry={tetrahedron} speed={1.2} />
        <WireframeShape position={[6, 3, -6]} scale={2} geometry={icosahedron} speed={0.9} />
      </ParallaxGroup>
    </>
  );
}
