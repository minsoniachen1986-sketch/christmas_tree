import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { ArixTree } from './ArixTree';
import { AmbientParticles } from './Ornaments';
import { TreeConfig } from '../types';

interface SceneProps {
  config: TreeConfig;
}

export const Scene: React.FC<SceneProps> = ({ config }) => {
  return (
    <div className="w-full h-full absolute inset-0 bg-gradient-to-b from-arix-emerald-dark to-black">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 1, 8]} fov={50} />
        
        <Suspense fallback={null}>
            <Environment preset="city" />
            
            {/* Cinematic Lighting Setup */}
            <ambientLight intensity={0.2} color="#002E1F" />
            <spotLight
                position={[10, 10, 10]}
                angle={0.15}
                penumbra={1}
                intensity={10}
                castShadow
                shadow-bias={-0.0001}
                color="#FFD700"
            />
            <spotLight
                position={[-10, 5, -10]}
                angle={0.3}
                penumbra={1}
                intensity={5}
                color="#4a9eff" 
            />
            {/* Rim Light for separation */}
            <pointLight position={[0, 5, -5]} intensity={15} color={config.lightColor} />

            <ArixTree config={config} />
            
            <AmbientParticles visible={config.showParticles} />

            <ContactShadows 
                resolution={1024} 
                scale={20} 
                blur={2} 
                opacity={0.5} 
                far={10} 
                color="#000000" 
            />
        </Suspense>

        <OrbitControls 
            minPolarAngle={Math.PI / 4} 
            maxPolarAngle={Math.PI / 1.8} 
            enablePan={false}
            enableZoom={true}
            minDistance={4}
            maxDistance={12}
            autoRotate={false} 
        />

        {/* Post Processing for the "Glamour" look */}
        <EffectComposer disableNormalPass>
            <Bloom 
                luminanceThreshold={config.bloomThreshold} 
                mipmapBlur 
                intensity={config.bloomStrength} 
                radius={0.7}
            />
            <Noise opacity={0.02} />
            <Vignette eskil={false} offset={0.1} darkness={0.8} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
