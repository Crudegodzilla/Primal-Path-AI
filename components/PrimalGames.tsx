
import React, { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, 
  ChevronRight, 
  Zap, 
  Brain, 
  Timer, 
  MousePointer2, 
  Trophy, 
  RefreshCw,
  ArrowLeft,
  Skull,
  Beef,
  Flame,
  Moon,
  Sun,
  Crown
} from 'lucide-react';

interface PrimalGamesProps {
  onInteraction: (xp: number, label: string) => void;
}

type GameMode = 'MENU' | 'REFLEX' | 'MEMORY';

export const PrimalGames: React.FC<PrimalGamesProps> = ({ onInteraction }) => {
  const [mode, setMode] = useState<GameMode>('MENU');

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full animate-in fade-in duration-500">
      {mode === 'MENU' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
              <Gamepad2 className="w-8 h-8 text-rose-500" />
              Primal Games
            </h2>
            <div className="px-3 py-1 bg-rose-900/20 border border-rose-800/50 rounded-full text-xs text-rose-400 font-bold uppercase tracking-wider">
              Arcade Mode
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div 
              onClick={() => setMode('REFLEX')}
              className="bg-slate-900 border border-slate-800 p-8 rounded-2xl cursor-pointer hover:border-rose-500/50 hover:bg-slate-800/50 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-24 bg-rose-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-rose-600 text-white rounded-xl shadow-lg shadow-rose-900/30 group-hover:scale-110 transition-transform">
                  <Zap className="w-8 h-8" />
                </div>
                <ChevronRight className="text-slate-500 group-hover:text-rose-500 transition-colors" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Reflex Hunter</h3>
              <p className="text-slate-400 mb-4">Test your reaction time. Strike when the target appears. A slow hunter goes hungry.</p>
              <div className="flex items-center gap-2 text-xs font-bold text-rose-500 uppercase tracking-wider">
                <MousePointer2 className="w-4 h-4" />
                <span>Reaction Test</span>
              </div>
            </div>

            <div 
              onClick={() => setMode('MEMORY')}
              className="bg-slate-900 border border-slate-800 p-8 rounded-2xl cursor-pointer hover:border-blue-500/50 hover:bg-slate-800/50 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-24 bg-blue-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-900/30 group-hover:scale-110 transition-transform">
                  <Brain className="w-8 h-8" />
                </div>
                <ChevronRight className="text-slate-500 group-hover:text-blue-500 transition-colors" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Ancestral Memory</h3>
              <p className="text-slate-400 mb-4">Sharpen your mind. Match the primal symbols to track your prey. Intelligence is survival.</p>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-500 uppercase tracking-wider">
                <Timer className="w-4 h-4" />
                <span>Pattern Match</span>
              </div>
            </div>
          </div>
        </>
      )}

      {mode === 'REFLEX' && <ReflexGame onBack={() => setMode('MENU')} onInteraction={onInteraction} />}
      {mode === 'MEMORY' && <MemoryGame onBack={() => setMode('MENU')} onInteraction={onInteraction} />}
    </div>
  );
};

// --- REFLEX HUNTER GAME ---

