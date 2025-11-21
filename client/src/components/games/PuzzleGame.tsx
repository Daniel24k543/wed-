import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Puzzle, Users, Timer } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface PuzzleGameProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Tile {
  id: number;
  currentIndex: number;
  correctIndex: number;
}

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  size: number;
  timeLimit: number;
  coins: number;
  xp: number;
  stars: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { size: 9, timeLimit: 180, coins: 80, xp: 50, stars: 1 },
    normal: { size: 16, timeLimit: 240, coins: 150, xp: 100, stars: 2 },
    hard: { size: 25, timeLimit: 300, coins: 300, xp: 200, stars: 3 },
  };
  return configs[diff];
};

const createPuzzle = (size: number): Tile[] => {
  const tiles: Tile[] = Array.from({ length: size }, (_, i) => ({
    id: i,
    currentIndex: i,
    correctIndex: i,
  }));
  
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = tiles[i].currentIndex;
    tiles[i].currentIndex = tiles[j].currentIndex;
    tiles[j].currentIndex = temp;
  }
  
  return tiles;
};

export default function PuzzleGame({ isOpen, onClose }: PuzzleGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      setTiles(createPuzzle(cfg.size));
      setTimeLeft(cfg.timeLimit);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!gameStarted || gameWon || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          alert('¡Tiempo agotado! ⏰');
          resetGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameWon, timeLeft]);

  const handleTileClick = (index: number) => {
    if (selectedTile === null) {
      setSelectedTile(index);
    } else {
      const newTiles = [...tiles];
      const temp = newTiles[selectedTile].currentIndex;
      newTiles[selectedTile].currentIndex = newTiles[index].currentIndex;
      newTiles[index].currentIndex = temp;
      
      setTiles(newTiles);
      setMoves(moves + 1);
      setSelectedTile(null);
      
      const won = newTiles.every(tile => tile.currentIndex === tile.correctIndex);
      if (won) {
        finishGame();
      }
    }
  };

  const finishGame = () => {
    if (!config) return;
    
    setGameWon(true);
    const timeBonus = Math.floor((timeLeft / config.timeLimit) * 100);
    const moveBonus = Math.max(0, 100 - moves * 2);
    const totalCoins = Math.floor(config.coins + timeBonus + moveBonus);
    const totalXP = config.xp;

    addCoins(totalCoins);
    addXP(totalXP);

    alert(`¡Puzzle completado! 🧩\n+${totalCoins}💰\n+${totalXP} XP\n${'⭐'.repeat(config.stars)}\nMovimientos: ${moves}`);
  };

  const resetGame = () => {
    setDifficulty(null);
    setConfig(null);
    setTiles([]);
    setMoves(0);
    setTimeLeft(0);
    setSelectedTile(null);
    setGameStarted(false);
    setGameWon(false);
  };

  const colors = [
    ["#FF6B9D", "#FFA6C1", "#FFE5EC"],
    ["#C44569", "#F8B500", "#FFE66D"],
    ["#A8E6CF", "#FFD3B6", "#FFAAA5"],
    ["#8B5CF6", "#EC4899", "#F59E0B"],
    ["#3B82F6", "#10B981", "#EF4444"],
  ];

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl">
                  <Puzzle className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Rompecabezas de Parejas</h2>
                  <p className="text-sm text-gray-600">Ordena las piezas</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-6 h-6" />
              </Button>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Selecciona Dificultad</h3>

              <button
                onClick={() => setDifficulty('easy')}
                className="w-full p-6 rounded-xl bg-gradient-to-br from-green-100 to-green-200 border-2 border-green-400 hover:border-green-600 transition-all hover:scale-105"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-bold text-green-800">Fácil</span>
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">⭐</span>
                </div>
                <p className="text-green-700 text-sm mb-3">3x3 piezas • 3 minutos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+80💰</span>
                  <span className="text-blue-700">+50 XP</span>
                </div>
              </button>

              <button
                onClick={() => setDifficulty('normal')}
                className="w-full p-6 rounded-xl bg-gradient-to-br from-yellow-100 to-yellow-200 border-2 border-yellow-400 hover:border-yellow-600 transition-all hover:scale-105"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-bold text-yellow-800">Normal</span>
                  <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-bold">⭐⭐</span>
                </div>
                <p className="text-yellow-700 text-sm mb-3">4x4 piezas • 4 minutos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+150💰</span>
                  <span className="text-blue-700">+100 XP</span>
                </div>
              </button>

              <button
                onClick={() => setDifficulty('hard')}
                className="w-full p-6 rounded-xl bg-gradient-to-br from-red-100 to-red-200 border-2 border-red-400 hover:border-red-600 transition-all hover:scale-105"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-bold text-red-800">Difícil</span>
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">⭐⭐⭐</span>
                </div>
                <p className="text-red-700 text-sm mb-3">5x5 piezas • 5 minutos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+300💰</span>
                  <span className="text-blue-700">+200 XP</span>
                </div>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const gridSize = Math.sqrt(config?.size || 9);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-w-full p-0">
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Puzzle className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Rompecabezas</h2>
                <p className="text-sm text-white/90">Movimientos: {moves}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <Timer className="w-5 h-5 mx-auto mb-1 text-white" />
            <div className="text-xl font-bold text-white">
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </div>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50">
          {!gameWon ? (
            <div className="space-y-4">
              <p className="text-center text-gray-600 text-sm">
                {selectedTile !== null ? 'Selecciona otra pieza para intercambiar' : 'Haz clic en dos piezas para intercambiarlas'}
              </p>
              
              <div className={`grid gap-2 max-w-md mx-auto`} style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
                {tiles.map((tile, index) => {
                  const row = Math.floor(tile.currentIndex / gridSize);
                  const col = tile.currentIndex % gridSize;
                  const isSelected = selectedTile === index;
                  
                  return (
                    <button
                      key={tile.id}
                      onClick={() => handleTileClick(index)}
                      className={`aspect-square transition-all transform hover:scale-105 ${isSelected ? "ring-4 ring-yellow-400 scale-105" : ""}`}
                    >
                      <svg width="100%" height="100%" viewBox="0 0 100 100">
                        <defs>
                          <linearGradient id={`gradient-${tile.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={colors[row % colors.length][0]} />
                            <stop offset="50%" stopColor={colors[row % colors.length][1]} />
                            <stop offset="100%" stopColor={colors[row % colors.length][2]} />
                          </linearGradient>
                        </defs>
                        <rect x="5" y="5" width="90" height="90" rx="10" fill={`url(#gradient-${tile.id})`} stroke="white" strokeWidth="2" />
                        <text x="50" y="60" textAnchor="middle" fill="white" fontSize="32" fontWeight="bold" opacity="0.6">
                          {tile.currentIndex + 1}
                        </text>
                      </svg>
                    </button>
                  );
                })}
              </div>
              
              <Button onClick={resetGame} variant="outline" className="w-full">
                Reiniciar
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-800 mb-2">¡Puzzle Completado! 🧩</h3>
              <p className="text-lg text-gray-600 mb-4">Movimientos: {moves}</p>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold px-8 py-3"
              >
                Jugar de Nuevo
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
