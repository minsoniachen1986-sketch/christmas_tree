import React from 'react';
import { MeshStandardMaterial, Color } from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';

// A luxurious gold material
export const GoldMaterial = ({ color = "#D4AF37" }: { color?: string }) => (
  <meshStandardMaterial
    color={color}
    metalness={1}
    roughness={0.15}
    envMapIntensity={2}
  />
);

// A deep, velvet-like emerald material for the pine (Legacy, used for trunk/layers if needed)
export const EmeraldMaterial = () => (
  <meshStandardMaterial
    color="#004d35"
    emissive="#001a11"
    emissiveIntensity={0.2}
    roughness={0.7}
    metalness={0.2}
  />
);

// Glowing light material
export const GlowMaterial = ({ color, intensity = 1 }: { color: string; intensity?: number }) => (
  <meshStandardMaterial
    color={color}
    emissive={color}
    emissiveIntensity={intensity * 4} // High intensity to trigger Bloom
    toneMapped={false}
  />
);

// --- Custom Foliage Shader ---
// Creates a particle that is dark green in the center and glowing gold at the edges
const FoliageMaterial = shaderMaterial(
  {
    uTime: 0,
    uScatter: 0,
    uColorBase: new Color('#002E1F'), // Deep Emerald
    uColorEdge: new Color('#D4AF37'), // Gold
    uPixelRatio: 1,
  },
  // Vertex Shader
  `
    uniform float uTime;
    uniform float uScatter;
    uniform float uPixelRatio;
    
    attribute vec3 aScatterPos;
    attribute float aSize;
    attribute float aRandom;
    
    varying float vRandom;
    varying float vAlpha;

    void main() {
      vRandom = aRandom;
      
      // Interpolate position
      vec3 pos = mix(position, aScatterPos, uScatter);
      
      // "Breathing" animation
      float breath = sin(uTime * 2.0 + aRandom * 10.0) * 0.05;
      pos.y += breath;
      pos.x += cos(uTime + aRandom * 5.0) * 0.02;
      
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      
      // Size attenuation
      gl_PointSize = aSize * uPixelRatio * (200.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
      
      // Fade out slightly when scattered
      vAlpha = 1.0 - (uScatter * 0.5);
    }
  `,
  // Fragment Shader
  `
    uniform vec3 uColorBase;
    uniform vec3 uColorEdge;
    varying float vRandom;
    varying float vAlpha;

    void main() {
      // Circular soft particle
      vec2 coord = gl_PointCoord - vec2(0.5);
      float dist = length(coord);
      
      if (dist > 0.5) discard;
      
      // Soft edge glow calculation
      float glow = 1.0 - (dist * 2.0);
      glow = pow(glow, 1.5);
      
      // Mix Emerald center with Gold edge
      // More gold at the very edge (dist near 0.5)
      float edgeFactor = smoothstep(0.0, 0.5, dist);
      vec3 color = mix(uColorBase * 2.0, uColorEdge, edgeFactor * 0.8);
      
      gl_FragColor = vec4(color, glow * vAlpha);
    }
  `
);

extend({ FoliageMaterial });

export { FoliageMaterial };