const ReflexGame: React.FC<{ onBack: () => void, onInteraction: (xp: number, label: string) => void }> = ({ onBack, onInteraction }) => {
  const [gameState, setGameState] = useState<'WAITING' | 'READY' | 'NOW' | 'RESULT'>('WAITING');
  const [message, setMessage] = useState('Click to Start Hunt');
  const [resultTime, setResultTime] = useState(0);
  const [highScore, setHighScore] = useState<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<number | null>(null);

  const startGame = () => {
    setGameState('READY');
    setMessage('Wait for the signal...');
    const delay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds
    
    timeoutRef.current = window.setTimeout(() => {
      setGameState('NOW');
      setMessage('STRIKE!');
      startTimeRef.current = Date.now();
    }, delay);
  };

  const handleClick = () => {
    if (gameState === 'WAITING' || gameState === 'RESULT') {
      startGame();
    } else if (gameState === 'READY') {
      // False start
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setGameState('RESULT');
      setMessage('Too early! You scared the prey.');
      setResultTime(-1);
    } else if (gameState === 'NOW') {
      const endTime = Date.now();
      const time = endTime - startTimeRef.current;
      setResultTime(time);
      setGameState('RESULT');
      
      let xp = 0;
      let msg = '';
      if (time < 200) { msg = 'GODLIKE REFLEXES!'; xp = 50; }
      else if (time < 300) { msg = 'Apex Speed!'; xp = 25; }
      else if (time < 400) { msg = 'Solid Kill.'; xp = 10; }
      else { msg = 'Too slow. Prey escaped.'; xp = 2; }
      
      setMessage(`${time}ms - ${msg}`);
      
      if (!highScore || time < highScore) setHighScore(time);
      if (xp > 0) onInteraction(xp, 'Reflex Test');
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 mb-4">
        <button onClick={onBack} className="text-slate-400 hover:text-white"><ArrowLeft /></button>
        <h3 className="font-bold text-xl">Reflex Hunter</h3>
        {highScore && <span className="text-xs bg-slate-800 px-2 py-1 rounded text-rose-400">Best: {highScore}ms</span>}
      </div>

      <div 
        onMouseDown={handleClick}
        className={`flex-1 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all select-none shadow-2xl relative overflow-hidden ${
          gameState === 'WAITING' ? 'bg-slate-800 hover:bg-slate-750 border-2 border-slate-700' :
          gameState === 'READY' ? 'bg-rose-950 border-2 border-rose-900' :
          gameState === 'NOW' ? 'bg-green-500 border-2 border-green-400 active:scale-95' :
          'bg-slate-900 border-2 border-slate-800'
        }`}
      >
        {gameState === 'NOW' && (
          <div className="absolute inset-0 bg-green-500 animate-pulse"></div>
        )}
        
        <div className="relative z-10 text-center">
          {gameState === 'READY' && <Zap className="w-16 h-16 mx-auto mb-4 text-rose-500 opacity-50" />}
          {gameState === 'NOW' && <TargetIcon className="w-24 h-24 mx-auto mb-4 text-white animate-bounce" />}
          {gameState === 'RESULT' && resultTime === -1 && <Skull className="w-16 h-16 mx-auto mb-4 text-rose-500" />}
          {gameState === 'RESULT' && resultTime > 0 && <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />}
          
          <h1 className={`text-4xl md:text-6xl font-black uppercase tracking-tighter ${
            gameState === 'NOW' ? 'text-white scale-125' : 'text-slate-200'
          } transition-all`}>
            {gameState === 'WAITING' ? 'Tap to Hunt' : message}
          </h1>
          
          {gameState === 'RESULT' && (
            <p className="mt-8 text-slate-400 animate-pulse uppercase tracking-widest font-bold text-sm">Tap to hunt again</p>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MEMORY GAME ---

const CARDS = [
  { id: 1, icon: Beef, color: 'text-rose-500' },
  { id: 2, icon: Flame, color: 'text-orange-500' },
  { id: 3, icon: Skull, color: 'text-slate-200' },
  { id: 4, icon: Moon, color: 'text-blue-400' },
  { id: 5, icon: Sun, color: 'text-yellow-400' },
  { id: 6, icon: Crown, color: 'text-purple-500' },
];

const MemoryGame: React.FC<{ onBack: () => void, onInteraction: (xp: number, label: string) => void }> = ({ onBack, onInteraction }) => {
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const initGame = () => {
    const deck = [...CARDS, ...CARDS]
      .sort(() => Math.random() - 0.5)
      .map((card, index) => ({ ...card, uniqueId: index }));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameOver(false);
    setIsChecking(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleCardClick = (index: number) => {
    if (isChecking || flipped.includes(index) || matched.includes(cards[index].id)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setIsChecking(true);
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      
      if (cards[first].id === cards[second].id) {
        setMatched(prev => [...prev, cards[first].id]);
        setFlipped([]);
        setIsChecking(false);
      } else {
        setTimeout(() => {
          setFlipped([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  };

  useEffect(() => {
    if (matched.length === CARDS.length && matched.length > 0) {
      setGameOver(true);
      const xp = Math.max(10, 50 - (moves - CARDS.length) * 2); // Dynamic XP
      onInteraction(xp, 'Memory Solved');
    }
  }, [matched]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-slate-400 hover:text-white"><ArrowLeft /></button>
          <h3 className="font-bold text-xl">Ancestral Memory</h3>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-mono text-slate-400">Moves: <span className="text-white">{moves}</span></span>
          <button onClick={initGame} className="p-2 bg-slate-800 rounded-lg hover:text-rose-500"><RefreshCw className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {gameOver ? (
          <div className="text-center animate-in zoom-in duration-300">
            <Brain className="w-24 h-24 text-rose-500 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-2">Hunt Complete</h2>
            <p className="text-slate-400 mb-6">You tracked all patterns in {moves} moves.</p>
            <button 
              onClick={initGame}
              className="px-8 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg shadow-rose-900/20"
            >
              Hunt Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3 md:gap-4 w-full max-w-md aspect-square">
            {cards.map((card, index) => {
              const isFlipped = flipped.includes(index) || matched.includes(card.id);
              return (
                <div 
                  key={index}
                  onClick={() => handleCardClick(index)}
                  className={`relative rounded-xl cursor-pointer transition-all duration-300 transform ${
                    isFlipped ? 'rotate-y-180 bg-slate-800 border-rose-500/50' : 'bg-slate-900 border-slate-700 hover:bg-slate-800'
                  } border-2 flex items-center justify-center aspect-square shadow-lg`}
                >
                  <div className={`transition-opacity duration-300 ${isFlipped ? 'opacity-100' : 'opacity-0'}`}>
                    <card.icon className={`w-8 h-8 ${card.color}`} />
                  </div>
                  {!isFlipped && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-10">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const TargetIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);
