import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Heart, Star, TrendingUp, Calendar, Crown, Sparkles, Award } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface StatsProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  max?: number;
}

export default function Stats({ isOpen, onClose }: StatsProps) {
  const { coins, gems, level, xp, premiumTier } = useCurrency();
  const [stats, setStats] = useState({
    daysStreak: 7,
    gamesPlayed: 142,
    drawingsSaved: 38,
    photosShared: 56,
    messagesExchanged: 1247,
    totalCoinsEarned: 3450,
    totalGemsEarned: 87,
    relationshipDays: 365,
  });

  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: "a1", name: "Primera Semana", description: "7 días consecutivos", icon: "🔥", unlocked: true },
    { id: "a2", name: "Artista del Amor", description: "50 dibujos creados", icon: "🎨", unlocked: false, progress: 38, max: 50 },
    { id: "a3", name: "Jugador Pro", description: "100 juegos completados", icon: "🎮", unlocked: true },
    { id: "a4", name: "Fotógrafo Romántico", description: "100 fotos compartidas", icon: "📸", unlocked: false, progress: 56, max: 100 },
    { id: "a5", name: "Comunicador", description: "1000 mensajes enviados", icon: "💬", unlocked: true },
    { id: "a6", name: "Coleccionista", description: "20 stickers desbloqueados", icon: "✨", unlocked: false, progress: 12, max: 20 },
    { id: "a7", name: "Primer Año", description: "365 días juntos", icon: "❤️", unlocked: true },
    { id: "a8", name: "Millonario", description: "5000 monedas ganadas", icon: "💰", unlocked: false, progress: 3450, max: 5000 },
    { id: "a9", name: "Coleccionista de Gemas", description: "100 gemas totales", icon: "💎", unlocked: false, progress: 87, max: 100 },
  ]);

  const xpNeeded = level * 100;
  const xpProgress = (xp / xpNeeded) * 100;

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-w-full h-full sm:h-auto p-0">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <Trophy className="absolute top-2 left-10 w-10 h-10 text-white animate-pulse" />
            <Star className="absolute bottom-4 right-10 w-8 h-8 text-white animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Estadísticas y Logros</h2>
                <p className="text-sm text-white/90">Tu progreso como pareja</p>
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

        <div className="p-6 overflow-y-auto max-h-[calc(100vh-200px)] space-y-6">
          {/* Profile Card */}
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-300 rounded-2xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-4xl">
                  ❤️
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Nivel {level}</h3>
                  <p className="text-gray-700">Pareja {premiumTier !== 'free' ? 'Premium' : 'Gratis'}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xl">💰</span>
                    <span className="font-bold text-gray-900">{coins}</span>
                    <span className="text-xl ml-2">💎</span>
                    <span className="font-bold text-gray-900">{gems}</span>
                  </div>
                </div>
              </div>
              {premiumTier !== 'free' && (
                <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full flex items-center gap-1 font-bold text-sm">
                  <Crown className="w-4 h-4" />
                  {premiumTier.toUpperCase()}
                </div>
              )}
            </div>

            {/* XP Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-gray-700">Progreso al Nivel {level + 1}</span>
                <span className="text-sm text-gray-600">{xp}/{xpNeeded} XP</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-purple-600 to-pink-600 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${xpProgress}%` }}
                >
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">Estadísticas Generales</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">🔥</div>
                <div className="text-2xl font-bold text-gray-900">{stats.daysStreak}</div>
                <div className="text-xs text-gray-600">Días Seguidos</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">🎮</div>
                <div className="text-2xl font-bold text-gray-900">{stats.gamesPlayed}</div>
                <div className="text-xs text-gray-600">Juegos Jugados</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">🎨</div>
                <div className="text-2xl font-bold text-gray-900">{stats.drawingsSaved}</div>
                <div className="text-xs text-gray-600">Dibujos Guardados</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">📸</div>
                <div className="text-2xl font-bold text-gray-900">{stats.photosShared}</div>
                <div className="text-xs text-gray-600">Fotos Compartidas</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">💬</div>
                <div className="text-2xl font-bold text-gray-900">{stats.messagesExchanged}</div>
                <div className="text-xs text-gray-600">Mensajes</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">💰</div>
                <div className="text-2xl font-bold text-gray-900">{stats.totalCoinsEarned}</div>
                <div className="text-xs text-gray-600">Monedas Ganadas</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">💎</div>
                <div className="text-2xl font-bold text-gray-900">{stats.totalGemsEarned}</div>
                <div className="text-xs text-gray-600">Gemas Ganadas</div>
              </div>
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">❤️</div>
                <div className="text-2xl font-bold text-gray-900">{stats.relationshipDays}</div>
                <div className="text-xs text-gray-600">Días Juntos</div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900">Logros</h3>
              <div className="text-sm text-gray-600">
                {unlockedCount}/{achievements.length} desbloqueados
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`relative border-2 rounded-xl p-4 transition-all ${
                    achievement.unlocked
                      ? 'bg-gradient-to-br from-yellow-100 to-orange-100 border-yellow-400'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  {achievement.unlocked && (
                    <div className="absolute -top-2 -right-2">
                      <div className="bg-green-500 text-white p-1 rounded-full">
                        <Award className="w-4 h-4" />
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-2">
                    <div className={`text-5xl mb-2 ${!achievement.unlocked && 'grayscale opacity-50'}`}>
                      {achievement.icon}
                    </div>
                    <h4 className="font-bold text-gray-900 text-sm">{achievement.name}</h4>
                    <p className="text-xs text-gray-600">{achievement.description}</p>
                  </div>

                  {!achievement.unlocked && achievement.progress !== undefined && achievement.max !== undefined && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-600">{achievement.progress}/{achievement.max}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${(achievement.progress / achievement.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Info */}
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-700">
              <Heart className="w-4 h-4 inline mr-1 text-red-500" />
              Sigue jugando y compartiendo momentos para desbloquear más logros
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
