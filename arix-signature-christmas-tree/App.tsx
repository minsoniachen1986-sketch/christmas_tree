import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { Controls } from './components/Controls';
import { TreeConfig } from './types';

const App: React.FC = () => {
  const [config, setConfig] = useState<TreeConfig>({
    rotationSpeed: 0.2,
    lightIntensity: 1,
    lightColor: '#D4AF37',
    bloomThreshold: 1,
    bloomStrength: 1.5,
    ornamentColor: '#D4AF37',
    showParticles: true,
    isScattered: false, // Initial state
  });

  const updateConfig = (updates: Partial<TreeConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden selection:bg-arix-gold selection:text-black">
      <Scene config={config} />
      <Controls config={config} updateConfig={updateConfig} />
      
      {/* Loading Overlay */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center bg-black transition-opacity duration-1000 opacity-0 -z-10" id="loader">
          <span className="text-arix-gold animate-pulse font-serif italic text-2xl">Loading Experience...</span>
      </div>
    </div>
  );
};

export default App;
