import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Product, WarehouseZone } from '@/types/inventory';
import { getStockStatus, getStockStatusMeta } from '@/utils/formatters';
import { useIsMobile } from '@/hooks/useMedia';
import { WebGLGuard } from './WebGLGuard';

export interface RackNode {
  rackCode: string;
  zone: WarehouseZone;
  position: [number, number, number];
  products: Product[];
}

interface WarehouseScene3DProps {
  products: Product[];
  selectedZone: WarehouseZone | 'ALL';
  selectedRackCode: string | null;
  onSelectZone: (zone: WarehouseZone) => void;
  onSelectRack: (rack: RackNode) => void;
}

const ZONE_COORDS: Record<WarehouseZone, { center: [number, number, number]; camPos: [number, number, number]; label: string }> = {
  'ZONE-A': { center: [-7.5, 0, -4.5], camPos: [-7.5, 6.2, 5.2], label: 'ZONE A // COMPUTE & HUD' },
  'ZONE-B': { center: [7.5, 0, -4.5], camPos: [7.5, 6.2, 5.2], label: 'ZONE B // OPTICS & RF' },
  'ZONE-C': { center: [-7.5, 0, 5.5], camPos: [-7.5, 6.2, 15.2], label: 'ZONE C // CARBON & MOBILITY' },
  'ZONE-D': { center: [7.5, 0, 5.5], camPos: [7.5, 6.2, 15.2], label: 'ZONE D // POWER & CRYO' },
};

