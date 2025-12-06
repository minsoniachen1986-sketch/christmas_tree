import React from 'react';
import { motion } from 'framer-motion';
import { Settings2, RotateCw, Sparkles, Sun, Maximize2, Minimize2 } from 'lucide-react';
import { TreeConfig } from '../types';

interface ControlsProps {
  config: TreeConfig;
  updateConfig: (updates: Partial<TreeConfig>) => void;
}

export const Controls: React.FC<ControlsProps> = ({ config, updateConfig }) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-6 z-10">
      
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="flex flex-col items-center pt-8 pointer-events-auto"
      >
        <div className="text-arix-gold text-xs tracking-[0.4em] uppercase font-sans mb-2">The 2024 Collection</div>
        <h1 className="text-4xl md:text-6xl text-white font-serif italic tracking-wide text-center">
          <span className="text-arix-gold-light drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">Arix</span> Signature
        </h1>
        <div className="h-px w-24 bg-gradient-to-r from-transparent via-arix-gold to-transparent mt-6"></div>
      </motion.header>

      {/* Control Panel */}
      <motion.div 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-auto"
      >
        <div className="bg-black/20 backdrop-blur-xl border border-arix-gold/20 p-6 rounded-2xl w-80 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-3 mb-6 text-arix-gold border-b border-arix-gold/10 pb-4">
                <Settings2 className="w-5 h-5" />
                <span className="font-serif text-lg tracking-wide">Atmosphere Control</span>
            </div>

            {/* Scatter / Assemble Button (Main Action) */}
            <button 
                onClick={() => updateConfig({ isScattered: !config.isScattered })}
                className="w-full mb-8 py-3 px-4 rounded-xl bg-gradient-to-r from-arix-emerald-dark to-arix-emerald border border-arix-gold/30 hover:border-arix-gold hover:shadow-[0_0_20px_rgba(212,175,55,0.2)] transition-all duration-500 group overflow-hidden relative"
            >
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center justify-center gap-3 text-arix-gold font-serif italic text-lg relative z-10">
                    {config.isScattered ? (
                        <><Minimize2 size={18} /> Assemble </>
                    ) : (
                        <><Maximize2 size={18} /> Deconstruct </>
                    )}
                </div>
            </button>

            {/* Rotation Speed */}
            <div className="mb-6 group">
                <div className="flex justify-between text-white/70 text-sm mb-2 font-sans uppercase tracking-wider group-hover:text-arix-gold transition-colors">
                    <span className="flex items-center gap-2"><RotateCw size={14}/> Rotation</span>
                    <span>{(config.rotationSpeed * 10).toFixed(1)}x</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.1" 
                    value={config.rotationSpeed}
                    onChange={(e) => updateConfig({ rotationSpeed: parseFloat(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-arix-gold hover:accent-arix-gold-light"
                />
            </div>

            {/* Bloom / Glow */}
            <div className="mb-6 group">
                <div className="flex justify-between text-white/70 text-sm mb-2 font-sans uppercase tracking-wider group-hover:text-arix-gold transition-colors">
                    <span className="flex items-center gap-2"><Sun size={14}/> Radiance</span>
                    <span>{config.bloomStrength.toFixed(1)}</span>
                </div>
                <input 
                    type="range" 
                    min="0.5" 
                    max="3" 
                    step="0.1" 
                    value={config.bloomStrength}
                    onChange={(e) => updateConfig({ bloomStrength: parseFloat(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-arix-gold hover:accent-arix-gold-light"
                />
            </div>

            {/* Light Color Selector */}
            <div className="mb-6">
                <div className="text-white/70 text-sm mb-3 font-sans uppercase tracking-wider">Accent Hue</div>
                <div className="flex justify-between gap-2">
                    {['#D4AF37', '#ff0055', '#4a9eff', '#ffffff'].map(c => (
                        <button
                            key={c}
                            onClick={() => updateConfig({ lightColor: c, ornamentColor: c === '#ffffff' ? '#D4AF37' : c })}
                            className={`w-10 h-10 rounded-full border-2 transition-transform duration-300 ${config.lightColor === c ? 'border-white scale-110 shadow-[0_0_10px_' + c + ']' : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
            </div>

            {/* Particles Toggle */}
            <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm font-sans uppercase tracking-wider flex items-center gap-2">
                    <Sparkles size={14}/> Magic Dust
                </span>
                <button 
                    onClick={() => updateConfig({ showParticles: !config.showParticles })}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${config.showParticles ? 'bg-arix-gold/50' : 'bg-white/10'}`}
                >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-md ${config.showParticles ? 'left-7' : 'left-1'}`} />
                </button>
            </div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
        className="text-center text-white/30 text-xs font-sans tracking-widest pointer-events-auto"
      >
        DESIGNED FOR THE HOLIDAYS © 2024
      </motion.footer>
    </div>
  );
};
