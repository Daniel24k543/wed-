import { useEffect, useState } from 'react';
import { GiftItem } from './GiftShop';

interface GiftAnimationProps {
  gift: GiftItem;
  sender: string;
  onComplete?: () => void;
}

export default function GiftAnimation({ gift, sender, onComplete }: GiftAnimationProps) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      onComplete?.();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      {/* Confetti Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute animate-confetti"
            style={{
              left: `${Math.random() * 100}%`,
              top: '-10px',
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          >
            {['❤️', '💕', '💝', '✨', '⭐', '🎉', '🎊'][Math.floor(Math.random() * 7)]}
          </div>
        ))}
      </div>

      {/* Main Gift Card */}
      <div className="relative bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl animate-scaleIn">
        {/* Sparkle Border */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 opacity-50 blur-xl animate-pulse"></div>

        <div className="relative">
          {/* Gift Animation */}
          <div className="text-center mb-6">
            <div className="inline-block animate-float">
              <div className="text-8xl mb-4 filter drop-shadow-2xl">
                {gift.animation.split('').map((emoji, i) => (
                  <span
                    key={i}
                    className="inline-block"
                    style={{
                      animation: 'bounce 0.8s ease-in-out infinite',
                      animationDelay: `${i * 0.15}s`,
                    }}
                  >
                    {emoji}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Gift Info */}
          <div className="text-center space-y-3">
            <div className="inline-block bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-1 rounded-full text-sm font-bold animate-pulse">
              ¡Nuevo Regalo!
            </div>

            <h2 className="text-3xl font-bold text-gray-900 animate-slideUp">
              {gift.name}
            </h2>

            <p className="text-gray-600 text-sm animate-slideUp" style={{ animationDelay: '0.1s' }}>
              {gift.description}
            </p>

            {/* Sender */}
            <div className="pt-4 border-t border-gray-200 animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <p className="text-sm text-gray-500">De parte de</p>
              <p className="text-xl font-bold text-pink-600">{sender} 💕</p>
            </div>

            {/* Hearts */}
            <div className="flex justify-center gap-2 pt-4 animate-slideUp" style={{ animationDelay: '0.3s' }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="text-2xl animate-heartBeat"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  ❤️
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.5) rotate(-10deg);
          }
          to {
            opacity: 1;
            transform: scale(1) rotate(0deg);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.3); }
          50% { transform: scale(1); }
        }

        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .animate-slideUp {
          animation: slideUp 0.5s ease-out forwards;
        }

        .animate-float {
          animation: float 2s ease-in-out infinite;
        }

        .animate-heartBeat {
          animation: heartBeat 1.5s ease-in-out infinite;
        }

        .animate-confetti {
          animation: confetti linear forwards;
        }
      `}</style>
    </div>
  );
}
