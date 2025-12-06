import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { GlowMaterial } from './TreeMaterials';

// Legacy Bauble/Diamond components removed in favor of InstancedOrnaments.tsx
// Keeping TopStar and AmbientParticles as unique elements.

export const TopStar: React.FC<{ color: string; isScattered: boolean }> = ({ color, isScattered }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Position raised to 5.2 to sit clearly above the top foliage layer
  const treePos = useMemo(() => new THREE.Vector3(0, 5.2, 0), []);
  const scatterPos = useMemo(() => new THREE.Vector3(0, 9, 0), []); 

  useFrame((state, delta) => {
    if (groupRef.current) {
        // Smooth position transition
        const target = isScattered ? scatterPos : treePos;
        groupRef.current.position.lerp(target, delta * 2);
        
        // Add a slow majestic rotation
        groupRef.current.rotation.y += delta * 0.2;
        groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2} floatingRange={[-0.1, 0.1]} enabled={!isScattered}>
          {/* Main Light Source */}
          <pointLight color={color} intensity={8} distance={15} decay={2} />
          
          {/* Central Gem */}
          <mesh castShadow>
            <octahedronGeometry args={[0.4, 0]} />
            <GlowMaterial color={color} intensity={5} />
          </mesh>
          
          {/* Primary Rays (Long) */}
           <group>
             {[...Array(8)].map((_, i) => (
                <mesh key={`main-${i}`} rotation={[0, 0, (i * Math.PI) / 4]}>
                    <cylinderGeometry args={[0.01, 0.1, 2.8]} />
                    <GlowMaterial color={color} intensity={3} />
                </mesh>
             ))}
          </group>

           {/* Secondary Rays (Short & Offset) */}
           <group rotation={[0, 0, Math.PI / 8]} scale={0.6}>
             {[...Array(8)].map((_, i) => (
                <mesh key={`sub-${i}`} rotation={[0, 0, (i * Math.PI) / 4]}>
                    <cylinderGeometry args={[0.01, 0.12, 2.5]} />
                    <GlowMaterial color={color} intensity={2} />
                </mesh>
             ))}
          </group>

          {/* Halo Effect Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
             <torusGeometry args={[1.2, 0.02, 16, 100]} />
             <GlowMaterial color={color} intensity={1} />
          </mesh>
        </Float>
    </group>
  );
};

export const AmbientParticles: React.FC<{ visible: boolean }> = ({ visible }) => {
    if (!visible) return null;
    return (
        <>
            <Sparkles 
                count={200} 
                scale={12} 
                size={6} 
                speed={0.4} 
                opacity={0.5} 
                color="#FFD700"
            />
             <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        </>
    )
}