function CameraController({
  selectedZone,
  controlsRef,
}: {
  selectedZone: WarehouseZone | 'ALL';
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const targetPos = useRef(new THREE.Vector3(0, 12, 19));
  const targetLook = useRef(new THREE.Vector3(0, 1.2, 0.5));
  const animating = useRef(false);
  const lastZone = useRef<WarehouseZone | 'ALL'>('ALL');

  if (lastZone.current !== selectedZone) {
    lastZone.current = selectedZone;
    if (selectedZone === 'ALL') {
      targetPos.current.set(0, 12, 19);
      targetLook.current.set(0, 1.2, 0.5);
    } else {
      const cfg = ZONE_COORDS[selectedZone];
      targetPos.current.set(...cfg.camPos);
      targetLook.current.set(cfg.center[0], 1.5, cfg.center[2]);
    }
    animating.current = true;
  }

  useFrame(({ camera }) => {
    if (!animating.current || !controlsRef.current) return;
    camera.position.lerp(targetPos.current, 0.08);
    controlsRef.current.target.lerp(targetLook.current, 0.08);
    controlsRef.current.update();
    if (camera.position.distanceTo(targetPos.current) < 0.12) {
      animating.current = false;
    }
  });

  return null;
}

function StorageRack({
  rack,
  isSelected,
  onSelect,
}: {
  rack: RackNode;
  isSelected: boolean;
  onSelect: (rack: RackNode) => void;
}) {
  const [hovered, setHovered] = useState(false);

  const summary = useMemo(() => {
    let lowCount = 0;
    let outCount = 0;
    let totalUnits = 0;
    rack.products.forEach((p) => {
      totalUnits += p.stockQuantity;
      const st = getStockStatus(p);
      if (st === 'LOW_STOCK') lowCount += 1;
      if (st === 'OUT_OF_STOCK') outCount += 1;
    });
    const alertColor = outCount > 0 ? '#FF3B5C' : lowCount > 0 ? '#FFB800' : '#B6FF00';
    return { totalUnits, lowCount, outCount, alertColor };
  }, [rack.products]);

  const tiers = [0.65, 1.85, 3.05];

  return (
    <group
      position={rack.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(rack);
      }}
    >
      {/* Metallic vertical uprights */}
      {[-1.35, 1.35].map((x) =>
        [-0.55, 0.55].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 2.0, z]} castShadow>
            <boxGeometry args={[0.1, 4.0, 0.1]} />
            <meshStandardMaterial
              color={isSelected || hovered ? '#C0C0C0' : '#272F27'}
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
        ))
      )}

      {/* Shelves & Product Boxes */}
      {tiers.map((y, tierIdx) => (
        <group key={y} position={[0, y, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[2.85, 0.08, 1.2]} />
            <meshStandardMaterial color="#181F18" metalness={0.85} roughness={0.3} />
          </mesh>

          {rack.products.slice(tierIdx * 2, tierIdx * 2 + 2).map((prod, boxIdx) => {
            const st = getStockStatus(prod);
            const meta = getStockStatusMeta(st);
            const boxX = boxIdx === 0 ? -0.68 : 0.68;
            return (
              <group key={prod.id} position={[boxX, 0.42, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.92, 0.68, 0.85]} />
                  <meshStandardMaterial
                    color={st === 'OUT_OF_STOCK' ? '#1c1013' : '#111712'}
                    metalness={0.65}
                    roughness={0.35}
                  />
                </mesh>
                {/* Neon status strip */}
                <mesh position={[0, 0.24, 0.43]}>
                  <boxGeometry args={[0.72, 0.08, 0.02]} />
                  <meshStandardMaterial
                    color={meta.hex}
                    emissive={meta.hex}
                    emissiveIntensity={hovered || isSelected ? 2.4 : 1.4}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* Top LED beacon bar */}
      <mesh position={[0, 4.05, 0]}>
        <boxGeometry args={[2.85, 0.07, 0.16]} />
        <meshStandardMaterial
          color={isSelected || hovered ? '#B6FF00' : summary.alertColor}
          emissive={isSelected || hovered ? '#B6FF00' : summary.alertColor}
          emissiveIntensity={isSelected || hovered ? 2.6 : 1.2}
        />
      </mesh>

      {/* Floating telemetry badge on hover or selection */}
      {(hovered || isSelected) && (
        <Html position={[0, 4.65, 0]} center distanceFactor={14}>
          <div className="pointer-events-none whitespace-nowrap rounded-lg border border-[#B6FF00]/50 bg-[#050505]/95 px-3 py-1.5 shadow-[0_0_24px_rgba(182,255,0,0.3)] backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: summary.alertColor }}
              />
              <span className="font-mono text-[11px] font-bold text-[#F5F5F5]">
                RACK {rack.rackCode}
              </span>
              <span className="font-mono text-[10px] text-[#B6FF00]">
                {summary.totalUnits} u
              </span>
            </div>
            {(summary.lowCount > 0 || summary.outCount > 0) && (
              <p className="mt-0.5 font-mono text-[9px] text-[#FFB800]">
                {summary.outCount > 0 ? `${summary.outCount} OUT` : ''}{' '}
                {summary.lowCount > 0 ? `${summary.lowCount} LOW` : ''}
              </p>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

function WarehouseArchitecture({
  zones,
  selectedZone,
  onSelectZone,
}: {
  zones: WarehouseZone[];
  selectedZone: WarehouseZone | 'ALL';
  onSelectZone: (zone: WarehouseZone) => void;
}) {
  return (
    <group>
      {/* Reflective Industrial Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} receiveShadow>
        <planeGeometry args={[36, 28]} />
        <meshStandardMaterial color="#060807" metalness={0.82} roughness={0.28} />
      </mesh>
      <gridHelper args={[36, 36, '#1f3314', '#0d140d']} position={[0, 0.01, 0.5]} />

      {/* Center aisle neon guide tracks */}
      <mesh position={[0, 0.02, 0.5]}>
        <boxGeometry args={[0.12, 0.02, 24]} />
        <meshStandardMaterial color="#B6FF00" emissive="#B6FF00" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 0.02, 0.5]}>
        <boxGeometry args={[28, 0.02, 0.12]} />
        <meshStandardMaterial color="#00A86B" emissive="#00A86B" emissiveIntensity={1.2} />
      </mesh>

      {/* Perimeter structural steel columns */}
      {[-14, 0, 14].map((x) =>
        [-11, 12].map((z) => (
          <mesh key={`col-${x}-${z}`} position={[x, 4.2, z]}>
            <boxGeometry args={[0.4, 8.4, 0.4]} />
            <meshStandardMaterial color="#181d18" metalness={0.9} roughness={0.25} />
          </mesh>
        ))
      )}

      {/* Overhead gantry light beams */}
      {[-5, 5].map((z) => (
        <group key={`gantry-${z}`} position={[0, 7.6, z]}>
          <mesh>
            <boxGeometry args={[28, 0.25, 0.35]} />
            <meshStandardMaterial color="#121612" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <boxGeometry args={[24, 0.05, 0.12]} />
            <meshStandardMaterial color="#B6FF00" emissive="#B6FF00" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}

      {/* Zone floor pads */}
      {zones.map((zone) => {
        const cfg = ZONE_COORDS[zone];
        const active = selectedZone === zone;
        return (
          <group key={zone} position={[cfg.center[0], 0.02, cfg.center[2]]}>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone(zone);
              }}
            >
              <planeGeometry args={[11.2, 8.2]} />
              <meshStandardMaterial
                color={active ? '#122210' : '#090d0a'}
                metalness={0.7}
                roughness={0.4}
              />
            </mesh>
            <Html position={[0, 0.15, 4.4]} center distanceFactor={20}>
              <button
                type="button"
                onClick={() => onSelectZone(zone)}
                className={`whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.18em] transition border ${
                  active
                    ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] font-bold shadow-[0_0_20px_rgba(182,255,0,0.5)]'
                    : 'bg-[#050505]/85 text-[#C0C0C0] border-white/15 hover:border-[#B6FF00]/50 hover:text-[#B6FF00]'
                }`}
              >
                {cfg.label}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export const WarehouseScene3D: React.FC<WarehouseScene3DProps> = ({
  products,
  selectedZone,
  selectedRackCode,
  onSelectZone,
  onSelectRack,
}) => {
  const isMobile = useIsMobile(768);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const racks = useMemo<RackNode[]>(() => {
    const zones: WarehouseZone[] = ['ZONE-A', 'ZONE-B', 'ZONE-C', 'ZONE-D'];
    const result: RackNode[] = [];

    zones.forEach((zone) => {
      const zoneProducts = products.filter((p) => p.warehouse === zone);
      const center = ZONE_COORDS[zone].center;
      const rackOffsets: [number, number][] = [
        [-3.4, -2.0],
        [0, -2.0],
        [3.4, -2.0],
        [-3.4, 1.8],
        [0, 1.8],
        [3.4, 1.8],
      ];

      // Group products into up to 6 racks per zone by rack prefix or evenly
      const byRackMap = new Map<string, Product[]>();
      zoneProducts.forEach((p) => {
        const list = byRackMap.get(p.rackCode) ?? [];
        list.push(p);
        byRackMap.set(p.rackCode, list);
      });

      const rackEntries = Array.from(byRackMap.entries());
      // Ensure at least 4 visual racks per zone using rack codes like A1-01..A3-04
      rackOffsets.forEach(([ox, oz], idx) => {
        const entry = rackEntries[idx];
        const fallbackCode = `${zone.slice(-1)}${Math.floor(idx / 3) + 1}-0${(idx % 3) + 1}`;
        result.push({
          rackCode: entry ? entry[0] : fallbackCode,
          zone,
          position: [center[0] + ox, 0, center[2] + oz],
          products: entry ? entry[1] : [],
        });
      });

      // If any zone has more than 6 unique rack codes, attach extra products onto the last rack of that zone
      if (rackEntries.length > 6) {
        const lastZoneRack = result[result.length - 1];
        rackEntries.slice(6).forEach(([, extra]) => {
          lastZoneRack.products = [...lastZoneRack.products, ...extra];
        });
      }
    });

    return result;
  }, [products]);

  return (
    <WebGLGuard>
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.2] : [1, 1.75]}
        camera={{ position: [0, 12, 19], fov: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#050505']} />
        <fog attach="fog" args={['#050505', 16, 46]} />

        <ambientLight intensity={0.45} />
        <directionalLight position={[10, 18, 12]} intensity={1.35} castShadow={!isMobile} color="#f5fff0" />
        <pointLight position={[-8, 6, -4]} intensity={22} color="#B6FF00" distance={22} />
        <pointLight position={[8, 6, 6]} intensity={20} color="#00A86B" distance={22} />

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.07}
          maxPolarAngle={Math.PI / 2.12}
          minDistance={5}
          maxDistance={30}
        />

        <CameraController selectedZone={selectedZone} controlsRef={controlsRef} />

        <WarehouseArchitecture
          zones={['ZONE-A', 'ZONE-B', 'ZONE-C', 'ZONE-D']}
          selectedZone={selectedZone}
          onSelectZone={onSelectZone}
        />

        {racks.map((rack) => (
          <StorageRack
            key={`${rack.zone}-${rack.rackCode}`}
            rack={rack}
            isSelected={selectedRackCode === rack.rackCode}
            onSelect={onSelectRack}
          />
        ))}

        <Sparkles
          count={isMobile ? 35 : 85}
          scale={[28, 7, 22]}
          size={2}
          speed={0.25}
          color="#B6FF00"
          opacity={0.45}
        />
      </Canvas>
    </WebGLGuard>
  );
};
