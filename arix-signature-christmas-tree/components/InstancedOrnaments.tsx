import React, { useRef, useMemo, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeConfig } from '../types';

interface InstancedOrnamentsProps {
  config: TreeConfig;
  layers: { y: number; radius: number; height: number }[];
}

type OrnamentType = 'gift' | 'bauble' | 'light';

interface OrnamentData {
  type: OrnamentType;
  treePos: THREE.Vector3;
  scatterPos: THREE.Vector3;
  color: THREE.Color;
  scale: number;
  rotationSpeed: THREE.Vector3;
  weight: number; // 0-1, heavier objects move slower
  currentPos: THREE.Vector3;
  currentRot: THREE.Euler;
}

export const InstancedOrnaments: React.FC<InstancedOrnamentsProps> = ({ config, layers }) => {
  const giftsRef = useRef<THREE.InstancedMesh>(null);
  const baublesRef = useRef<THREE.InstancedMesh>(null);
  const lightsRef = useRef<THREE.InstancedMesh>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Configuration for counts
  const GIFTS_COUNT = 100;
  const BAUBLES_COUNT = 500;
  const LIGHTS_COUNT = 1200;

  // Generate Data
  const { giftsData, baublesData, lightsData } = useMemo(() => {
    const generate = (count: number, type: OrnamentType): OrnamentData[] => {
      const data: OrnamentData[] = [];
      const scatterRadius = 12;
      
      // Colors
      const jewelTones = ['#8b0000', '#0f52ba', '#9966cc', '#004d35'];
      const metals = ['#D4AF37', '#E0E0E0', '#B76E79'];

      for (let i = 0; i < count; i++) {
        // Pick layer
        // Gifts tend to be lower (larger indices in our levels array? actually levels are y ascending)
        // Let's bias gifts to lower layers (index 0, 1)
        let layerIdx = Math.floor(Math.random() * layers.length);
        if (type === 'gift') layerIdx = Math.floor(Math.random() * 2); // Bottom 2 layers
        
        const layer = layers[layerIdx];
        
        // Tree Position
        const angle = Math.random() * Math.PI * 2;
        // Depth: Gifts deep inside or under tree, Baubles surface, Lights everywhere
        let rRatio = 0.9;
        if (type === 'gift') rRatio = 0.5 + Math.random() * 0.5;
        if (type === 'light') rRatio = 0.8 + Math.random() * 0.3; // Can be slightly outside

        const r = layer.radius * rRatio;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = layer.y + (Math.random() * layer.height);

        const treePos = new THREE.Vector3(x, y, z);

        // Scatter Position
        const u = Math.random();
        const v = Math.random();
        const thetaS = 2 * Math.PI * u;
        const phiS = Math.acos(2 * v - 1);
        const rS = scatterRadius * Math.cbrt(Math.random());
        const scatterPos = new THREE.Vector3(
          rS * Math.sin(phiS) * Math.cos(thetaS),
          rS * Math.sin(phiS) * Math.sin(thetaS),
          rS * Math.cos(phiS)
        );

        // Properties
        let colorHex = '#D4AF37';
        let scale = 1;
        let weight = 0.5;

        if (type === 'gift') {
           colorHex = jewelTones[Math.floor(Math.random() * jewelTones.length)];
           scale = 0.25 + Math.random() * 0.2;
           weight = 0.1; // Heavy, slow
        } else if (type === 'bauble') {
           const rand = Math.random();
           if (rand > 0.6) colorHex = metals[Math.floor(Math.random() * metals.length)];
           else colorHex = config.ornamentColor;
           scale = 0.15 + Math.random() * 0.1;
           weight = 0.5; // Medium
        } else if (type === 'light') {
           colorHex = Math.random() > 0.5 ? '#FFD700' : '#FFFFFF';
           scale = 0.05 + Math.random() * 0.05;
           weight = 0.9; // Light, fast
        }

        data.push({
          type,
          treePos,
          scatterPos,
          color: new THREE.Color(colorHex),
          scale,
          rotationSpeed: new THREE.Vector3(Math.random(), Math.random(), Math.random()),
          weight,
          currentPos: treePos.clone(),
          currentRot: new THREE.Euler(Math.random(), Math.random(), Math.random())
        });
      }
      return data;
    };

    return {
      giftsData: generate(GIFTS_COUNT, 'gift'),
      baublesData: generate(BAUBLES_COUNT, 'bauble'),
      lightsData: generate(LIGHTS_COUNT, 'light'),
    };
  }, [layers, config.ornamentColor]);

  // Initial Color Layout
  useLayoutEffect(() => {
    [giftsData, baublesData, lightsData].forEach((dataset, idx) => {
        const ref = idx === 0 ? giftsRef : idx === 1 ? baublesRef : lightsRef;
        if (ref.current) {
            dataset.forEach((data, i) => {
                ref.current!.setColorAt(i, data.color);
            });
            ref.current.instanceColor!.needsUpdate = true;
        }
    });
  }, [giftsData, baublesData, lightsData]);


  useFrame((state, delta) => {
    const isScattered = config.isScattered;
    
    const animate = (ref: React.RefObject<THREE.InstancedMesh>, dataset: OrnamentData[]) => {
      if (!ref.current) return;
      
      let needsUpdate = false;

      dataset.forEach((data, i) => {
        const target = isScattered ? data.scatterPos : data.treePos;
        
        // Weight influences speed: Heavy (low weight) moves slower? 
        // Actually usually "weight" implies inertia.
        // Let's use weight as a speed multiplier.
        // Heavy objects (weight 0.1) -> Slow lerp? No, usually heavy things fall fast but accelerate slow.
        // Let's just map weight to lerp speed: Heavy = 1.0, Light = 3.0
        const speed = 1.0 + (data.weight * 3.0); 
        
        data.currentPos.lerp(target, delta * speed);

        // Rotation
        if (isScattered) {
            data.currentRot.x += data.rotationSpeed.x * delta;
            data.currentRot.y += data.rotationSpeed.y * delta;
        } else {
            // Reset rotation or subtle sway
            data.currentRot.x = THREE.MathUtils.lerp(data.currentRot.x, 0, delta * 2);
            data.currentRot.z = THREE.MathUtils.lerp(data.currentRot.z, 0, delta * 2);
        }
        
        dummy.position.copy(data.currentPos);
        dummy.rotation.copy(data.currentRot);
        dummy.scale.setScalar(data.scale * (isScattered ? 0.8 : 1)); // Shrink slightly when scattered

        dummy.updateMatrix();
        ref.current!.setMatrixAt(i, dummy.matrix);
        needsUpdate = true;
      });

      if (needsUpdate) ref.current.instanceMatrix.needsUpdate = true;
    };

    animate(giftsRef, giftsData);
    animate(baublesRef, baublesData);
    animate(lightsRef, lightsData);
  });

  return (
    <group>
      {/* Heavy: Gifts (Boxes) */}
      <instancedMesh ref={giftsRef} args={[undefined, undefined, GIFTS_COUNT]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.2} metalness={0.5} />
      </instancedMesh>

      {/* Medium: Baubles (Spheres) */}
      <instancedMesh ref={baublesRef} args={[undefined, undefined, BAUBLES_COUNT]} castShadow receiveShadow>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial roughness={0.1} metalness={1.0} envMapIntensity={2} />
      </instancedMesh>

      {/* Light: Lights (Tiny Spheres/Planes) - Emissive */}
      <instancedMesh ref={lightsRef} args={[undefined, undefined, LIGHTS_COUNT]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial toneMapped={false} emissiveIntensity={2} color="#ffffff" emissive="#ffffff" /> 
        {/* Note: base color overridden by instance color, but emissive needs handling. 
            StandardMaterial instanceColor affects albedo. 
            For glowing lights, we might want to just let albedo be the color and high ambient/bloom handle it.
        */}
      </instancedMesh>
    </group>
  );
};
