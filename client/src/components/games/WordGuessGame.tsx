import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Sparkles, Users, Timer } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface WordGuessGameProps {
  isOpen: boolean;
  onClose: () => void;
}

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  words: number;
  maxWrong: number;
  timePerWord: number;
  coins: number;
  xp: number;
  stars: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { words: 5, maxWrong: 8, timePerWord: 90, coins: 95, xp: 60, stars: 1 },
    normal: { words: 8, maxWrong: 6, timePerWord: 75, coins: 170, xp: 120, stars: 2 },
    hard: { words: 12, maxWrong: 5, timePerWord: 60, coins: 340, xp: 240, stars: 3 },
  };
  return configs[diff];
};

const allWords = [
  { word: "AMOR", hint: "Sentimiento profundo" },
  { word: "BESO", hint: "Gesto de cariño" },
  { word: "CORAZON", hint: "Símbolo del amor" },
  { word: "ABRAZO", hint: "Contacto afectuoso" },
  { word: "ROMANCE", hint: "Relación amorosa" },
  { word: "PASION", hint: "Sentimiento intenso" },
  { word: "CARIÑO", hint: "Afecto y ternura" },
  { word: "TERNURA", hint: "Delicadeza en el trato" },
  { word: "FELIZ", hint: "Estado de alegría" },
  { word: "JUNTOS", hint: "En compañía" },
  { word: "PAREJA", hint: "Dos personas unidas" },
  { word: "DULCE", hint: "Sabor agradable" },
];

