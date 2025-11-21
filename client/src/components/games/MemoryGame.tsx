import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Clock, Star, Zap } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface MemoryGameProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Card {
  id: number;
  pairId: number;
  isFlipped: boolean;
  isMatched: boolean;
  color: string;
}

type Difficulty = 'easy' | 'normal' | 'hard';

export default function MemoryGame({ isOpen, onClose }: MemoryGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const getDifficultyConfig = (diff: Difficulty) => {
    switch (diff) {
      case 'easy':
        return { pairs: 6, time: 120, coins: 30, xp: 20, stars: 1, gridCols: 4 };
      case 'normal':
        return { pairs: 8, time: 90, coins: 50, xp: 40, stars: 2, gridCols: 4 };
      case 'hard':
        return { pairs: 10, time: 60, coins: 100, xp: 80, stars: 3, gridCols: 5 };
    }
  };

  const colors = [
    'from-red-400 to-pink-500',
    'from-blue-400 to-cyan-500',
    'from-green-400 to-emerald-500',
    'from-yellow-400 to-orange-500',
    'from-purple-400 to-pink-500',
    'from-indigo-400 to-blue-500',
    'from-pink-400 to-rose-500',
    'from-teal-400 to-cyan-500',
    'from-orange-400 to-red-500',
    'from-cyan-400 to-teal-500'
  ];

  useEffect(() => {
    if (isOpen && !difficulty) {
      resetGame();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isPlaying && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && isPlaying) {
      setIsPlaying(false);
      alert('¡Tiempo agotado! Intenta de nuevo 🕐');
    }
  }, [isPlaying, timeLeft]);

  const resetGame = () => {
    setDifficulty(null);
    setCards([]);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setTimeLeft(0);
    setIsPlaying(false);
  };

  const startGame = (diff: Difficulty) => {
    const config = getDifficultyConfig(diff);
    setDifficulty(diff);
    setTimeLeft(config.time);
    setIsPlaying(true);
    
    const newCards: Card[] = [];
    const selectedColors = colors.slice(0, config.pairs);
    selectedColors.forEach((color, index) => {
      newCards.push(
        { id: index * 2, pairId: index, isFlipped: false, isMatched: false, color },
        { id: index * 2 + 1, pairId: index, isFlipped: false, isMatched: false, color }
      );
    });
    setCards(shuffleArray(newCards));
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const flipCard = (index: number) => {
    if (flippedCards.length >= 2 || cards[index].isFlipped || cards[index].isMatched || !isPlaying) return;
    
    setCards(prev => prev.map((card, idx) => 
      idx === index ? { ...card, isFlipped: true } : card
    ));
    setFlippedCards(prev => [...prev, index]);
  };

  useEffect(() => {
    if (flippedCards.length === 2) {
      const [first, second] = flippedCards;
      if (cards[first].pairId === cards[second].pairId) {
        setCards(prev => prev.map(card => 
          card.pairId === cards[first].pairId 
            ? { ...card, isMatched: true }
            : card
        ));
        const newMatches = matches + 1;
        setMatches(newMatches);
        setFlippedCards([]);
        
        if (difficulty && newMatches === getDifficultyConfig(difficulty).pairs) {
          setIsPlaying(false);
          const config = getDifficultyConfig(difficulty);
          addCoins(config.coins);
          addXP(config.xp);
          setTimeout(() => {
            alert(`¡Felicidades! 🎉\n+${config.coins} monedas\n+${config.xp} XP\n${'⭐'.repeat(config.stars)}`);
          }, 500);
        }
      } else {
        setTimeout(() => {
          setCards(prev => prev.map((card, idx) => 
            idx === first || idx === second
              ? { ...card, isFlipped: false }
              : card
          ));
          setFlippedCards([]);
        }, 1000);
      }
      setMoves(prev => prev + 1);
    }
  }, [flippedCards, matches, difficulty]);

  return (
    <Dialog open={isOpen} onOpenChange={() => { resetGame(); onClose(); }}>
      <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0">
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6 relative overflow-hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { resetGame(); onClose(); }}
            className="absolute top-4 right-4 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </Button>

          <div className="text-center text-white">
            <h2 className="text-3xl font-bold mb-2">💕 Memoria de Corazones</h2>
            <p className="text-sm opacity-90">Encuentra todas las parejas</p>
          </div>
        </div>

        <div className="p-6">
          {!difficulty ? (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-center text-gray-900 mb-4">Elige tu dificultad</h3>
              
              <button
                onClick={() => startGame('easy')}
                className="w-full p-6 bg-gradient-to-br from-green-100 to-emerald-100 border-2 border-green-400 rounded-2xl hover:scale-105 transition-transform"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      😊 Fácil
                      <span className="text-xs bg-green-200 px-2 py-1 rounded-full">Principiante</span>
                    </h4>
                    <p className="text-sm text-gray-700">6 parejas • 2 minutos</p>
                    <p className="text-xs text-gray-600 mt-1">Perfecto para comenzar</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl mb-1">⭐</div>
                    <div className="text-sm font-bold text-gray-900">+30💰</div>
                    <div className="text-xs text-gray-700">+20XP</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => startGame('normal')}
                className="w-full p-6 bg-gradient-to-br from-yellow-100 to-orange-100 border-2 border-yellow-400 rounded-2xl hover:scale-105 transition-transform shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      🔥 Normal
                      <span className="text-xs bg-yellow-200 px-2 py-1 rounded-full">Recomendado</span>
                    </h4>
                    <p className="text-sm text-gray-700">8 parejas • 90 segundos</p>
                    <p className="text-xs text-gray-600 mt-1">Desafío equilibrado</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl mb-1">⭐⭐</div>
                    <div className="text-sm font-bold text-gray-900">+50💰</div>
                    <div className="text-xs text-gray-700">+40XP</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => startGame('hard')}
                className="w-full p-6 bg-gradient-to-br from-red-100 to-pink-100 border-2 border-red-400 rounded-2xl hover:scale-105 transition-transform relative overflow-hidden"
              >
                <div className="absolute top-2 right-2">
                  <Zap className="w-5 h-5 text-red-600 animate-pulse" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      💀 Difícil
                      <span className="text-xs bg-red-200 px-2 py-1 rounded-full">Experto</span>
                    </h4>
                    <p className="text-sm text-gray-700">10 parejas • 60 segundos</p>
                    <p className="text-xs text-gray-600 mt-1">Solo para maestros</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl mb-1">⭐⭐⭐</div>
                    <div className="text-sm font-bold text-gray-900">+100💰</div>
                    <div className="text-xs text-gray-700">+80XP</div>
                  </div>
                </div>
              </button>
            </div>
          ) : (
            <>
              <div className="flex justify-between mb-4 text-sm bg-gray-50 p-3 rounded-xl">
                <span className="font-semibold text-gray-700">
                  Movimientos: <span className="text-blue-600">{moves}</span>
                </span>
                <span className={`font-semibold flex items-center gap-1 ${
                  timeLeft < 20 ? 'text-red-600 animate-pulse' : 
                  timeLeft < 40 ? 'text-orange-600' : 'text-blue-600'
                }`}>
                  <Clock className="w-4 h-4" />
                  {timeLeft}s
                </span>
                <span className="font-semibold text-gray-700">
                  Parejas: <span className="text-green-600">{matches}</span>/{getDifficultyConfig(difficulty).pairs}
                </span>
              </div>

              <div className={`grid gap-3 mb-6`} style={{
                gridTemplateColumns: `repeat(${getDifficultyConfig(difficulty).gridCols}, minmax(0, 1fr))`
              }}>
                {cards.map((card, index) => (
                  <button
                    key={card.id}
                    onClick={() => flipCard(index)}
                    disabled={card.isFlipped || card.isMatched || flippedCards.length >= 2 || !isPlaying}
                    className={`aspect-square rounded-xl transition-all duration-300 transform ${
                      card.isFlipped || card.isMatched
                        ? 'scale-100 rotate-0'
                        : 'scale-95 hover:scale-100 hover:rotate-2'
                    } ${card.isMatched ? 'opacity-70' : ''}`}
                  >
                    {card.isFlipped || card.isMatched ? (
                      <div className={`w-full h-full bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden`}>
                        {card.isMatched && (
                          <div className="absolute inset-0 bg-green-400/20 flex items-center justify-center">
                            <Trophy className="w-6 h-6 text-green-600" />
                          </div>
                        )}
                        <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-12 sm:h-12">
                          <defs>
                            <linearGradient id={`heart-${card.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#fff', stopOpacity: 0.9 }} />
                              <stop offset="100%" style={{ stopColor: '#fff', stopOpacity: 0.6 }} />
                            </linearGradient>
                          </defs>
                          <path
                            d="M50,85 C50,85 15,60 15,40 C15,25 25,15 35,15 C42,15 47,20 50,25 C53,20 58,15 65,15 C75,15 85,25 85,40 C85,60 50,85 50,85 Z"
                            fill={`url(#heart-${card.id})`}
                          />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl flex items-center justify-center hover:from-gray-300 hover:to-gray-400 transition-colors">
                        <span className="text-2xl sm:text-4xl">❓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={resetGame}
                  variant="outline"
                  className="flex-1 border-2"
                >
                  Cambiar Dificultad
                </Button>
                <Button
                  onClick={() => startGame(difficulty)}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
                >
                  Reiniciar
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
