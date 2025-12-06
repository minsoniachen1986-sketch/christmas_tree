import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { TreeConfig } from '../types';
import './TreeMaterials'; // Ensure extension is registered

interface FoliageProps {
  config: TreeConfig;
  layers: { y: number; radius: number; height: number }[];
}

export const Foliage: React.FC<FoliageProps> = ({ config, layers }) => {
  const pointsRef = useRef<THREE.Points>(null);
  // @ts-ignore - shader material reference
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  
  const count = 5000; // High particle count for dense look

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scatterPositions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const randoms = new Float32Array(count);
    
    const scatterRadius = 18;

    for (let i = 0; i < count; i++) {
      const layer = layers[Math.floor(Math.random() * layers.length)];
      
      // Tree Position (Cone Volume)
      const h = Math.random() * layer.height;
      const maxR = layer.radius * (1 - h / layer.height);
      const r = maxR * Math.sqrt(Math.random()) + 0.1; // Bias slightly outwards
      const theta = Math.random() * Math.PI * 2;
      
      const x = Math.cos(theta) * r;
      const y = layer.y + h;
      const z = Math.sin(theta) * r;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Scatter Position (Sphere Volume)
      const u = Math.random();
      const v = Math.random();
      const thetaS = 2 * Math.PI * u;
      const phiS = Math.acos(2 * v - 1);
      const rS = scatterRadius * Math.cbrt(Math.random());

      scatterPositions[i * 3] = rS * Math.sin(phiS) * Math.cos(thetaS);
      scatterPositions[i * 3 + 1] = rS * Math.sin(phiS) * Math.sin(thetaS);
      scatterPositions[i * 3 + 2] = rS * Math.cos(phiS);

      // Attributes
      sizes[i] = Math.random() * 0.5 + 0.3; // Random size
      randoms[i] = Math.random();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScatterPos', new THREE.BufferAttribute(scatterPositions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
    
    return geo;
  }, [layers]);

  useFrame((state, delta) => {
    if (materialRef.current) {
      // Animate Time
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Lerp Scatter Factor
      const targetScatter = config.isScattered ? 1.0 : 0.0;
      // Smooth lerp in shader uniform
      materialRef.current.uniforms.uScatter.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uScatter.value,
        targetScatter,
        delta * 2.0
      );
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      {/* @ts-ignore - using extended material */}
      <foliageMaterial 
        ref={materialRef} 
        transparent 
        depthWrite={false} 
        blending={THREE.AdditiveBlending}
        uPixelRatio={window.devicePixelRatio}
      />
    </points>
  );
};
