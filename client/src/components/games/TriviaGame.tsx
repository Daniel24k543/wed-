import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Brain } from "lucide-react";

interface TriviaGameProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  category: string;
}

const questions: Question[] = [
  {
    question: "¿Cuál es el símbolo más conocido del amor?",
    options: ["Una estrella", "Un corazón", "Una flor", "Un anillo"],
    correctIndex: 1,
    category: "Símbolos",
  },
  {
    question: "¿Qué hormona se conoce como la 'hormona del amor'?",
    options: ["Dopamina", "Serotonina", "Oxitocina", "Adrenalina"],
    correctIndex: 2,
    category: "Ciencia",
  },
  {
    question: "¿En qué mes se celebra San Valentín?",
    options: ["Enero", "Febrero", "Marzo", "Abril"],
    correctIndex: 1,
    category: "Celebraciones",
  },
  {
    question: "¿Qué flor es el símbolo tradicional del amor romántico?",
    options: ["Tulipán", "Margarita", "Rosa roja", "Lirio"],
    correctIndex: 2,
    category: "Símbolos",
  },
  {
    question: "¿Cuál es el dios romano del amor?",
    options: ["Cupido", "Marte", "Júpiter", "Neptuno"],
    correctIndex: 0,
    category: "Mitología",
  },
  {
    question: "¿Qué color se asocia tradicionalmente con el amor?",
    options: ["Azul", "Verde", "Rojo", "Amarillo"],
    correctIndex: 2,
    category: "Símbolos",
  },
  {
    question: "¿Qué significa 'Te amo' en francés?",
    options: ["Ti amo", "Je t'aime", "Te quiero", "I love you"],
    correctIndex: 1,
    category: "Idiomas",
  },
  {
    question: "¿En qué dedo tradicionalmente se lleva el anillo de compromiso?",
    options: ["Índice", "Medio", "Anular", "Meñique"],
    correctIndex: 2,
    category: "Tradiciones",
  },
  {
    question: "¿Qué órgano se considera el centro de las emociones amorosas?",
    options: ["Cerebro", "Corazón", "Estómago", "Hígado"],
    correctIndex: 1,
    category: "Cultura",
  },
  {
    question: "¿Cuántos besos se dan en el cuento de 'La Bella Durmiente'?",
    options: ["Ninguno", "Uno", "Dos", "Tres"],
    correctIndex: 1,
    category: "Cuentos",
  },
];

export default function TriviaGame({ isOpen, onClose }: TriviaGameProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];

  useEffect(() => {
    if (isOpen && gameOver) {
      resetGame();
    }
  }, [isOpen]);

  const resetGame = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setGameOver(false);
  };

  const handleAnswerClick = (index: number) => {
    if (showFeedback) return;

    setSelectedAnswer(index);
    setShowFeedback(true);

    if (index === currentQuestion.correctIndex) {
      setScore(score + 100);
    }

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      } else {
        setGameOver(true);
      }
    }, 2000);
  };

  const getReward = () => {
    return Math.floor(score * 1.5);
  };

  const getPerformanceMessage = () => {
    const percentage = (score / (questions.length * 100)) * 100;
    if (percentage === 100) return "¡Perfecto! 🌟";
    if (percentage >= 80) return "¡Excelente! 🎉";
    if (percentage >= 60) return "¡Muy bien! 👏";
    if (percentage >= 40) return "¡Buen intento! 💪";
    return "¡Sigue practicando! 📚";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-w-full h-full sm:h-auto p-0">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Trivia del Amor</h2>
              <p className="text-sm text-white/90">
                Pregunta {currentQuestionIndex + 1}/{questions.length} | Puntos: {score}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>

        <div className="p-6">
          {!gameOver ? (
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-orange-400 to-red-400 h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>

              {/* Category Badge */}
              <div className="flex justify-center">
                <div className="bg-orange-100 border-2 border-orange-300 rounded-full px-4 py-1">
                  <p className="text-sm font-semibold text-orange-700">
                    {currentQuestion.category}
                  </p>
                </div>
              </div>

              {/* Question */}
              <div className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 rounded-2xl p-6 text-center">
                <svg width="60" height="60" viewBox="0 0 60 60" className="mx-auto mb-4">
                  <circle cx="30" cy="30" r="25" fill="#fb923c" opacity="0.2" />
                  <text
                    x="30"
                    y="40"
                    textAnchor="middle"
                    fontSize="32"
                    fontWeight="bold"
                    fill="#ea580c"
                  >
                    ?
                  </text>
                </svg>
                <p className="text-xl font-bold text-gray-800">
                  {currentQuestion.question}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrect = index === currentQuestion.correctIndex;
                  const showCorrect = showFeedback && isCorrect;
                  const showWrong = showFeedback && isSelected && !isCorrect;

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswerClick(index)}
                      disabled={showFeedback}
                      className={`group relative p-4 rounded-xl border-2 text-left transition-all transform hover:scale-102 disabled:cursor-not-allowed ${
                        showCorrect
                          ? "bg-green-100 border-green-500 scale-102"
                          : showWrong
                          ? "bg-red-100 border-red-500"
                          : "bg-white border-gray-300 hover:border-orange-400 hover:bg-orange-50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Option Letter */}
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                            showCorrect
                              ? "bg-green-500 text-white"
                              : showWrong
                              ? "bg-red-500 text-white"
                              : "bg-gradient-to-br from-orange-400 to-red-400 text-white group-hover:from-orange-500 group-hover:to-red-500"
                          }`}
                        >
                          {String.fromCharCode(65 + index)}
                        </div>

                        {/* Option Text */}
                        <span className="flex-1 font-semibold text-gray-800">
                          {option}
                        </span>

                        {/* Feedback Icon */}
                        {showCorrect && (
                          <svg width="30" height="30" viewBox="0 0 30 30">
                            <circle cx="15" cy="15" r="12" fill="#22c55e" />
                            <path
                              d="M10,15 L13,18 L20,11"
                              stroke="white"
                              strokeWidth="3"
                              fill="none"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                        {showWrong && (
                          <svg width="30" height="30" viewBox="0 0 30 30">
                            <circle cx="15" cy="15" r="12" fill="#ef4444" />
                            <path
                              d="M10,10 L20,20 M20,10 L10,20"
                              stroke="white"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Feedback Message */}
              {showFeedback && (
                <div
                  className={`text-center text-lg font-bold ${
                    selectedAnswer === currentQuestion.correctIndex
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {selectedAnswer === currentQuestion.correctIndex
                    ? "¡Correcto! +100 puntos 🎉"
                    : "Incorrecto 😔"}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
              <h3 className="text-3xl font-bold text-gray-800 mb-2">
                {getPerformanceMessage()}
              </h3>
              <p className="text-lg text-gray-600 mb-2">
                Respondiste correctamente {score / 100} de {questions.length} preguntas
              </p>
              <p className="text-2xl font-bold text-orange-600 mb-4">
                {score} puntos totales
              </p>
              <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4 mb-6">
                <p className="text-2xl font-bold text-yellow-700">
                  +{getReward()} monedas 💰
                </p>
                <p className="text-sm text-yellow-600">
                  +{Math.floor(score / 100)} gemas 💎
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={resetGame}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3"
                >
                  Jugar de nuevo
                </Button>
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1 border-2 py-3"
                >
                  Cerrar
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
