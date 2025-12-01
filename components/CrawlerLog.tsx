import React, { useEffect, useRef } from 'react';
import { CrawlerLogEntry } from '../types';

interface CrawlerLogProps {
  logs: CrawlerLogEntry[];
}

export const CrawlerLog: React.FC<CrawlerLogProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="bg-black/80 border border-neon-green/30 p-4 rounded h-64 overflow-y-auto font-mono text-sm relative shadow-[0_0_15px_rgba(10,255,0,0.1)]">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-repeat-y opacity-5 animate-scanline" 
           style={{ backgroundImage: 'linear-gradient(transparent 50%, rgba(10, 255, 0, 0.2) 50%)', backgroundSize: '100% 4px' }}></div>
      
      <div className="flex flex-col gap-1 relative z-10">
        {logs.map((log) => (
          <div key={log.id} className={`
            ${log.type === 'error' ? 'text-red-500' : ''}
            ${log.type === 'success' ? 'text-neon-cyan' : ''}
            ${log.type === 'warning' ? 'text-yellow-400' : ''}
            ${log.type === 'info' ? 'text-neon-green' : ''}
            flex gap-3
          `}>
            <span className="opacity-50">[{log.timestamp}]</span>
            <span>{'>'} {log.message}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
