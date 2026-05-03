import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

function DriftingShape({
  position,
  geometry,
  color,
  speed = 1,
  scale = 1,
}: {
  position: [number, number, number];
  geometry: 'icosahedron' | 'torus' | 'octahedron' | 'torusKnot' | 'box';
  color: string;
  speed?: number;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.x = t * 0.15 * speed;
    meshRef.current.rotation.y = t * 0.2 * speed;
    meshRef.current.rotation.z = t * 0.08 * speed;
  });

  const geo = useMemo(() => {
    switch (geometry) {
      case 'icosahedron': return <icosahedronGeometry args={[1, 0]} />;
      case 'torus':       return <torusGeometry args={[0.7, 0.22, 16, 60]} />;
      case 'octahedron':  return <octahedronGeometry args={[1, 0]} />;
      case 'torusKnot':   return <torusKnotGeometry args={[0.6, 0.18, 80, 12]} />;
      case 'box':         return <boxGeometry args={[1.2, 1.2, 1.2]} />;
    }
  }, [geometry]);

  return (
    <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.8} floatingRange={[-0.4, 0.4]}>
      <mesh ref={meshRef} position={position} scale={scale}>
        {geo}
        <meshStandardMaterial
          color={color}
          metalness={0.6}
          roughness={0.25}
          emissive={color}
          emissiveIntensity={0.25}
          flatShading
          transparent
          opacity={0.7}
        />
      </mesh>
    </Float>
  );
}

function ScrollCamera() {
  useFrame(({ camera }) => {
    const scrollY = window.scrollY;
    const max = Math.max(1, document.body.scrollHeight - window.innerHeight);
    const progress = Math.min(1, scrollY / max);
    // Gentle camera pan as user scrolls
    const targetX = (progress - 0.5) * 4;
    const targetY = -progress * 3;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function FloatingBackdrop() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        opacity: 0.55,
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 14], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[8, 10, 5]} intensity={0.7} color="#a78bfa" />
        <directionalLight position={[-8, -6, 4]} intensity={0.4} color="#10b981" />
        <pointLight position={[0, 0, 8]} intensity={0.6} color="#6366f1" />

        <ScrollCamera />

        {/* Distributed across vertical space */}
        <DriftingShape position={[-7,  4, -3]} geometry="icosahedron" color="#6366f1" speed={0.8} scale={1.2} />
        <DriftingShape position={[ 7,  3, -5]} geometry="torus"       color="#10b981" speed={1.2} scale={1.0} />
        <DriftingShape position={[-5, -2, -4]} geometry="octahedron"  color="#8b5cf6" speed={1.0} scale={0.9} />
        <DriftingShape position={[ 6, -3, -2]} geometry="torusKnot"   color="#f59e0b" speed={0.9} scale={0.8} />
        <DriftingShape position={[ 0,  6, -6]} geometry="icosahedron" color="#ec4899" speed={0.7} scale={0.7} />
        <DriftingShape position={[-8,  0, -7]} geometry="box"         color="#14b8a6" speed={1.1} scale={0.6} />
        <DriftingShape position={[ 8, -1, -8]} geometry="torus"       color="#a78bfa" speed={0.85} scale={0.9} />
        <DriftingShape position={[ 0, -5, -4]} geometry="torusKnot"   color="#3b82f6" speed={1.0} scale={1.0} />
        <DriftingShape position={[-3,  2, -8]} geometry="octahedron"  color="#22d3ee" speed={0.9} scale={0.7} />
        <DriftingShape position={[ 4,  5, -9]} geometry="icosahedron" color="#f43f5e" speed={1.15} scale={0.55} />
      </Canvas>
    </div>
  );
}