export default function WordGuessGame({ isOpen, onClose }: WordGuessGameProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [gameWords, setGameWords] = useState<typeof allWords>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<'player1' | 'player2'>('player1');
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      const shuffled = [...allWords].sort(() => Math.random() - 0.5);
      setGameWords(shuffled.slice(0, cfg.words));
      setTimeLeft(cfg.timePerWord);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!gameStarted || gameOver || timeLeft <= 0) return;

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
  }, [gameStarted, gameOver, timeLeft]);

  useEffect(() => {
    if (!config || !gameWords.length || !gameStarted) return;

    const currentWord = gameWords[currentWordIndex].word;
    const allGuessed = currentWord.split("").every(letter => guessedLetters.includes(letter));
    
    if (allGuessed) {
      setScores(prev => ({
        ...prev,
        [currentPlayer]: prev[currentPlayer] + 1
      }));

      setTimeout(() => {
        if (currentWordIndex < gameWords.length - 1) {
          setCurrentWordIndex(prev => prev + 1);
          setCurrentPlayer(currentPlayer === 'player1' ? 'player2' : 'player1');
          setGuessedLetters([]);
          setWrongGuesses(0);
          setTimeLeft(config.timePerWord);
        } else {
          finishGame();
        }
      }, 1500);
    }
  }, [guessedLetters, config, gameWords, gameStarted]);

  useEffect(() => {
    if (config && wrongGuesses >= config.maxWrong) {
      handleTimeout();
    }
  }, [wrongGuesses, config]);

  const handleTimeout = () => {
    if (!config) return;

    setTimeout(() => {
      if (currentWordIndex < gameWords.length - 1) {
        setCurrentWordIndex(prev => prev + 1);
        setCurrentPlayer(currentPlayer === 'player1' ? 'player2' : 'player1');
        setGuessedLetters([]);
        setWrongGuesses(0);
        setTimeLeft(config.timePerWord);
      } else {
        finishGame();
      }
    }, 1500);
  };

  const handleLetterClick = (letter: string) => {
    if (guessedLetters.includes(letter)) return;

    setGuessedLetters([...guessedLetters, letter]);

    if (!gameWords[currentWordIndex].word.includes(letter)) {
      setWrongGuesses(wrongGuesses + 1);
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
      message = '¡Empate! 📝';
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
    setGameWords([]);
    setCurrentWordIndex(0);
    setCurrentPlayer('player1');
    setScores({ player1: 0, player2: 0 });
    setGuessedLetters([]);
    setWrongGuesses(0);
    setTimeLeft(0);
    setGameStarted(false);
    setGameOver(false);
  };

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-3 rounded-xl">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Adivina la Palabra Dúo</h2>
                  <p className="text-sm text-gray-600">Compite adivinando palabras</p>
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
                <p className="text-green-700 text-sm mb-3">5 palabras • 90s/palabra • 8 errores</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+95💰</span>
                  <span className="text-blue-700">+60 XP</span>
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
                <p className="text-yellow-700 text-sm mb-3">8 palabras • 75s/palabra • 6 errores</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+170💰</span>
                  <span className="text-blue-700">+120 XP</span>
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
                <p className="text-red-700 text-sm mb-3">12 palabras • 60s/palabra • 5 errores</p>
                <div className="flex gap-3 text-sm font-semibold">
                  <span className="text-yellow-700">+340💰</span>
                  <span className="text-blue-700">+240 XP</span>
                </div>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!gameWords.length) return null;

  const currentWord = gameWords[currentWordIndex].word;
  const currentHint = gameWords[currentWordIndex].hint;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-w-full p-0">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Adivina la Palabra Dúo</h2>
                <p className="text-sm text-white/90">Palabra {currentWordIndex + 1}/{gameWords.length}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className={`bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center ${timeLeft <= 10 ? 'animate-pulse' : ''}`}>
              <Timer className={`w-5 h-5 mx-auto mb-1 ${timeLeft <= 10 ? 'text-red-300' : 'text-white'}`} />
              <div className={`text-2xl font-bold ${timeLeft <= 10 ? 'text-red-300' : 'text-white'}`}>{timeLeft}s</div>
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

        <div className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50">
          {!gameOver ? (
            <div className="space-y-6">
              <div className="flex justify-center gap-2">
                {Array.from({ length: config?.maxWrong || 6 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-6 h-6 rounded-full ${i < wrongGuesses ? 'bg-red-400' : 'bg-gray-200'}`}
                  />
                ))}
              </div>

              <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4 text-center">
                <p className="text-sm text-purple-600 font-semibold mb-1">Pista:</p>
                <p className="text-lg text-gray-700">{currentHint}</p>
              </div>

              <div className="flex justify-center gap-2 flex-wrap">
                {currentWord.split("").map((letter, index) => (
                  <div
                    key={index}
                    className={`w-12 h-16 rounded-lg border-2 flex items-center justify-center text-2xl font-bold transition-all ${
                      guessedLetters.includes(letter)
                        ? "bg-gradient-to-br from-indigo-400 to-purple-400 border-indigo-500 text-white scale-110"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    {guessedLetters.includes(letter) ? letter : ""}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {alphabet.map(letter => {
                  const isGuessed = guessedLetters.includes(letter);
                  const isCorrect = isGuessed && currentWord.includes(letter);
                  const isWrong = isGuessed && !currentWord.includes(letter);

                  return (
                    <button
                      key={letter}
                      onClick={() => handleLetterClick(letter)}
                      disabled={isGuessed}
                      className={`aspect-square rounded-lg font-bold text-lg transition-all transform hover:scale-110 ${
                        isCorrect
                          ? "bg-gradient-to-br from-green-400 to-green-600 text-white"
                          : isWrong
                          ? "bg-gradient-to-br from-red-400 to-red-600 text-white opacity-50"
                          : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-200"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                {scores.player1 === scores.player2 ? '¡Empate! 📝' : scores.player1 > scores.player2 ? '¡Jugador 1 Gana! 👨🏆' : '¡Jugador 2 Gana! 👩🏆'}
              </h3>
              <div className="flex justify-center gap-8 text-xl font-bold mb-6">
                <div>👨 {scores.player1} palabras</div>
                <div>👩 {scores.player2} palabras</div>
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold px-8 py-3"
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
