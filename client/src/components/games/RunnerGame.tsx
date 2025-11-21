import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Zap, Users } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface RunnerGameProps {
  isOpen: boolean;
  onClose: () => void;
}

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  duration: number;
  speed: number;
  obstacleFrequency: number;
  coins: number;
  xp: number;
  stars: number;
}

interface Obstacle {
  id: number;
  x: number;
  lane: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { duration: 30, speed: 3, obstacleFrequency: 2500, coins: 85, xp: 55, stars: 1 },
    normal: { duration: 45, speed: 4.5, obstacleFrequency: 2000, coins: 155, xp: 110, stars: 2 },
    hard: { duration: 60, speed: 6, obstacleFrequency: 1500, coins: 310, xp: 220, stars: 3 },
  };
  return configs[diff];
};

export default function RunnerGame({ isOpen, onClose }: RunnerGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const [player1Lane, setPlayer1Lane] = useState(1);
  const [player2Lane, setPlayer2Lane] = useState(1);
  const [player1Distance, setPlayer1Distance] = useState(0);
  const [player2Distance, setPlayer2Distance] = useState(0);
  const [player1Alive, setPlayer1Alive] = useState(true);
  const [player2Alive, setPlayer2Alive] = useState(true);
  
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [obstacleCounter, setObstacleCounter] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      setTimeLeft(cfg.duration);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameOver]);

  useEffect(() => {
    if (!gameStarted || gameOver || !config) return;

    const gameLoop = setInterval(() => {
      if (player1Alive) {
        setPlayer1Distance(prev => prev + config.speed);
      }
      if (player2Alive) {
        setPlayer2Distance(prev => prev + config.speed);
      }

      setObstacles(prev => {
        const moved = prev.map(obs => ({
          ...obs,
          x: obs.x - config.speed
        })).filter(obs => obs.x > -50);

        moved.forEach(obs => {
          if (obs.x < 150 && obs.x > 50) {
            if (player1Alive && obs.lane === player1Lane) {
              setPlayer1Alive(false);
            }
            if (player2Alive && obs.lane === player2Lane) {
              setPlayer2Alive(false);
            }
          }
        });

        return moved;
      });
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, config, player1Lane, player2Lane, player1Alive, player2Alive]);

  useEffect(() => {
    if (!gameStarted || gameOver || !config) return;

    const spawner = setInterval(() => {
      const lane = Math.floor(Math.random() * 3);
      setObstacles(prev => [...prev, {
        id: obstacleCounter,
        x: 800,
        lane
      }]);
      setObstacleCounter(prev => prev + 1);
    }, config.obstacleFrequency);

    return () => clearInterval(spawner);
  }, [gameStarted, gameOver, config, obstacleCounter]);

  useEffect(() => {
    if (!player1Alive && !player2Alive) {
      finishGame();
    }
  }, [player1Alive, player2Alive]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!gameStarted || gameOver) return;

    if (e.key === 'w' || e.key === 'W') {
      setPlayer1Lane(prev => Math.max(0, prev - 1));
    } else if (e.key === 's' || e.key === 'S') {
      setPlayer1Lane(prev => Math.min(2, prev + 1));
    } else if (e.key === 'ArrowUp') {
      setPlayer2Lane(prev => Math.max(0, prev - 1));
    } else if (e.key === 'ArrowDown') {
      setPlayer2Lane(prev => Math.min(2, prev + 1));
    }
  }, [gameStarted, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const finishGame = () => {
    if (!config) return;
    
    setGameOver(true);

    let winner: 'player1' | 'player2' | 'tie';
    if (!player1Alive && !player2Alive) {
      winner = player1Distance > player2Distance ? 'player1' : player2Distance > player1Distance ? 'player2' : 'tie';
    } else if (player1Alive && !player2Alive) {
      winner = 'player1';
    } else if (player2Alive && !player1Alive) {
      winner = 'player2';
    } else {
      winner = player1Distance > player2Distance ? 'player1' : player2Distance > player1Distance ? 'player2' : 'tie';
    }

    let message = '';
    let totalCoins = 0;
    let totalXP = 0;

    if (winner === 'tie') {
      message = '¡Empate! 🏃';
      totalCoins = Math.floor(config.coins * 1.5);
      totalXP = Math.floor(config.xp * 1.5);
    } else {
      const winnerName = winner === 'player1' ? 'Jugador 1' : 'Jugador 2';
      message = `¡${winnerName} gana! 🏆`;
      totalCoins = config.coins;
      totalXP = config.xp;
    }

    addCoins(totalCoins);
    addXP(totalXP);

    alert(`${message}\n+${totalCoins}💰\n+${totalXP} XP\n${'⭐'.repeat(config.stars)}`);
  };

  const resetGame = () => {
    setDifficulty(null);
    setConfig(null);
    setGameStarted(false);
    setGameOver(false);
    setPlayer1Lane(1);
    setPlayer2Lane(1);
    setPlayer1Distance(0);
    setPlayer2Distance(0);
    setPlayer1Alive(true);
    setPlayer2Alive(true);
    setObstacles([]);
    setObstacleCounter(0);
    setTimeLeft(0);
  };

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-xl">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Carrera Dúo</h2>
                  <p className="text-sm text-gray-600">Compite esquivando obstáculos</p>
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
                <p className="text-green-700 text-sm mb-3">30s • Velocidad Media • Pocos Obstáculos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+85💰</span>
                  <span className="text-blue-700">+55 XP</span>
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
                <p className="text-yellow-700 text-sm mb-3">45s • Velocidad Rápida • Más Obstáculos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+155💰</span>
                  <span className="text-blue-700">+110 XP</span>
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
                <p className="text-red-700 text-sm mb-3">60s • Muy Rápida • Muchos Obstáculos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+310💰</span>
                  <span className="text-blue-700">+220 XP</span>
                </div>
              </button>

              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mt-6">
                <p className="text-sm text-blue-800 font-semibold mb-2">Controles:</p>
                <div className="grid grid-cols-2 gap-4 text-sm text-blue-700">
                  <div>
                    <span className="font-bold">Jugador 1:</span>
                    <div>W = Arriba</div>
                    <div>S = Abajo</div>
                  </div>
                  <div>
                    <span className="font-bold">Jugador 2:</span>
                    <div>↑ = Arriba</div>
                    <div>↓ = Abajo</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-w-full p-0">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Carrera Dúo</h2>
                <p className="text-sm text-white/90">Tiempo: {timeLeft}s</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50">
          {!gameOver ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className={`bg-blue-100 border-2 ${player1Alive ? 'border-blue-400' : 'border-gray-400'} rounded-lg p-3`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-800">👨 Jugador 1</span>
                    <span className={`text-lg font-bold ${player1Alive ? 'text-green-600' : 'text-red-600'}`}>
                      {player1Alive ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-blue-900">{Math.floor(player1Distance)}m</div>
                </div>

                <div className={`bg-pink-100 border-2 ${player2Alive ? 'border-pink-400' : 'border-gray-400'} rounded-lg p-3`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-pink-800">👩 Jugador 2</span>
                    <span className={`text-lg font-bold ${player2Alive ? 'text-green-600' : 'text-red-600'}`}>
                      {player2Alive ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-pink-900">{Math.floor(player2Distance)}m</div>
                </div>
              </div>

              <div className="relative bg-gray-800 rounded-xl overflow-hidden" style={{ height: '400px' }}>
                {[0, 1, 2].map(lane => (
                  <div
                    key={lane}
                    className="absolute border-b-2 border-gray-600"
                    style={{
                      top: `${lane * 33.33}%`,
                      width: '100%',
                      height: '33.33%'
                    }}
                  />
                ))}

                {player1Alive && (
                  <div
                    className="absolute transition-all duration-100"
                    style={{
                      left: '100px',
                      top: `${player1Lane * 33.33 + 16.66}%`,
                      transform: 'translateY(-50%)'
                    }}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-2xl border-4 border-white shadow-lg">
                      👨
                    </div>
                  </div>
                )}

                {player2Alive && (
                  <div
                    className="absolute transition-all duration-100"
                    style={{
                      left: '100px',
                      top: `${player2Lane * 33.33 + 16.66}%`,
                      transform: 'translateY(-50%)'
                    }}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center text-2xl border-4 border-white shadow-lg">
                      👩
                    </div>
                  </div>
                )}

                {obstacles.map(obs => (
                  <div
                    key={obs.id}
                    className="absolute transition-none"
                    style={{
                      left: `${obs.x}px`,
                      top: `${obs.lane * 33.33 + 16.66}%`,
                      transform: 'translateY(-50%)'
                    }}
                  >
                    <svg width="40" height="40" viewBox="0 0 40 40">
                      <polygon
                        points="20,5 35,35 5,35"
                        fill="url(#obstacleGradient)"
                        stroke="#f59e0b"
                        strokeWidth="2"
                      />
                      <defs>
                        <linearGradient id="obstacleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#fbbf24" />
                          <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                      </defs>
                      <text x="20" y="28" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">⚠</text>
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                {player1Distance === player2Distance ? '¡Empate! 🏃' : player1Distance > player2Distance ? '¡Jugador 1 Gana! 👨🏆' : '¡Jugador 2 Gana! 👩🏆'}
              </h3>
              <div className="flex justify-center gap-8 text-xl font-bold mb-6">
                <div className={player1Alive ? 'text-blue-600' : 'text-gray-400'}>
                  👨 {Math.floor(player1Distance)}m {player1Alive ? '✓' : '✗'}
                </div>
                <div className={player2Alive ? 'text-pink-600' : 'text-gray-400'}>
                  👩 {Math.floor(player2Distance)}m {player2Alive ? '✓' : '✗'}
                </div>
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold px-8 py-3"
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
