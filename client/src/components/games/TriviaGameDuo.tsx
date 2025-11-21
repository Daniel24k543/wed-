import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Brain, Users, Trophy, Timer, Star, Heart } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface TriviaGameDuoProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Question {
  question: string;
  options: string[];
  correct: number;
  category: string;
}

const triviaQuestions: Question[] = [
  // Preguntas de Amor
  { question: "¿Cuál es el símbolo universal del amor?", options: ["Estrella", "Corazón", "Rosa", "Anillo"], correct: 1, category: "Amor" },
  { question: "¿Qué día se celebra San Valentín?", options: ["12 Feb", "14 Feb", "15 Feb", "16 Feb"], correct: 1, category: "Amor" },
  { question: "¿Qué flor es más asociada con el romance?", options: ["Tulipán", "Girasol", "Rosa Roja", "Margarita"], correct: 2, category: "Amor" },
  
  // Cultura de Parejas
  { question: "¿Cuántos años es una Boda de Plata?", options: ["15 años", "20 años", "25 años", "30 años"], correct: 2, category: "Aniversarios" },
  { question: "¿Qué significa 'Te amo' en francés?", options: ["Je t'adore", "Je t'aime", "Mon amour", "Ma chérie"], correct: 1, category: "Idiomas" },
  { question: "¿Dónde se origina la tradición del anillo de compromiso?", options: ["Francia", "Italia", "Egipto", "Grecia"], correct: 2, category: "Tradiciones" },
  
  // Entretenimiento
  { question: "¿Película romántica más taquillera de la historia?", options: ["Titanic", "La La Land", "El Diario", "Crepúsculo"], correct: 0, category: "Cine" },
  { question: "¿Qué pareja de Disney es la más icónica?", options: ["Bella y Bestia", "Cenicienta y Príncipe", "Ariel y Eric", "Mickey y Minnie"], correct: 3, category: "Disney" },
  
  // Diversión
  { question: "¿Qué se regala en el primer aniversario según tradición?", options: ["Papel", "Madera", "Algodón", "Cuero"], correct: 0, category: "Tradiciones" },
  { question: "¿Cuál es la canción más popular para bodas?", options: ["Ave María", "Canon en D", "Marcha Nupcial", "A Thousand Years"], correct: 2, category: "Música" },
  
  // Más preguntas
  { question: "¿En qué dedo va el anillo de compromiso?", options: ["Índice izquierdo", "Anular izquierdo", "Anular derecho", "Meñique"], correct: 1, category: "Tradiciones" },
  { question: "¿Qué color representa la pasión?", options: ["Rosa", "Rojo", "Púrpura", "Naranja"], correct: 1, category: "Colores" },
  { question: "¿Cuál es el mes más popular para bodas?", options: ["Mayo", "Junio", "Septiembre", "Diciembre"], correct: 1, category: "Bodas" },
  { question: "¿Qué animal representa amor eterno?", options: ["Cisnes", "Palomas", "Mariposas", "Delfines"], correct: 0, category: "Naturaleza" },
  { question: "¿En qué país se inventó el beso francés?", options: ["Francia", "Italia", "España", "Grecia"], correct: 0, category: "Curiosidades" },
];

type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  questions: number;
  timePerQuestion: number;
  coins: number;
  xp: number;
  stars: number;
}

const getDifficultyConfig = (diff: Difficulty): DifficultyConfig => {
  const configs = {
    easy: { questions: 5, timePerQuestion: 15, coins: 80, xp: 50, stars: 1 },
    normal: { questions: 8, timePerQuestion: 12, coins: 150, xp: 100, stars: 2 },
    hard: { questions: 12, timePerQuestion: 10, coins: 300, xp: 200, stars: 3 },
  };
  return configs[diff];
};

