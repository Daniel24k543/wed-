import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Play, Gift, Clock, Sparkles } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface RewardedAdProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RewardedAd({ isOpen, onClose }: RewardedAdProps) {
  const { addCoins, addGems } = useCurrency();
  const [watching, setWatching] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const [canClaim, setCanClaim] = useState(false);
  const [todayAds, setTodayAds] = useState(() => {
    const saved = localStorage.getItem('duolove_ads_today');
    const data = saved ? JSON.parse(saved) : { count: 0, date: '' };
    const today = new Date().toDateString();
    
    if (data.date !== today) {
      return { count: 0, date: today };
    }
    return data;
  });

  const MAX_DAILY_ADS = 10;

  const watchAd = () => {
    if (todayAds.count >= MAX_DAILY_ADS) {
      alert('Has alcanzado el límite diario de anuncios');
      return;
    }

    setWatching(true);
    setCountdown(15);
    setCanClaim(false);
  };

  useEffect(() => {
    if (!watching) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanClaim(true);
    }
  }, [watching, countdown]);

  const claimReward = () => {
    const reward = Math.floor(Math.random() * 3) + 1; // 1-3 reward types
    
    if (reward === 1) {
      // 50 coins
      addCoins(50);
      alert('¡Has ganado 50 monedas! 💰');
    } else if (reward === 2) {
      // 2 gems
      addGems(2);
      alert('¡Has ganado 2 gemas! 💎');
    } else {
      // 100 coins
      addCoins(100);
      alert('¡Has ganado 100 monedas! 💰✨');
    }

    const newCount = todayAds.count + 1;
    const today = new Date().toDateString();
    const newData = { count: newCount, date: today };
    
    setTodayAds(newData);
    localStorage.setItem('duolove_ads_today', JSON.stringify(newData));

    setWatching(false);
    setCanClaim(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-w-full p-0">
        {!watching ? (
          <>
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 relative overflow-hidden">
              <div className="absolute inset-0 opacity-20">
                <Sparkles className="absolute top-2 right-10 w-6 h-6 text-white animate-pulse" />
                <Gift className="absolute bottom-4 left-10 w-8 h-8 text-white animate-pulse" style={{ animationDelay: '0.5s' }} />
              </div>

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                    <Play className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Anuncios con Recompensa</h2>
                    <p className="text-sm text-white/90">Ve anuncios y gana premios</p>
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
            </div>

            <div className="p-6 space-y-6">
              {/* Daily Progress */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900">Anuncios de hoy</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {todayAds.count}/{MAX_DAILY_ADS}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(todayAds.count / MAX_DAILY_ADS) * 100}%` }}
                  />
                </div>
              </div>

              {/* Rewards Info */}
              <div className="space-y-3">
                <h3 className="font-bold text-gray-900">Posibles Recompensas:</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gradient-to-br from-yellow-100 to-orange-100 border-2 border-yellow-300 rounded-xl p-4 text-center">
                    <div className="text-4xl mb-2">💰</div>
                    <div className="font-bold text-gray-900">50</div>
                    <div className="text-xs text-gray-600">Monedas</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-100 to-cyan-100 border-2 border-blue-300 rounded-xl p-4 text-center">
                    <div className="text-4xl mb-2">💎</div>
                    <div className="font-bold text-gray-900">2</div>
                    <div className="text-xs text-gray-600">Gemas</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-300 rounded-xl p-4 text-center relative overflow-hidden">
                    <Sparkles className="absolute top-1 right-1 w-4 h-4 text-purple-600" />
                    <div className="text-4xl mb-2">💰</div>
                    <div className="font-bold text-gray-900">100</div>
                    <div className="text-xs text-gray-600">¡Bonus!</div>
                  </div>
                </div>
              </div>

              {/* Watch Button */}
              <Button
                onClick={watchAd}
                disabled={todayAds.count >= MAX_DAILY_ADS}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-6 text-lg"
              >
                {todayAds.count >= MAX_DAILY_ADS ? (
                  <>
                    <Clock className="w-5 h-5 mr-2" />
                    Vuelve mañana
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Ver Anuncio (15s)
                  </>
                )}
              </Button>

              {/* Info */}
              <div className="text-xs text-gray-600 text-center">
                Los anuncios ayudan a mantener DuoLove gratis para todos ❤️
              </div>
            </div>
          </>
        ) : (
          <div className="relative">
            {/* Ad Simulation */}
            <div className="bg-gray-900 text-white p-8 min-h-[400px] flex flex-col items-center justify-center">
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold">
                {countdown > 0 ? `${countdown}s` : '¡Listo!'}
              </div>

              <div className="text-center space-y-6">
                {/* Fake Ad Content */}
                <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-8 rounded-2xl">
                  <h3 className="text-3xl font-bold mb-4">¡Oferta Especial!</h3>
                  <p className="text-lg mb-4">Mejora tu experiencia DuoLove</p>
                  <div className="text-6xl mb-4">💎</div>
                  <p className="text-sm opacity-80">Este es un anuncio de demostración</p>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${((15 - countdown) / 15) * 100}%` }}
                  />
                </div>

                {/* Claim Button */}
                {canClaim && (
                  <Button
                    onClick={claimReward}
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold px-8 py-6 text-lg animate-bounce"
                  >
                    <Gift className="w-6 h-6 mr-2" />
                    Reclamar Recompensa
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
