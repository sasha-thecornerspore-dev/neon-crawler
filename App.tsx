import React, { useState, useEffect } from 'react';
import { Search, Loader2, Cpu, Sparkles, Terminal, Activity, History, Trash2, ArrowLeft } from 'lucide-react';
import { geminiService } from './services/geminiService';
import { Game, AppState, CrawlerLogEntry } from './types';
import { CrawlerLog } from './components/CrawlerLog';
import { GameCard } from './components/GameCard';
import { Cabinet } from './components/Cabinet';

const SUGGESTIONS = [
  "Retro Sci-Fi Shooters",
  "8-bit Platformers",
  "Browser Racing Games",
  "Physics Puzzle Games",
  "Roguelike Text Adventures",
  "Cyberpunk RPGs"
];

function App() {
  const [query, setQuery] = useState('');
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [games, setGames] = useState<Game[]>([]);
  const [history, setHistory] = useState<Game[]>([]);
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [logs, setLogs] = useState<CrawlerLogEntry[]>([]);
  
  // Load history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('neon_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  // Audio for UI sounds (using browser synth for simplicity/no-assets)
  const playSound = (freq = 440, type: OscillatorType = 'sine', duration = 0.1) => {
    // Simple beep for feedback, muted if audio context not allowed
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        }
    } catch (e) {
        // Ignore audio errors
    }
  };

  const addLog = (message: string, type: CrawlerLogEntry['type'] = 'info') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36),
      message,
      timestamp: new Date().toLocaleTimeString(),
      type
    }]);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    playSound(600, 'square', 0.2);
    setState(AppState.CRAWLING);
    setLogs([]); // Clear previous logs
    addLog(`Initiating search sequence for: ${query}`, 'info');

    try {
      const results = await geminiService.crawlForGames(query, (msg) => {
          addLog(msg, 'info');
          // Little random noise for "thinking"
          if (Math.random() > 0.7) playSound(800 + Math.random() * 200, 'sawtooth', 0.05);
      });
      
      if (results.length === 0) {
        addLog("Scan complete. No viable assets found.", 'warning');
        setState(AppState.IDLE); // Or empty browse state
      } else {
        setGames(results);
        addLog(`Visualization rendering...`, 'success');
        setState(AppState.BROWSING);
        playSound(440, 'sine', 0.4); // Success chime
      }
    } catch (error) {
      addLog("System Malfunction during crawl.", 'error');
      setState(AppState.ERROR);
    }
  };

  const handleSuggestion = (suggestion: string) => {
    searchSpecific(suggestion);
  };

  const searchSpecific = async (q: string) => {
      setQuery(q);
      playSound(600, 'square', 0.2);
      setState(AppState.CRAWLING);
      setLogs([]); 
      addLog(`Initiating search sequence for: ${q}`, 'info');
      try {
        const results = await geminiService.crawlForGames(q, (msg) => {
            addLog(msg, 'info');
        });
        setGames(results);
        setState(AppState.BROWSING);
      } catch (e) {
        setState(AppState.ERROR);
      }
  };

  const launchGame = (game: Game) => {
    setActiveGame(game);
    setState(AppState.PLAYING);
    playSound(220, 'square', 0.5);

    // Add to history (deduplicate by URL)
    setHistory(prev => {
        const filtered = prev.filter(g => g.url !== game.url);
        const updated = [game, ...filtered].slice(0, 50); // Keep last 50
        localStorage.setItem('neon_history', JSON.stringify(updated));
        return updated;
    });
  };

  const closeGame = () => {
    setActiveGame(null);
    // Return to where we came from? Defaulting to BROWSING if we have games, else HISTORY or IDLE
    if (games.length > 0) {
        setState(AppState.BROWSING);
    } else if (history.length > 0) {
        setState(AppState.HISTORY);
    } else {
        setState(AppState.IDLE);
    }
  };

  const clearHistory = () => {
      if (confirm('CONFIRM DELETION OF ARCHIVES?')) {
          setHistory([]);
          localStorage.removeItem('neon_history');
          playSound(100, 'sawtooth', 0.5);
      }
  };

  return (
    <div className="min-h-screen bg-void text-white font-sans relative crt selection:bg-neon-cyan selection:text-black">
        
      {/* Background Grid */}
      <div className="fixed inset-0 pointer-events-none opacity-20" 
           style={{ 
             backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)', 
             backgroundSize: '40px 40px',
             transform: 'perspective(500px) rotateX(20deg) scale(1.5) translateY(-50px)'
           }}>
      </div>

      {/* Main Container */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-12 border-b border-white/10 pb-6">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setState(AppState.IDLE)}>
                <div className="p-3 bg-neon-purple/20 rounded-lg border border-neon-purple/50 shadow-[0_0_15px_rgba(188,19,254,0.3)]">
                    <Cpu size={32} className="text-neon-purple" />
                </div>
                <div>
                    <h1 className="text-3xl font-display font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-white to-neon-pink">
                        NEON<span className="text-white">CRAWLER</span>
                    </h1>
                    <p className="text-xs font-mono text-neon-cyan/70 tracking-widest uppercase">
                        AI-Powered Arcade Procurement Agent
                    </p>
                </div>
            </div>
            
            <div className="flex items-center gap-6">
                 {/* History Toggle */}
                <button 
                    onClick={() => {
                        setState(AppState.HISTORY);
                        playSound(300, 'sine', 0.1);
                    }}
                    className={`flex items-center gap-2 text-xs font-mono transition-colors ${state === AppState.HISTORY ? 'text-neon-cyan' : 'text-gray-500 hover:text-white'}`}
                >
                    <History size={16} />
                    <span className="hidden sm:inline">ARCHIVES ({history.length})</span>
                </button>

                <div className="hidden md:flex items-center gap-4 text-xs font-mono text-gray-500 border-l border-white/10 pl-6">
                    <div className="flex items-center gap-1">
                        <Activity size={14} className="text-neon-green animate-pulse" />
                        <span>SYSTEM ONLINE</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Terminal size={14} />
                        <span>V2.5.0-RC</span>
                    </div>
                </div>
            </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex flex-col">
            
            {/* Search Section - Hidden when playing or in history */}
            <div className={`transition-all duration-500 ${state === AppState.PLAYING || state === AppState.HISTORY ? 'hidden' : 'block'}`}>
                <div className="max-w-2xl mx-auto w-full mb-12">
                    <form onSubmit={handleSearch} className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-neon-pink to-neon-cyan rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                        <div className="relative flex items-center bg-black border border-white/20 rounded-lg p-1 focus-within:border-neon-cyan/50 focus-within:shadow-[0_0_20px_rgba(0,255,255,0.2)] transition-all">
                            <Search className="ml-4 text-gray-500 w-6 h-6" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Query the mainframe (e.g., 'fast racing games')"
                                className="w-full bg-transparent border-none text-white px-4 py-4 focus:ring-0 text-lg font-mono placeholder:text-gray-700"
                                disabled={state === AppState.CRAWLING}
                            />
                            <button 
                                type="submit" 
                                disabled={state === AppState.CRAWLING || !query.trim()}
                                className="bg-white/10 hover:bg-neon-cyan hover:text-black text-white px-6 py-2 rounded font-display font-bold tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {state === AppState.CRAWLING ? <Loader2 className="animate-spin" /> : 'INITIATE'}
                            </button>
                        </div>
                    </form>

                    {/* Suggestions */}
                    {state === AppState.IDLE && (
                        <div className="mt-6 flex flex-wrap justify-center gap-2">
                            {SUGGESTIONS.map((s) => (
                                <button 
                                    key={s}
                                    onClick={() => handleSuggestion(s)}
                                    className="px-3 py-1 rounded-full border border-white/10 bg-white/5 hover:border-neon-pink/50 hover:bg-neon-pink/10 hover:text-neon-pink text-xs font-mono transition-all text-gray-400"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Crawler Log View */}
                {state === AppState.CRAWLING && (
                    <div className="max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <CrawlerLog logs={logs} />
                        <div className="mt-4 text-center">
                            <span className="text-neon-cyan font-display text-sm animate-pulse">
                                SCANNING NEURAL PATHWAYS...
                            </span>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {state === AppState.ERROR && (
                    <div className="text-center py-12">
                        <div className="inline-block p-4 rounded-full bg-red-500/20 mb-4">
                            <AlertTriangle size={48} className="text-red-500" />
                        </div>
                        <h2 className="text-2xl font-display text-white mb-2">SYSTEM ERROR</h2>
                        <p className="text-gray-400 font-mono mb-6">Unable to retrieve game assets. Signal intercepted.</p>
                        <button 
                            onClick={() => setState(AppState.IDLE)}
                            className="text-neon-cyan hover:underline font-mono"
                        >
                            RESTART_SYSTEM()
                        </button>
                    </div>
                )}

                {/* Results Grid */}
                {state === AppState.BROWSING && games.length > 0 && (
                    <div className="animate-in fade-in duration-700">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-display text-white flex items-center gap-2">
                                <Sparkles className="text-neon-pink" size={20} />
                                FOUND ASSETS <span className="text-gray-500 text-sm font-mono ml-2">({games.length})</span>
                            </h2>
                            <button onClick={() => { setQuery(''); setState(AppState.IDLE); }} className="text-xs font-mono text-gray-500 hover:text-white">
                                CLEAR_RESULTS
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {games.map((game) => (
                                <GameCard key={game.id} game={game} onPlay={launchGame} />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* History Grid */}
            {state === AppState.HISTORY && (
                 <div className="animate-in fade-in duration-700">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                             <button 
                                onClick={() => setState(games.length > 0 ? AppState.BROWSING : AppState.IDLE)}
                                className="p-2 rounded bg-white/5 hover:bg-white/10 text-white transition-colors"
                            >
                                <ArrowLeft size={20} />
                            </button>
                            <h2 className="text-xl font-display text-neon-cyan flex items-center gap-2">
                                <History className="text-neon-cyan" size={20} />
                                DECRYPTED ARCHIVES
                            </h2>
                        </div>
                        
                        {history.length > 0 && (
                            <button 
                                onClick={clearHistory}
                                className="flex items-center gap-2 px-3 py-1 text-xs font-mono text-red-500 border border-red-500/30 rounded hover:bg-red-500/10 transition-colors"
                            >
                                <Trash2 size={14} />
                                PURGE_LOGS
                            </button>
                        )}
                    </div>
                    
                    {history.length === 0 ? (
                        <div className="text-center py-20 border-2 border-dashed border-white/10 rounded-lg">
                            <History size={48} className="mx-auto text-gray-700 mb-4" />
                            <h3 className="text-xl font-display text-gray-500 mb-2">NO RECORDS FOUND</h3>
                            <p className="text-gray-600 font-mono text-sm max-w-md mx-auto">
                                The archives are empty. Initiate a search to populate the database with playable assets.
                            </p>
                            <button 
                                onClick={() => setState(AppState.IDLE)}
                                className="mt-6 text-neon-cyan hover:underline font-mono"
                            >
                                RETURN_TO_SEARCH()
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {history.map((game) => (
                                <GameCard key={game.id} game={game} onPlay={launchGame} />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* Footer */}
        <footer className={`mt-12 pt-6 border-t border-white/5 text-center text-gray-600 text-xs font-mono ${state === AppState.PLAYING ? 'hidden' : 'block'}`}>
            <p>POWERED BY GEMINI 2.5 // REACT // TAILWIND</p>
            <p className="mt-1 opacity-50">Content provided by external sources. Verify security protocols before engaging.</p>
        </footer>

      </main>

      {/* Active Game Modal/Cabinet */}
      {state === AppState.PLAYING && activeGame && (
          <Cabinet game={activeGame} onClose={closeGame} />
      )}
    </div>
  );
}

// Helper icon for error state usage
function AlertTriangle({ size, className }: { size: number, className: string }) {
    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width={size} 
            height={size} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={className}
        >
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
        </svg>
    )
}

export default App;