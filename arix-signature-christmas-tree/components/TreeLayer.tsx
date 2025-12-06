import React, { useMemo } from 'react';
import { EmeraldMaterial } from './TreeMaterials';
import * as THREE from 'three';

// Locally defined Bauble since it was removed from Ornaments
const Bauble: React.FC<{ position: [number, number, number]; scale: number; color: string }> = ({ position, scale, color }) => (
  <mesh position={position} scale={scale} castShadow>
    <sphereGeometry args={[0.25, 16, 16]} />
    <meshStandardMaterial color={color} metalness={1} roughness={0.2} />
  </mesh>
);

interface TreeLayerProps {
  position: [number, number, number];
  scale: number;
  radius: number;
  height: number;
  ornamentColor: string;
}

export const TreeLayer: React.FC<TreeLayerProps> = ({ 
  position, 
  scale, 
  radius, 
  height,
  ornamentColor 
}) => {
  
  // Generate ornament positions spirally
  const ornaments = useMemo(() => {
    const items = [];
    const count = Math.floor(radius * 8); // More ornaments on wider layers
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (position[1]); // Offset angle by height for swirl effect
      const r = radius * 0.9; // Place slightly inside the edge
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = -height * 0.4 + (Math.random() * height * 0.5); // Random height within layer
      items.push({ pos: [x, y, z] as [number, number, number], scale: 0.8 + Math.random() * 0.5 });
    }
    return items;
  }, [radius, height, position]);

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Main Foliage Cone */}
      <mesh receiveShadow castShadow position={[0, 0, 0]}>
        <coneGeometry args={[radius, height, 32]} />
        <EmeraldMaterial />
      </mesh>
      
      {/* Secondary Inner Cone for density */}
      <mesh receiveShadow position={[0, -0.2, 0]} rotation={[0, 0.5, 0]}>
        <coneGeometry args={[radius * 0.95, height, 32]} />
        <EmeraldMaterial />
      </mesh>

      {/* Ornaments for this layer */}
      {ornaments.map((orn, idx) => (
        <Bauble 
            key={idx} 
            position={orn.pos} 
            scale={orn.scale} 
            color={idx % 3 === 0 ? "#FFFFFF" : ornamentColor} 
        />
      ))}
    </group>
  );
};