import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import { Foliage } from './Foliage';
import { InstancedOrnaments } from './InstancedOrnaments';
import { TopStar } from './Ornaments';
import { TreeConfig } from '../types';

interface ArixTreeProps {
  config: TreeConfig;
}

export const ArixTree: React.FC<ArixTreeProps> = ({ config }) => {
  const groupRef = useRef<Group>(null);
  const trunkRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Rotate the whole system slowly
      groupRef.current.rotation.y += delta * config.rotationSpeed;
    }
    
    // Scale trunk based on state
    if (trunkRef.current) {
        const targetScale = config.isScattered ? 0 : 1;
        trunkRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), delta * 3);
    }
  });

  // Define tree levels structure for generation logic
  const levels = useMemo(() => [
    { y: -2, radius: 2.5, height: 2.5 },
    { y: -0.5, radius: 2.0, height: 2.2 },
    { y: 1.0, radius: 1.5, height: 2.0 },
    { y: 2.2, radius: 1.0, height: 1.8 },
    { y: 3.2, radius: 0.5, height: 1.5 },
  ], []);

  return (
    <group ref={groupRef} position={[0, -1.5, 0]}>
      {/* Trunk - Fades/Scales out when scattered */}
      <group ref={trunkRef}>
        <mesh position={[0, -2.5, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.8, 2, 16]} />
            <meshStandardMaterial color="#3e2723" roughness={0.9} />
        </mesh>
      </group>

      {/* New Particle Foliage System */}
      <Foliage config={config} layers={levels} />

      {/* New Instanced Ornament System (Gifts, Baubles, Lights) */}
      <InstancedOrnaments config={config} layers={levels} />

      {/* Top Star */}
      <TopStar color={config.lightColor} isScattered={config.isScattered} />
    </group>
  );
};
