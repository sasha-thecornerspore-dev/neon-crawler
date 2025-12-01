import React from 'react';
import { Game } from '../types';
import { Play, ExternalLink, MonitorPlay } from 'lucide-react';

interface GameCardProps {
  game: Game;
  onPlay: (game: Game) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onPlay }) => {
  // Use a deterministic placeholder based on game title for variety
  const placeholderId = game.title.length % 10; 
  const imageUrl = `https://picsum.photos/seed/${game.id}/400/300`;

  return (
    <div className="group relative bg-surface border border-white/10 hover:border-neon-cyan transition-all duration-300 rounded-lg overflow-hidden hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative h-40 overflow-hidden bg-black">
        <img 
          src={imageUrl} 
          alt={game.title} 
          className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity grayscale group-hover:grayscale-0" 
        />
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur text-xs px-2 py-1 rounded text-neon-pink border border-neon-pink/30 font-mono">
          {game.genre}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-xl font-display font-bold text-white mb-1 truncate group-hover:text-neon-cyan transition-colors">
          {game.title}
        </h3>
        <p className="text-xs text-gray-400 font-mono mb-4 h-10 overflow-hidden text-ellipsis line-clamp-2">
          {game.description}
        </p>
        
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-500 font-mono flex items-center gap-1">
             HOST: {game.source}
          </span>
          <div className="flex gap-2">
            <button 
              onClick={() => window.open(game.url, '_blank')}
              className="p-2 rounded bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
              title="Open External"
            >
              <ExternalLink size={16} />
            </button>
            <button 
              onClick={() => onPlay(game)}
              className="flex items-center gap-2 px-3 py-2 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 hover:border-neon-cyan rounded transition-all"
            >
              <MonitorPlay size={16} />
              <span className="font-display font-bold text-sm tracking-wider">LOAD</span>
            </button>
          </div>
        </div>
      </div>

      {/* Decorative scanline on hover */}
      <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-10 bg-gradient-to-b from-transparent via-white to-transparent h-[20%] w-full animate-scanline"></div>
    </div>
  );
};
