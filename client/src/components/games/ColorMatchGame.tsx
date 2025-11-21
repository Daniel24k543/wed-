import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Palette, Users, Timer } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface ColorMatchGameProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ColorChallenge {
  targetColor: string;
  options: string[];
  correctIndex: number;
}

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  rounds: number;
  timePerRound: number;
  options: number;
  coins: number;
  xp: number;
  stars: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { rounds: 5, timePerRound: 12, options: 3, coins: 70, xp: 45, stars: 1 },
    normal: { rounds: 8, timePerRound: 10, options: 4, coins: 120, xp: 90, stars: 2 },
    hard: { rounds: 12, timePerRound: 8, options: 6, coins: 250, xp: 180, stars: 3 },
  };
  return configs[diff];
};

const generateRandomColor = () => {
  const hue = Math.floor(Math.random() * 360);
  const saturation = 60 + Math.floor(Math.random() * 40);
  const lightness = 50 + Math.floor(Math.random() * 20);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

const generateChallenge = (optionCount: number): ColorChallenge => {
  const targetColor = generateRandomColor();
  const correctIndex = Math.floor(Math.random() * optionCount);
  
  const options = Array(optionCount).fill(null).map((_, i) => {
    if (i === correctIndex) return targetColor;
    return generateRandomColor();
  });
  
  return { targetColor, options, correctIndex };
};

export default function ColorMatchGame({ isOpen, onClose }: ColorMatchGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [challenge, setChallenge] = useState<ColorChallenge | null>(null);
  const [currentRound, setCurrentRound] = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState<'player1' | 'player2'>('player1');
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [timeLeft, setTimeLeft] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      setChallenge(generateChallenge(cfg.options));
      setTimeLeft(cfg.timePerRound);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!gameStarted || gameOver || feedback || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameOver, feedback, timeLeft]);

  const handleTimeout = () => {
    setFeedback("wrong");
    setTimeout(() => {
      nextTurn();
    }, 1500);
  };

  const handleColorSelect = (index: number) => {
    if (!challenge || feedback) return;

    if (index === challenge.correctIndex) {
      setFeedback("correct");
      setScores(prev => ({
        ...prev,
        [currentPlayer]: prev[currentPlayer] + 1
      }));
    } else {
      setFeedback("wrong");
    }

    setTimeout(() => {
      nextTurn();
    }, 1500);
  };

  const nextTurn = () => {
    if (!config) return;

    setFeedback(null);

    if (currentRound >= config.rounds) {
      finishGame();
      return;
    }

    setCurrentRound(prev => prev + 1);
    setCurrentPlayer(currentPlayer === 'player1' ? 'player2' : 'player1');
    setChallenge(generateChallenge(config.options));
    setTimeLeft(config.timePerRound);
  };

  const finishGame = () => {
    if (!config) return;
    
    setGameOver(true);
    const winner = scores.player1 > scores.player2 ? 'player1' : scores.player2 > scores.player1 ? 'player2' : 'tie';
    
    let message = '';
    let totalCoins = 0;
    let totalXP = 0;

    if (winner === 'tie') {
      message = '¡Empate! 💑';
      totalCoins = Math.floor(config.coins * 1.5);
      totalXP = Math.floor(config.xp * 1.5);
    } else {
      const winnerName = winner === 'player1' ? 'Jugador 1' : 'Jugador 2';
      message = `¡${winnerName} gana! 🎨`;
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
    setChallenge(null);
    setCurrentRound(1);
    setCurrentPlayer('player1');
    setScores({ player1: 0, player2: 0 });
    setTimeLeft(0);
    setFeedback(null);
    setGameStarted(false);
    setGameOver(false);
  };

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl">
                  <Palette className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Colores del Amor Dúo</h2>
                  <p className="text-sm text-gray-600">Compite identificando colores</p>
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
                <p className="text-green-700 text-sm mb-3">5 rondas • 3 opciones • 12s</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+70💰</span>
                  <span className="text-blue-700">+45 XP</span>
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
                <p className="text-yellow-700 text-sm mb-3">8 rondas • 4 opciones • 10s</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+120💰</span>
                  <span className="text-blue-700">+90 XP</span>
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
                <p className="text-red-700 text-sm mb-3">12 rondas • 6 opciones • 8s</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+250💰</span>
                  <span className="text-blue-700">+180 XP</span>
                </div>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!challenge) return null;

  const gridCols = config && config.options <= 4 ? 2 : 3;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-w-full p-0">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Palette className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Colores del Amor Dúo</h2>
                <p className="text-sm text-white/90">Ronda {currentRound}/{config?.rounds}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className={`bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center ${timeLeft <= 3 ? 'animate-pulse' : ''}`}>
              <Timer className={`w-5 h-5 mx-auto mb-1 ${timeLeft <= 3 ? 'text-red-300' : 'text-white'}`} />
              <div className={`text-2xl font-bold ${timeLeft <= 3 ? 'text-red-300' : 'text-white'}`}>{timeLeft}s</div>
            </div>

            <div className={`rounded-lg p-3 text-center ${currentPlayer === 'player1' ? 'bg-blue-500' : 'bg-white/20 backdrop-blur-sm'}`}>
              <div className="text-white font-bold text-sm mb-1">👨 J1</div>
              <div className="text-2xl font-bold text-white">{scores.player1}</div>
            </div>

            <div className={`rounded-lg p-3 text-center ${currentPlayer === 'player2' ? 'bg-pink-500' : 'bg-white/20 backdrop-blur-sm'}`}>
              <div className="text-white font-bold text-sm mb-1">👩 J2</div>
              <div className="text-2xl font-bold text-white">{scores.player2}</div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50">
          {!gameOver ? (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-lg font-semibold text-gray-700 mb-4">Encuentra este color:</p>
                <div className="flex justify-center">
                  <svg width="150" height="150" viewBox="0 0 150 150">
                    <defs>
                      <filter id="shadow">
                        <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.3"/>
                      </filter>
                    </defs>
                    <circle cx="75" cy="75" r="60" fill={challenge.targetColor} filter="url(#shadow)" className="animate-pulse" />
                    <circle cx="75" cy="75" r="60" fill="none" stroke="white" strokeWidth="4" />
                  </svg>
                </div>
              </div>

              <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
                {challenge.options.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => handleColorSelect(index)}
                    className={`relative transition-all transform hover:scale-105 ${
                      feedback === "correct" && index === challenge.correctIndex
                        ? "ring-4 ring-green-500 scale-105"
                        : feedback === "wrong" && index !== challenge.correctIndex
                        ? "opacity-50"
                        : ""
                    }`}
                    disabled={feedback !== null}
                  >
                    <svg width="100%" height="120" viewBox="0 0 120 120">
                      <defs>
                        <filter id={`option-shadow-${index}`}>
                          <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.2"/>
                        </filter>
                      </defs>
                      <rect x="10" y="10" width="100" height="100" rx="15" fill={color} filter={`url(#option-shadow-${index})`} />
                      <rect x="10" y="10" width="100" height="100" rx="15" fill="none" stroke="white" strokeWidth="3" />
                    </svg>
                    {feedback === "correct" && index === challenge.correctIndex && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-6xl">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {feedback && (
                <div className={`text-center text-xl font-bold ${feedback === "correct" ? "text-green-600" : "text-red-600"}`}>
                  {feedback === "correct" ? "¡Correcto! +1" : "¡Incorrecto!"}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                {scores.player1 === scores.player2 ? '¡Empate! 💑' : scores.player1 > scores.player2 ? '¡Jugador 1 Gana! 👨🏆' : '¡Jugador 2 Gana! 👩🏆'}
              </h3>
              <div className="flex justify-center gap-8 text-xl font-bold mb-6">
                <div>👨 {scores.player1} puntos</div>
                <div>👩 {scores.player2} puntos</div>
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold px-8 py-3"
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
