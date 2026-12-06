import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useIsMobile } from '@/hooks/useMedia';
import { WebGLGuard } from './WebGLGuard';

function FloatingCrate({
  position,
  scale,
  speed,
  accent,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  speed: number;
  accent: string;
}) {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.18 * speed;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4 * speed) * 0.08;
  });

  return (
    <Float speed={speed * 1.4} rotationIntensity={0.25} floatIntensity={0.6}>
      <group ref={meshRef} position={position} scale={scale}>
        <mesh castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#121712" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh scale={[1.015, 0.06, 1.015]} position={[0, 0.35, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
        </mesh>
        <mesh scale={[1.015, 0.04, 1.015]} position={[0, -0.35, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#C0C0C0" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>
    </Float>
  );
}

function WarehouseBayStructure() {
  const racks = useMemo(() => [-5.5, -2.8, 2.8, 5.5], []);
  return (
    <group position={[0, -1.6, -4]}>
      {/* Metallic floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#050706" metalness={0.8} roughness={0.35} />
      </mesh>
      <gridHelper args={[32, 32, '#B6FF00', '#132015']} position={[0, -1.49, 0]} />

      {/* Industrial aisle racks */}
      {racks.map((x, idx) => (
        <group key={x} position={[x, 0.8, -2 - (idx % 2) * 2]}>
          <mesh>
            <boxGeometry args={[0.14, 4.8, 6]} />
            <meshStandardMaterial color="#1d241d" metalness={0.9} roughness={0.25} />
          </mesh>
          {[-1.2, 0.2, 1.6].map((y) => (
            <group key={y} position={[0, y, 0]}>
              <mesh>
                <boxGeometry args={[1.1, 0.08, 6]} />
                <meshStandardMaterial color="#272e27" metalness={0.85} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.35, -1.5]}>
                <boxGeometry args={[0.8, 0.55, 1.1]} />
                <meshStandardMaterial color="#101510" metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.35, 1.2]}>
                <boxGeometry args={[0.8, 0.55, 1.1]} />
                <meshStandardMaterial color="#0f1812" metalness={0.7} roughness={0.35} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 2.45, 0]}>
            <boxGeometry args={[0.12, 0.06, 6]} />
            <meshStandardMaterial color="#B6FF00" emissive="#B6FF00" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CameraRig() {
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const targetX = state.pointer.x * 0.9 + Math.sin(t * 0.25) * 0.4;
    const targetY = 0.8 + state.pointer.y * 0.45;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.04);
    state.camera.lookAt(0, 0.2, -3);
  });
  return null;
}

export const LoginScene3D: React.FC = () => {
  const isMobile = useIsMobile(768);

  return (
    <WebGLGuard>
      <div className="relative h-full w-full bg-[#050505]">
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0.8, 6.2], fov: 46 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#050505']} />
          <fog attach="fog" args={['#050505', 6, 22]} />

          <ambientLight intensity={0.35} />
          <pointLight position={[0, 4, 2]} intensity={32} color="#B6FF00" distance={18} />
          <pointLight position={[-5, 2, -2]} intensity={20} color="#00A86B" distance={16} />
          <pointLight position={[5, 3, -3]} intensity={18} color="#C0C0C0" distance={15} />

          <CameraRig />
          <WarehouseBayStructure />

          <FloatingCrate position={[-1.8, 0.9, 1.1]} scale={[1.05, 0.78, 1.05]} speed={1.1} accent="#B6FF00" />
          <FloatingCrate position={[1.9, 1.3, 0.4]} scale={[0.9, 0.9, 0.9]} speed={0.85} accent="#00A86B" />
          <FloatingCrate position={[0.2, -0.35, 1.8]} scale={[0.72, 0.72, 0.72]} speed={1.3} accent="#B6FF00" />
          {!isMobile && (
            <FloatingCrate position={[-2.9, -0.4, -0.6]} scale={[0.8, 0.65, 0.8]} speed={0.95} accent="#00A86B" />
          )}

          <Sparkles
            count={isMobile ? 40 : 95}
            scale={[14, 7, 10]}
            size={isMobile ? 2 : 2.6}
            speed={0.35}
            color="#B6FF00"
            opacity={0.55}
          />
        </Canvas>
      </div>
    </WebGLGuard>
  );
};