export default function TriviaGameDuo({ isOpen, onClose }: TriviaGameDuoProps) {
  const { addCoins, addXP } = useCurrency();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [config, setConfig] = useState<DifficultyConfig | null>(null);
  const [gameQuestions, setGameQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<'player1' | 'player2'>('player1');
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (difficulty && !gameStarted) {
      const cfg = getDifficultyConfig(difficulty);
      setConfig(cfg);
      
      // Select random questions
      const shuffled = [...triviaQuestions].sort(() => Math.random() - 0.5);
      setGameQuestions(shuffled.slice(0, cfg.questions));
      setTimeLeft(cfg.timePerQuestion);
      setGameStarted(true);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!gameStarted || gameOver || showResult || timeLeft <= 0) return;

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
  }, [gameStarted, gameOver, showResult, timeLeft]);

  const handleTimeout = () => {
    setShowResult(true);
    setTimeout(() => {
      nextTurn();
    }, 2000);
  };

  const handleAnswer = (answerIndex: number) => {
    if (showResult) return;

    setSelectedAnswer(answerIndex);
    const isCorrect = answerIndex === gameQuestions[currentQuestion].correct;

    if (isCorrect) {
      setScores(prev => ({
        ...prev,
        [currentPlayer]: prev[currentPlayer] + 1
      }));
    }

    setShowResult(true);
    setTimeout(() => {
      nextTurn();
    }, 2000);
  };

  const nextTurn = () => {
    setShowResult(false);
    setSelectedAnswer(null);

    if (currentQuestion + 1 >= gameQuestions.length) {
      finishGame();
      return;
    }

    setCurrentQuestion(prev => prev + 1);
    setCurrentPlayer(currentPlayer === 'player1' ? 'player2' : 'player1');
    setTimeLeft(config?.timePerQuestion || 15);
  };

  const finishGame = () => {
    if (!config) return;
    
    setGameOver(true);
    const winner = scores.player1 > scores.player2 ? 'player1' : scores.player2 > scores.player1 ? 'player2' : 'tie';
    
    let message = '';
    let totalCoins = 0;
    let totalXP = 0;

    if (winner === 'tie') {
      message = '¡Empate perfecto! 💑';
      totalCoins = Math.floor(config.coins * 1.5);
      totalXP = Math.floor(config.xp * 1.5);
    } else {
      const winnerName = winner === 'player1' ? 'Jugador 1' : 'Jugador 2';
      message = `¡${winnerName} es el maestro! 🧠`;
      totalCoins = config.coins;
      totalXP = config.xp;
    }

    // Bonus por juego en pareja
    totalCoins = Math.floor(totalCoins * 1.3);
    totalXP = Math.floor(totalXP * 1.3);

    addCoins(totalCoins);
    addXP(totalXP);

    alert(`${message}\n+${totalCoins}💰\n+${totalXP} XP\n${'⭐'.repeat(config.stars)}\n🎉 Bonus Pareja +30%`);
  };

  const resetGame = () => {
    setDifficulty(null);
    setConfig(null);
    setGameStarted(false);
    setGameOver(false);
    setGameQuestions([]);
    setCurrentQuestion(0);
    setCurrentPlayer('player1');
    setScores({ player1: 0, player2: 0 });
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(0);
  };

  if (!difficulty) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-3 rounded-xl">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Trivia Dúo</h2>
                  <p className="text-sm text-gray-600">¿Quién sabe más?</p>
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
                <p className="text-green-700 text-sm mb-3">5 preguntas • 15s por pregunta</p>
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
                <p className="text-yellow-700 text-sm mb-3">8 preguntas • 12s por pregunta</p>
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
                <p className="text-red-700 text-sm mb-3">12 preguntas • 10s por pregunta</p>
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

  if (gameQuestions.length === 0) return null;

  const currentQ = gameQuestions[currentQuestion];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-w-full p-0">
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Trivia Dúo</h2>
                <p className="text-sm text-white/90">Pregunta {currentQuestion + 1}/{gameQuestions.length}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className={`bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center ${timeLeft <= 5 ? 'animate-pulse' : ''}`}>
              <Timer className={`w-5 h-5 mx-auto mb-1 ${timeLeft <= 5 ? 'text-red-300' : 'text-white'}`} />
              <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-300' : 'text-white'}`}>
                {timeLeft}s
              </div>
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
            <>
              {/* Category */}
              <div className="text-center mb-4">
                <span className="bg-purple-200 text-purple-800 px-4 py-1 rounded-full text-sm font-bold">
                  {currentQ.category}
                </span>
              </div>

              {/* Question */}
              <div className="bg-white rounded-xl p-6 mb-6 shadow-lg border-2 border-purple-200">
                <h3 className="text-xl font-bold text-gray-900 text-center">
                  {currentQ.question}
                </h3>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 gap-3">
                {currentQ.options.map((option, index) => {
                  let buttonClass = "w-full p-4 rounded-xl font-semibold text-lg transition-all hover:scale-105 ";
                  
                  if (showResult) {
                    if (index === currentQ.correct) {
                      buttonClass += "bg-gradient-to-r from-green-400 to-green-600 text-white";
                    } else if (index === selectedAnswer) {
                      buttonClass += "bg-gradient-to-r from-red-400 to-red-600 text-white";
                    } else {
                      buttonClass += "bg-gray-200 text-gray-500";
                    }
                  } else {
                    buttonClass += "bg-white border-2 border-purple-300 hover:border-purple-500 text-gray-800";
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswer(index)}
                      disabled={showResult}
                      className={buttonClass}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {showResult && index === currentQ.correct && <Trophy className="w-6 h-6" />}
                        {showResult && index === selectedAnswer && index !== currentQ.correct && <X className="w-6 h-6" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {showResult && (
                <div className="mt-4 text-center">
                  <p className="text-lg font-bold text-purple-700">
                    {selectedAnswer === currentQ.correct ? '¡Correcto! 🎉' : '¡Incorrecto! 😔'}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-4">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500" />
              <h3 className="text-3xl font-bold text-gray-900">
                {scores.player1 === scores.player2 
                  ? '¡Empate! 💑' 
                  : scores.player1 > scores.player2 
                    ? '¡Jugador 1 Gana! 👨🏆' 
                    : '¡Jugador 2 Gana! 👩🏆'}
              </h3>
              <div className="flex justify-center gap-8 text-xl font-bold">
                <div>👨 {scores.player1} puntos</div>
                <div>👩 {scores.player2} puntos</div>
              </div>
              <Button
                onClick={resetGame}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold px-8 py-3 mt-4"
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
