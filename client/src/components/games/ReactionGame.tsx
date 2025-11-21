import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Zap, Users } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface ReactionGameProps {
  isOpen: boolean;
  onClose: () => void;
}

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  rounds: number;
  maxWaitTime: number;
  coins: number;
  xp: number;
  stars: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { rounds: 5, maxWaitTime: 4000, coins: 90, xp: 55, stars: 1 },
    normal: { rounds: 7, maxWaitTime: 3000, coins: 160, xp: 110, stars: 2 },
    hard: { rounds: 10, maxWaitTime: 2500, coins: 320, xp: 220, stars: 3 },
  };
  return configs[diff];
};

export default function ReactionGame({ isOpen, onClose }: ReactionGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [round, setRound] = useState(1);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [gameState, setGameState] = useState<"waiting" | "ready" | "go" | "result" | "gameover">("waiting");
  const [countdown, setCountdown] = useState(3);
  const [reactionTimes, setReactionTimes] = useState<{ p1: number | null; p2: number | null }>({ p1: null, p2: null });
  const [startTime, setStartTime] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (gameState === "ready") {
      const timer = setTimeout(() => {
        if (countdown > 1) {
          setCountdown(countdown - 1);
        } else {
          const waitTime = Math.random() * (config?.maxWaitTime || 3000) + 500;
          setTimeout(() => {
            setGameState("go");
            setStartTime(Date.now());
          }, waitTime);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState, countdown, config]);

  const startRound = () => {
    setGameState("ready");
    setCountdown(3);
    setReactionTimes({ p1: null, p2: null });
  };

  const handleClick = (player: 'p1' | 'p2') => {
    if (gameState === "go") {
      const reaction = Date.now() - startTime;
      
      setReactionTimes(prev => ({
        ...prev,
        [player]: reaction
      }));

      // Simular click del otro jugador (CPU)
      if (player === 'p1' && reactionTimes.p2 === null) {
        const cpuReaction = reaction + (Math.random() * 200 - 100);
        setTimeout(() => {
          setReactionTimes(prev => ({
            ...prev,
            p2: Math.max(0, cpuReaction)
          }));
          evaluateRound(reaction, Math.max(0, cpuReaction));
        }, 100);
      } else if (reactionTimes.p1 !== null) {
        evaluateRound(reactionTimes.p1, reaction);
      }
    } else if (gameState === "ready") {
      alert('¡Muy pronto! Espera la señal verde ⚠️');
      setGameState("gameover");
    }
  };

  const evaluateRound = (p1Time: number, p2Time: number) => {
    if (p1Time < p2Time) {
      setScores(prev => ({ ...prev, player1: prev.player1 + 1 }));
    } else if (p2Time < p1Time) {
      setScores(prev => ({ ...prev, player2: prev.player2 + 1 }));
    }

    setGameState("result");

    setTimeout(() => {
      if (round < (config?.rounds || 5)) {
        setRound(round + 1);
        setGameState("waiting");
      } else {
        finishGame();
      }
    }, 2500);
  };

  const finishGame = () => {
    if (!config) return;
    
    setGameState("gameover");
    const winner = scores.player1 > scores.player2 ? 'player1' : scores.player2 > scores.player1 ? 'player2' : 'tie';
    
    let message = '';
    let totalCoins = 0;
    let totalXP = 0;

    if (winner === 'tie') {
      message = '¡Empate! ⚡';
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
    setRound(1);
    setScores({ player1: 0, player2: 0 });
    setGameState("waiting");
    setCountdown(3);
    setReactionTimes({ p1: null, p2: null });
    setStartTime(0);
    setGameStarted(false);
  };

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-green-500 to-teal-600 p-3 rounded-xl">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Reacción en Pareja</h2>
                  <p className="text-sm text-gray-600">¿Quién es más rápido?</p>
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
                <p className="text-green-700 text-sm mb-3">5 rondas • Tiempo relajado</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+90💰</span>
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
                <p className="text-yellow-700 text-sm mb-3">7 rondas • Tiempo normal</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+160💰</span>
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
                <p className="text-red-700 text-sm mb-3">10 rondas • ¡Muy rápido!</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+320💰</span>
                  <span className="text-blue-700">+220 XP</span>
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
      <DialogContent className="sm:max-w-[700px] max-w-full p-0">
        <div className="bg-gradient-to-r from-green-500 to-teal-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Reacción en Pareja</h2>
                <p className="text-sm text-white/90">Ronda {round}/{config?.rounds}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-500 rounded-lg p-3 text-center">
              <div className="text-white font-bold mb-1">👨 Jugador 1</div>
              <div className="text-2xl font-bold text-white">{scores.player1}</div>
            </div>

            <div className="bg-pink-500 rounded-lg p-3 text-center">
              <div className="text-white font-bold mb-1">👩 Jugador 2</div>
              <div className="text-2xl font-bold text-white">{scores.player2}</div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-green-50 to-teal-50">
          {gameState === "gameover" ? (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                {scores.player1 === scores.player2 ? '¡Empate! ⚡' : scores.player1 > scores.player2 ? '¡Jugador 1 Gana! 👨🏆' : '¡Jugador 2 Gana! 👩🏆'}
              </h3>
              <div className="flex justify-center gap-8 text-xl font-bold mb-6">
                <div>👨 {scores.player1} victorias</div>
                <div>👩 {scores.player2} victorias</div>
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold px-8 py-3"
              >
                Jugar de Nuevo
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div
                onClick={() => handleClick('p1')}
                className={`relative h-64 rounded-2xl flex items-center justify-center cursor-pointer transition-all ${
                  gameState === "waiting"
                    ? "bg-gray-100 hover:bg-gray-200"
                    : gameState === "ready"
                    ? "bg-yellow-100 animate-pulse"
                    : gameState === "go"
                    ? "bg-green-400 hover:bg-green-500"
                    : "bg-blue-100"
                }`}
              >
                {gameState === "waiting" && (
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-700 mb-4">¿Listos?</p>
                    <Button
                      onClick={startRound}
                      className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold px-8 py-3"
                    >
                      Comenzar Ronda {round}
                    </Button>
                  </div>
                )}

                {gameState === "ready" && (
                  <div className="text-center">
                    <div className="text-8xl font-bold text-yellow-600 mb-4 animate-bounce">
                      {countdown}
                    </div>
                    <p className="text-xl font-semibold text-yellow-700">Prepárense...</p>
                  </div>
                )}

                {gameState === "go" && (
                  <div className="text-center">
                    <div className="text-6xl mb-4 animate-ping">⚡</div>
                    <p className="text-4xl font-bold text-white">¡AHORA!</p>
                  </div>
                )}

                {gameState === "result" && (
                  <div className="text-center">
                    <div className="text-6xl mb-4">
                      {reactionTimes.p1 && reactionTimes.p2 && reactionTimes.p1 < reactionTimes.p2 ? '👨🏆' : reactionTimes.p1 && reactionTimes.p2 && reactionTimes.p2 < reactionTimes.p1 ? '👩🏆' : '🤝'}
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg text-gray-700">👨 {reactionTimes.p1}ms</p>
                      <p className="text-lg text-gray-700">👩 {reactionTimes.p2}ms</p>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-center text-sm text-gray-500">
                Haz clic cuando veas ⚡ verde
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
