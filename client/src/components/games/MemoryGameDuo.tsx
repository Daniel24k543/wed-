import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Users, Heart, Timer, Star } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface MemoryGameDuoProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
  matchedBy?: 'player1' | 'player2';
}

const emojis = ["❤️", "💕", "💖", "💗", "💝", "💘", "💞", "💓", "🌹", "🎁"];

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  pairs: number;
  time: number;
  coins: number;
  xp: number;
  stars: number;
  gridCols: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { pairs: 6, time: 150, coins: 60, xp: 40, stars: 1, gridCols: 4 },
    normal: { pairs: 8, time: 120, coins: 100, xp: 80, stars: 2, gridCols: 4 },
    hard: { pairs: 10, time: 90, coins: 200, xp: 160, stars: 3, gridCols: 5 },
  };
  return configs[diff];
};

export default function MemoryGameDuo({ isOpen, onClose }: MemoryGameDuoProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<'player1' | 'player2'>('player1');
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      initializeGame(cfg.pairs);
      setTimeLeft(cfg.time);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!gameStarted || gameOver || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameOver, timeLeft]);

  const initializeGame = (pairCount: number) => {
    const selectedEmojis = emojis.slice(0, pairCount);
    const gameCards = [...selectedEmojis, ...selectedEmojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(gameCards);
    setScores({ player1: 0, player2: 0 });
    setGameOver(false);
  };

  const handleCardClick = (id: number) => {
    if (flippedCards.length === 2 || cards[id].isFlipped || cards[id].isMatched || gameOver) {
      return;
    }

    const newCards = [...cards];
    newCards[id].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (newCards[first].emoji === newCards[second].emoji) {
        // Match found!
        setTimeout(() => {
          const updatedCards = [...newCards];
          updatedCards[first].isMatched = true;
          updatedCards[second].isMatched = true;
          updatedCards[first].matchedBy = currentPlayer;
          updatedCards[second].matchedBy = currentPlayer;
          setCards(updatedCards);
          setFlippedCards([]);

          // Update score
          setScores(prev => ({
            ...prev,
            [currentPlayer]: prev[currentPlayer] + 1
          }));

          // Check if game is won
          if (updatedCards.every(card => card.isMatched)) {
            finishGame();
          }
        }, 500);
      } else {
        // No match - switch player
        setTimeout(() => {
          const updatedCards = [...newCards];
          updatedCards[first].isFlipped = false;
          updatedCards[second].isFlipped = false;
          setCards(updatedCards);
          setFlippedCards([]);
          setCurrentPlayer(currentPlayer === 'player1' ? 'player2' : 'player1');
        }, 1000);
      }
    }
  };

  const finishGame = () => {
    if (!config) return;
    
    setGameOver(true);
    const winner = scores.player1 > scores.player2 ? 'player1' : scores.player2 > scores.player1 ? 'player2' : 'tie';
    
    let message = '';
    let totalCoins = 0;
    let totalXP = 0;

    if (winner === 'tie') {
      message = '¡Empate! Ambos reciben bonus 💑';
      totalCoins = Math.floor(config.coins * 1.5);
      totalXP = Math.floor(config.xp * 1.5);
    } else {
      const winnerName = winner === 'player1' ? 'Jugador 1' : 'Jugador 2';
      message = `¡${winnerName} gana! 🏆`;
      totalCoins = winner === currentPlayer ? config.coins * 2 : config.coins;
      totalXP = winner === currentPlayer ? config.xp * 2 : config.xp;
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
    setCards([]);
    setFlippedCards([]);
    setCurrentPlayer('player1');
    setScores({ player1: 0, player2: 0 });
    setTimeLeft(0);
  };

  const getTimerColor = () => {
    if (timeLeft < 20) return 'text-red-600 animate-pulse';
    if (timeLeft < 40) return 'text-orange-500';
    return 'text-blue-600';
  };

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-xl">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Memoria Dúo</h2>
                  <p className="text-sm text-gray-600">Jueguen juntos y compitan</p>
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
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    ⭐ Principiante
                  </span>
                </div>
                <p className="text-green-700 text-sm mb-3">6 parejas • 2:30 minutos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+60💰</span>
                  <span className="text-blue-700">+40 XP</span>
                  <span className="text-purple-700">Bonus Duo: +50%</span>
                </div>
              </button>

              <button
                onClick={() => setDifficulty('normal')}
                className="w-full p-6 rounded-xl bg-gradient-to-br from-yellow-100 to-yellow-200 border-2 border-yellow-400 hover:border-yellow-600 transition-all hover:scale-105"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-bold text-yellow-800">Normal</span>
                  <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    ⭐⭐ Recomendado
                  </span>
                </div>
                <p className="text-yellow-700 text-sm mb-3">8 parejas • 2:00 minutos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+100💰</span>
                  <span className="text-blue-700">+80 XP</span>
                  <span className="text-purple-700">Bonus Duo: +50%</span>
                </div>
              </button>

              <button
                onClick={() => setDifficulty('hard')}
                className="w-full p-6 rounded-xl bg-gradient-to-br from-red-100 to-red-200 border-2 border-red-400 hover:border-red-600 transition-all hover:scale-105"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-bold text-red-800">Difícil</span>
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    ⭐⭐⭐ Experto
                  </span>
                </div>
                <p className="text-red-700 text-sm mb-3">10 parejas • 1:30 minutos</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+200💰</span>
                  <span className="text-blue-700">+160 XP</span>
                  <span className="text-purple-700">Bonus Duo: +50%</span>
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
        <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Memoria Dúo</h2>
                <p className="text-sm text-white/90">Modo Competitivo</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Timer & Stats */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
              <Timer className={`w-6 h-6 mx-auto mb-1 ${getTimerColor()}`} />
              <div className={`text-2xl font-bold ${getTimerColor()}`}>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
            </div>

            <div className={`rounded-lg p-3 text-center ${currentPlayer === 'player1' ? 'bg-blue-500' : 'bg-white/20 backdrop-blur-sm'}`}>
              <div className="text-white font-bold mb-1">👨 Jugador 1</div>
              <div className="text-2xl font-bold text-white">{scores.player1} 🏆</div>
            </div>

            <div className={`rounded-lg p-3 text-center ${currentPlayer === 'player2' ? 'bg-pink-500' : 'bg-white/20 backdrop-blur-sm'}`}>
              <div className="text-white font-bold mb-1">👩 Jugador 2</div>
              <div className="text-2xl font-bold text-white">{scores.player2} 🏆</div>
            </div>
          </div>

          {/* Current Turn */}
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 text-center">
            <span className="text-white font-bold">
              Turno: {currentPlayer === 'player1' ? '👨 Jugador 1' : '👩 Jugador 2'}
            </span>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50">
          <div
            className="grid gap-3 mb-4"
            style={{
              gridTemplateColumns: `repeat(${config?.gridCols || 4}, minmax(0, 1fr))`,
            }}
          >
            {cards.map((card) => (
              <button
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                disabled={card.isFlipped || card.isMatched || gameOver}
                className={`aspect-square rounded-xl text-4xl font-bold transition-all transform hover:scale-105 ${
                  card.isFlipped || card.isMatched
                    ? card.matchedBy === 'player1'
                      ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-lg'
                      : card.matchedBy === 'player2'
                      ? 'bg-gradient-to-br from-pink-400 to-pink-600 text-white shadow-lg'
                      : 'bg-gradient-to-br from-purple-400 to-pink-400 text-white'
                    : 'bg-gradient-to-br from-gray-300 to-gray-400 text-transparent hover:from-gray-400 hover:to-gray-500'
                }`}
              >
                {card.isFlipped || card.isMatched ? (
                  <div className="flex items-center justify-center">
                    {card.emoji}
                    {card.isMatched && <Trophy className="w-4 h-4 absolute top-1 right-1 text-yellow-300" />}
                  </div>
                ) : (
                  <Heart className="w-8 h-8 mx-auto text-white/50" />
                )}
              </button>
            ))}
          </div>

          {gameOver && (
            <div className="text-center space-y-3">
              <div className="text-2xl font-bold text-gray-900">
                {scores.player1 === scores.player2 ? '¡Empate! 💑' : scores.player1 > scores.player2 ? '¡Jugador 1 Gana! 👨🏆' : '¡Jugador 2 Gana! 👩🏆'}
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold px-8 py-3"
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
