import React, { useState } from 'react';
import { Game } from '../types';
import { X, Maximize2, RotateCcw, AlertTriangle, ExternalLink, Zap } from 'lucide-react';

interface CabinetProps {
  game: Game;
  onClose: () => void;
}

export const Cabinet: React.FC<CabinetProps> = ({ game, onClose }) => {
  const [loadError, setLoadError] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  // Force http to https upgrade if needed, though most browsers handle this.
  const secureUrl = game.url.replace('http:', 'https:');

  return (
    <div className={`fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-md ${fullscreen ? 'p-0' : 'p-4 md:p-8'}`}>
      
      {/* Controls Header */}
      <div className={`w-full max-w-6xl flex items-center justify-between mb-2 ${fullscreen ? 'absolute top-4 left-4 right-4 z-50 opacity-0 hover:opacity-100 transition-opacity bg-black/80 p-2 rounded' : ''}`}>
        <div className="flex items-center gap-4">
            <button onClick={onClose} className="text-gray-400 hover:text-white flex items-center gap-2 group">
                <div className="bg-red-500/20 p-2 rounded-full group-hover:bg-red-500 transition-colors border border-red-500/50">
                     <X size={20} className="text-red-500 group-hover:text-white" />
                </div>
                <span className="font-display font-bold hidden sm:block">TERMINATE</span>
            </button>
            
            <div className="h-8 w-px bg-white/10 hidden sm:block"></div>
            
            <h2 className="text-neon-cyan font-display font-bold text-lg hidden sm:block tracking-widest">
                RUNNING: {game.title.toUpperCase()}
            </h2>
        </div>

        <div className="flex items-center gap-2">
             <button onClick={() => setFullscreen(!fullscreen)} className="p-2 text-neon-purple hover:bg-neon-purple/20 rounded border border-neon-purple/30 transition-colors" title="Toggle Immersion Mode">
                <Maximize2 size={20} />
            </button>
             <button onClick={() => window.open(game.url, '_blank')} className="flex items-center gap-2 px-3 py-2 bg-neon-green/10 text-neon-green hover:bg-neon-green/20 rounded border border-neon-green/30 transition-colors" title="Open Source Source">
                <ExternalLink size={16} />
                <span className="font-mono text-xs font-bold">EJECT TO BROWSER</span>
            </button>
        </div>
      </div>

      {/* Screen Frame */}
      <div className={`relative w-full max-w-6xl flex-1 bg-black rounded-lg border-4 border-gray-800 shadow-[0_0_50px_rgba(0,255,255,0.1)] overflow-hidden flex flex-col ${fullscreen ? 'h-full max-w-none rounded-none border-none' : ''}`}>
        
        {loadError ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-repeat opacity-10" style={{ backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}></div>
                
                <AlertTriangle size={64} className="text-yellow-500 animate-pulse relative z-10" />
                <h3 className="text-2xl font-display text-white relative z-10">SIGNAL INTERCEPTED</h3>
                <p className="text-gray-400 max-w-md relative z-10">
                    The host ({game.source}) is blocking the direct neural link (iframe). This is common with modern security protocols.
                </p>
                <button 
                    onClick={() => window.open(game.url, '_blank')}
                    className="px-8 py-4 bg-neon-cyan text-black font-bold font-display rounded hover:bg-cyan-400 transition-colors flex items-center gap-2 relative z-10 shadow-[0_0_20px_rgba(0,255,255,0.5)] animate-pulse"
                >
                    <Zap size={20} /> LAUNCH EXTERNAL PROTOCOL
                </button>
            </div>
        ) : (
            <>
                {/* We use referrerPolicy="no-referrer" to sometimes bypass basic hotlink blocks */}
                <iframe 
                    src={secureUrl}
                    title={game.title}
                    className="w-full h-full flex-1 bg-white"
                    allowFullScreen
                    referrerPolicy="no-referrer"
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-pointer-lock"
                    onError={() => setLoadError(true)}
                />
                
                {/* Fallback overlay that sits on top if the user realizes it's broken visually but onError didn't fire (common with X-Frame-Options) */}
                <div className="absolute bottom-4 right-4 pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-500 delay-1000 group">
                     <div className="bg-black/90 text-red-500 border border-red-500/50 p-2 rounded text-xs font-mono pointer-events-auto cursor-pointer flex items-center gap-2" onClick={() => setLoadError(true)}>
                        <AlertTriangle size={12} />
                        <span>REPORT BROKEN LINK</span>
                     </div>
                </div>

                {/* Overlay for instructions if needed */}
                <div className="bg-black/80 text-center py-1 text-xs text-gray-500 font-mono border-t border-white/10">
                    Interact directly with the terminal above. If screen is grey/refused, click "EJECT".
                </div>
            </>
        )}
      </div>

       {/* Decorative Reflection */}
       {!fullscreen && (
            <div className="w-full max-w-5xl h-8 bg-gradient-to-b from-white/5 to-transparent rounded-b-xl mx-auto mb-4 blur-sm"></div>
       )}
    </div>
  );
};