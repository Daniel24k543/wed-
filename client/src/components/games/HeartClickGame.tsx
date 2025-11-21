import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Zap, Timer, Users } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface HeartClickGameProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Heart {
  id: number;
  x: number;
  y: number;
  color: string;
  gradient: string;
}

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  time: number;
  spawnRate: number;
  heartLife: number;
  coins: number;
  xp: number;
  stars: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { time: 40, spawnRate: 1000, heartLife: 2500, coins: 60, xp: 40, stars: 1 },
    normal: { time: 30, spawnRate: 700, heartLife: 2000, coins: 100, xp: 80, stars: 2 },
    hard: { time: 25, spawnRate: 500, heartLife: 1500, coins: 200, xp: 160, stars: 3 },
  };
  return configs[diff];
};

const heartStyles = [
  { color: "pink", gradient: "from-pink-400 to-pink-600" },
  { color: "red", gradient: "from-red-400 to-red-600" },
  { color: "purple", gradient: "from-purple-400 to-purple-600" },
  { color: "rose", gradient: "from-rose-400 to-rose-600" },
];

export default function HeartClickGame({ isOpen, onClose }: HeartClickGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [score, setScore] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const gameAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (difficulty && !gameActive) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      startGame(cfg);
    }
  }, [difficulty]);

  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameActive) {
      endGame();
    }
  }, [timeLeft, gameActive]);

  useEffect(() => {
    if (gameActive && config) {
      const interval = setInterval(() => {
        addHeart(config);
      }, config.spawnRate);
      return () => clearInterval(interval);
    }
  }, [gameActive, config]);

  const startGame = (cfg: DifficultyConfig) => {
    setScore(0);
    setPlayer2Score(0);
    setTimeLeft(cfg.time);
    setHearts([]);
    setGameActive(true);
    setGameOver(false);
  };

  const endGame = () => {
    if (!config) return;
    setGameActive(false);
    setGameOver(true);
    setHearts([]);

    const totalScore = score + player2Score;
    const bonusMultiplier = score > player2Score ? 1.2 : player2Score > score ? 1.0 : 1.5;
    const finalCoins = Math.floor(config.coins * bonusMultiplier);
    const finalXP = Math.floor(config.xp * bonusMultiplier);

    addCoins(finalCoins);
    addXP(finalXP);

    const winner = score > player2Score ? 'Jugador 1' : player2Score > score ? 'Jugador 2' : 'Empate';
    alert(`${winner === 'Empate' ? '¡Empate! 💑' : `¡${winner} gana! 🏆`}\n+${finalCoins}💰\n+${finalXP} XP\n${'⭐'.repeat(config.stars)}`);
  };

  const addHeart = (cfg: DifficultyConfig) => {
    const randomStyle = heartStyles[Math.floor(Math.random() * heartStyles.length)];
    const newHeart: Heart = {
      id: Date.now() + Math.random(),
      x: 5 + Math.random() * 85,
      y: 5 + Math.random() * 80,
      color: randomStyle.color,
      gradient: randomStyle.gradient,
    };
    setHearts(prev => [...prev, newHeart]);
    
    setTimeout(() => {
      setHearts(prev => prev.filter(h => h.id !== newHeart.id));
    }, cfg.heartLife);
  };

  const clickHeart = (id: number, isPlayer1: boolean) => {
    const points = 10;
    if (isPlayer1) {
      setScore(score + points);
    } else {
      setPlayer2Score(player2Score + points);
    }
    setHearts(hearts.filter(h => h.id !== id));
  };

  const resetGame = () => {
    setDifficulty(null);
    setConfig(null);
    setGameActive(false);
    setGameOver(false);
    setScore(0);
    setPlayer2Score(0);
    setTimeLeft(0);
    setHearts([]);
  };

  const getTimerColor = () => {
    if (timeLeft < 8) return 'text-red-600 animate-pulse';
    if (timeLeft < 15) return 'text-orange-500';
    return 'text-blue-600';
  };

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-3 rounded-xl">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Tiro al Blanco Dúo</h2>
                  <p className="text-sm text-gray-600">Compite con tu pareja</p>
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
                <p className="text-green-700 text-sm mb-3">40 segundos • Corazones lentos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+60💰</span>
                  <span className="text-blue-700">+40 XP</span>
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
                <p className="text-yellow-700 text-sm mb-3">30 segundos • Ritmo medio</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+100💰</span>
                  <span className="text-blue-700">+80 XP</span>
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
                <p className="text-red-700 text-sm mb-3">25 segundos • ¡Muy rápido!</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+200💰</span>
                  <span className="text-blue-700">+160 XP</span>
                </div>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-w-full p-0">
        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Tiro al Blanco Dúo</h2>
                <p className="text-sm text-white/90">Modo Competitivo</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
              <Timer className={`w-6 h-6 mx-auto mb-1 ${getTimerColor()}`} />
              <div className={`text-2xl font-bold ${getTimerColor()}`}>{timeLeft}s</div>
            </div>

            <div className="bg-blue-500 rounded-lg p-3 text-center">
              <div className="text-white font-bold mb-1">👨 Jugador 1</div>
              <div className="text-2xl font-bold text-white">{score}</div>
            </div>

            <div className="bg-pink-500 rounded-lg p-3 text-center">
              <div className="text-white font-bold mb-1">👩 Jugador 2</div>
              <div className="text-2xl font-bold text-white">{player2Score}</div>
            </div>
          </div>
        </div>

        <div className="p-6">
          {!gameOver ? (
            <div
              ref={gameAreaRef}
              className="relative w-full h-96 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl border-4 border-pink-300 overflow-hidden"
            >
              <div className="absolute top-2 left-2 text-xs text-gray-500 bg-white/70 px-2 py-1 rounded">
                Jugador 1: Click izquierdo | Jugador 2: Click derecho
              </div>

              {hearts.map((heart) => (
                <button
                  key={heart.id}
                  onClick={(e) => {
                    e.preventDefault();
                    clickHeart(heart.id, true);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    clickHeart(heart.id, false);
                  }}
                  className="absolute hover:scale-125 transition-transform cursor-pointer"
                  style={{
                    left: `${heart.x}%`,
                    top: `${heart.y}%`,
                  }}
                >
                  <svg viewBox="0 0 100 100" className="w-12 h-12 sm:w-16 sm:h-16 animate-pulse">
                    <defs>
                      <linearGradient id={`heart-gradient-${heart.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#f472b6' }} />
                        <stop offset="100%" style={{ stopColor: '#db2777' }} />
                      </linearGradient>
                      <filter id={`glow-${heart.id}`}>
                        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                        <feMerge>
                          <feMergeNode in="coloredBlur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>
                    <path
                      d="M50,90 C50,90 10,60 10,40 C10,25 20,15 30,15 C40,15 50,25 50,35 C50,25 60,15 70,15 C80,15 90,25 90,40 C90,60 50,90 50,90 Z"
                      fill={`url(#heart-gradient-${heart.id})`}
                      stroke="white"
                      strokeWidth="3"
                      filter={`url(#glow-${heart.id})`}
                      className="drop-shadow-lg"
                    />
                  </svg>
                </button>
              ))}
              
              {hearts.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-gray-400 text-lg">¡Haz clic en los corazones!</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-800 mb-4">
                {score === player2Score ? '¡Empate! 💑' : score > player2Score ? '¡Jugador 1 Gana! 👨🏆' : '¡Jugador 2 Gana! 👩🏆'}
              </h3>
              <div className="flex justify-center gap-8 text-xl font-bold mb-6">
                <div>👨 {score} puntos</div>
                <div>👩 {player2Score} puntos</div>
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white font-bold px-8 py-3"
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
