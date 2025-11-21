import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Trophy, Heart, Star, TrendingUp, Calendar, Crown, Sparkles, Award, Zap, Target, Gift, Check, Lock, Image as ImageIcon, Palette, Frame, Sticker } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface BattlePassProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DailyMission {
  id: string;
  title: string;
  description: string;
  xp: number;
  coins: number;
  icon: string;
  completed: boolean;
}

interface BattlePassReward {
  level: number;
  free: {
    coins?: number;
    gems?: number;
    item?: string;
    type?: 'coins' | 'gems' | 'frame' | 'background' | 'sticker' | 'emoji' | 'badge' | 'effect' | 'theme';
  };
  premium: {
    coins?: number;
    gems?: number;
    item?: string;
    type?: 'coins' | 'gems' | 'frame' | 'background' | 'sticker' | 'emoji' | 'badge' | 'effect' | 'theme';
  };
}

const getDayName = () => {
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  return days[new Date().getDay()];
};

export default function BattlePass({ isOpen, onClose }: BattlePassProps) {
  const { addCoins, addGems, addXP, level, xp, premiumTier } = useCurrency();
  const [hasBattlePass, setHasBattlePass] = useState(false);
  const [currentTab, setCurrentTab] = useState<'missions' | 'pass' | 'rewards'>('missions');
  const [todaysMissions, setTodaysMissions] = useState<DailyMission[]>([]);
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('duolove_streak');
    return saved ? parseInt(saved) : 0;
  });

  useEffect(() => {
    const saved = localStorage.getItem('duolove_battle_pass');
    if (saved === 'true') setHasBattlePass(true);
    generateDailyMissions();
  }, []);

  const generateDailyMissions = () => {
    const dayName = getDayName();
    const missions: Record<string, DailyMission[]> = {
      'Lunes': [
        { id: 'm1', title: 'Buenos Días Amor', description: 'Envía el primer mensaje del día', xp: 10, coins: 20, icon: '☀️', completed: false },
        { id: 'm2', title: 'Dibujo Romántico', description: 'Crea un dibujo en la pizarra', xp: 15, coins: 30, icon: '🎨', completed: false },
        { id: 'm3', title: 'Sesión Larga', description: 'Pasen 15 minutos juntos en la app', xp: 20, coins: 50, icon: '⏰', completed: false },
        { id: 'm4', title: 'Regalo Especial', description: 'Envía un regalo a tu pareja', xp: 25, coins: 60, icon: '🎁', completed: false },
      ],
      'Martes': [
        { id: 't1', title: 'Artista del Amor', description: 'Usa 5 colores en la pizarra', xp: 15, coins: 35, icon: '🌈', completed: false },
        { id: 't2', title: 'Sticker Especial', description: 'Envía 3 stickers románticos', xp: 10, coins: 25, icon: '💕', completed: false },
        { id: 't3', title: 'Maestro de Juegos', description: 'Completa 2 mini-juegos', xp: 25, coins: 60, icon: '🎮', completed: false },
        { id: 't4', title: 'Chat Activo', description: 'Envía 20 mensajes', xp: 15, coins: 40, icon: '💬', completed: false },
      ],
      'Miércoles': [
        { id: 'w1', title: 'Racha de Victoria', description: 'Gana 3 juegos seguidos', xp: 30, coins: 70, icon: '🏆', completed: false },
        { id: 'w2', title: 'Desafío Difícil', description: 'Completa 1 juego en modo difícil', xp: 40, coins: 100, icon: '💪', completed: false },
        { id: 'w3', title: 'Duo Gamer', description: 'Jueguen ambos al mismo tiempo', xp: 35, coins: 80, icon: '🎯', completed: false },
        { id: 'w4', title: 'Personalización', description: 'Cambia el fondo de tu sala', xp: 20, coins: 45, icon: '🖼️', completed: false },
      ],
      'Jueves': [
        { id: 'th1', title: 'Álbum de Recuerdos', description: 'Sube 2 fotos al álbum', xp: 20, coins: 45, icon: '📸', completed: false },
        { id: 'th2', title: 'Comentario Especial', description: 'Deja un comentario en una foto', xp: 15, coins: 30, icon: '💬', completed: false },
        { id: 'th3', title: 'Colección Completa', description: 'Miren juntos todo el álbum', xp: 25, coins: 55, icon: '📚', completed: false },
        { id: 'th4', title: 'Marco Premium', description: 'Usa un marco especial', xp: 20, coins: 50, icon: '🖼️', completed: false },
      ],
      'Viernes': [
        { id: 'f1', title: 'Conversador Pro', description: 'Intercambien 50 mensajes', xp: 30, coins: 65, icon: '💭', completed: false },
        { id: 'f2', title: 'Emoji Storm', description: 'Usen 10 emojis diferentes', xp: 15, coins: 35, icon: '😊', completed: false },
        { id: 'f3', title: 'Voz del Amor', description: 'Envía 1 mensaje de voz', xp: 20, coins: 40, icon: '🎤', completed: false },
        { id: 'f4', title: 'Fiesta de Regalos', description: 'Envía 2 regalos', xp: 35, coins: 75, icon: '🎉', completed: false },
      ],
      'Sábado': [
        { id: 's1', title: 'Fecha Nocturna', description: 'Conecten después de las 8pm', xp: 25, coins: 50, icon: '🌙', completed: false },
        { id: 's2', title: 'Maratón de Amor', description: 'Estén conectados 30 min', xp: 40, coins: 90, icon: '⏱️', completed: false },
        { id: 's3', title: 'Sincronía Total', description: 'Completen una actividad juntos', xp: 50, coins: 120, icon: '💞', completed: false },
        { id: 's4', title: 'Maestro del Estilo', description: 'Cambia fondo y marco', xp: 30, coins: 70, icon: '✨', completed: false },
      ],
      'Domingo': [
        { id: 'su1', title: 'Resumen Semanal', description: 'Completa 5/7 días de misiones', xp: 100, coins: 200, icon: '📊', completed: false },
        { id: 'su2', title: 'Pareja Activa', description: 'Ambos completen 1 misión diaria', xp: 75, coins: 150, icon: '🔥', completed: false },
        { id: 'su3', title: 'Bonus Dominical', description: 'Completa todas las misiones', xp: 50, coins: 100, icon: '🎁', completed: false },
        { id: 'su4', title: 'Coleccionista', description: 'Desbloquea 3 items nuevos', xp: 60, coins: 130, icon: '💎', completed: false },
      ],
    };

    setTodaysMissions(missions[dayName] || missions['Lunes']);
  };

  const completeMission = (missionId: string) => {
    const mission = todaysMissions.find(m => m.id === missionId);
    if (!mission || mission.completed) return;

    addXP(mission.xp);
    addCoins(mission.coins);
    
    setTodaysMissions(prev => 
      prev.map(m => m.id === missionId ? { ...m, completed: true } : m)
    );

    // Update streak
    const newStreak = streak + 1;
    setStreak(newStreak);
    localStorage.setItem('duolove_streak', newStreak.toString());

    alert(`¡Misión completada! 🎉\n+${mission.xp} XP\n+${mission.coins} monedas\n🔥 Racha: ${newStreak} días`);
  };

  const claimReward = (tier: BattlePassReward) => {
    if (level < tier.level) {
      alert('⚠️ Debes alcanzar el nivel ' + tier.level + ' para reclamar esta recompensa');
      return;
    }

    const reward = hasBattlePass ? tier.premium : tier.free;
    const claimed = localStorage.getItem(`bp_reward_${tier.level}`);
    
    if (claimed) {
      alert('✅ Ya reclamaste esta recompensa');
      return;
    }

    // Aplicar recompensas
    if (reward.coins) addCoins(reward.coins);
    if (reward.gems) addGems(reward.gems);
    
    // Guardar items desbloqueados
    if (reward.item) {
      const unlockedItems = JSON.parse(localStorage.getItem('unlocked_items') || '[]');
      unlockedItems.push({
        type: reward.type,
        name: reward.item,
        unlockedAt: new Date().toISOString()
      });
      localStorage.setItem('unlocked_items', JSON.stringify(unlockedItems));
    }

    // Marcar como reclamado
    localStorage.setItem(`bp_reward_${tier.level}`, 'true');

    let message = `🎁 ¡Recompensa del Nivel ${tier.level} reclamada!\n\n`;
    if (reward.coins) message += `💰 +${reward.coins} monedas\n`;
    if (reward.gems) message += `💎 +${reward.gems} gemas\n`;
    if (reward.item) {
      message += `✨ Item desbloqueado: ${reward.item}\n`;
      if (reward.type === 'frame') message += `\n🖼️ Usa tu nuevo marco en el chat!`;
      if (reward.type === 'background') message += `\n🎨 Aplica tu nuevo fondo en Configuración!`;
      if (reward.type === 'sticker') message += `\n😊 Nuevos stickers disponibles en el chat!`;
      if (reward.type === 'theme') message += `\n🎨 ¡Nuevo tema desbloqueado! Ve a Configuración del Chat > Temas para aplicarlo`;
    }

    alert(message);
    
    // Force re-render
    setCurrentTab(prev => prev);
  };

  const purchaseBattlePass = () => {
    setHasBattlePass(true);
    localStorage.setItem('duolove_battle_pass', 'true');
    alert('¡Battle Pass Premium activado! 🎉\nAhora recibes recompensas premium en cada nivel');
  };

  // 40 niveles con recompensas variadas
  const battlePassTiers: BattlePassReward[] = [
    // Niveles 1-10
    { level: 1, free: { coins: 50, type: 'coins' }, premium: { coins: 150, gems: 5, item: 'Marco "Corazones"', type: 'frame' } },
    { level: 2, free: { coins: 75, type: 'coins' }, premium: { coins: 200, gems: 10, type: 'coins' } },
    { level: 3, free: { coins: 100, item: 'Emoji 😍', type: 'emoji' }, premium: { coins: 250, gems: 15, item: 'Tema Galaxia', type: 'theme' } },
    { level: 4, free: { coins: 125, type: 'coins' }, premium: { coins: 300, gems: 20, type: 'coins' } },
    { level: 5, free: { coins: 150, gems: 5, type: 'gems' }, premium: { coins: 400, gems: 30, item: 'Sticker Pack "Amor"', type: 'sticker' } },
    { level: 6, free: { coins: 175, type: 'coins' }, premium: { coins: 450, gems: 35, item: 'Tema Aurora', type: 'theme' } },
    { level: 7, free: { coins: 200, item: 'Emoji 💕', type: 'emoji' }, premium: { coins: 500, gems: 40, type: 'coins' } },
    { level: 8, free: { coins: 225, type: 'coins' }, premium: { coins: 550, gems: 45, item: 'Tema Fuego', type: 'theme' } },
    { level: 9, free: { coins: 250, type: 'coins' }, premium: { coins: 600, gems: 50, type: 'coins' } },
    { level: 10, free: { coins: 300, gems: 10, type: 'gems' }, premium: { coins: 750, gems: 75, item: 'Tema Hielo', type: 'theme' } },
    
    // Niveles 11-20
    { level: 11, free: { coins: 325, type: 'coins' }, premium: { coins: 800, gems: 80, item: 'Badge "Pareja Elite"', type: 'badge' } },
    { level: 12, free: { coins: 350, item: 'Emoji 💖', type: 'emoji' }, premium: { coins: 850, gems: 85, item: 'Tema Neón', type: 'theme' } },
    { level: 13, free: { coins: 375, type: 'coins' }, premium: { coins: 900, gems: 90, item: 'Marco "Flores"', type: 'frame' } },
    { level: 14, free: { coins: 400, type: 'coins' }, premium: { coins: 950, gems: 95, type: 'coins' } },
    { level: 15, free: { coins: 450, gems: 15, type: 'gems' }, premium: { coins: 1100, gems: 120, item: 'Tema Sakura', type: 'theme' } },
    { level: 16, free: { coins: 475, type: 'coins' }, premium: { coins: 1150, gems: 125, item: 'Fondo "Playa"', type: 'background' } },
    { level: 17, free: { coins: 500, item: 'Emoji 💗', type: 'emoji' }, premium: { coins: 1200, gems: 130, type: 'coins' } },
    { level: 18, free: { coins: 525, type: 'coins' }, premium: { coins: 1250, gems: 135, item: 'Tema Oro', type: 'theme' } },
    { level: 19, free: { coins: 550, type: 'coins' }, premium: { coins: 1300, gems: 140, type: 'coins' } },
    { level: 20, free: { coins: 600, gems: 20, type: 'gems' }, premium: { coins: 1500, gems: 175, item: 'Tema Cósmico', type: 'theme' } },

    // Niveles 21-30
    { level: 21, free: { coins: 625, type: 'coins' }, premium: { coins: 1550, gems: 180, item: 'Badge "Amor Eterno"', type: 'badge' } },
    { level: 22, free: { coins: 650, item: 'Emoji 💝', type: 'emoji' }, premium: { coins: 1600, gems: 185, type: 'coins' } },
    { level: 23, free: { coins: 675, type: 'coins' }, premium: { coins: 1650, gems: 190, item: 'Fondo "Bosque"', type: 'background' } },
    { level: 24, free: { coins: 700, type: 'coins' }, premium: { coins: 1700, gems: 195, type: 'coins' } },
    { level: 25, free: { coins: 750, gems: 25, type: 'gems' }, premium: { coins: 1900, gems: 225, item: 'Sticker Pack "Besos"', type: 'sticker' } },
    { level: 26, free: { coins: 775, type: 'coins' }, premium: { coins: 1950, gems: 230, item: 'Marco "Diamante"', type: 'frame' } },
    { level: 27, free: { coins: 800, item: 'Emoji 💞', type: 'emoji' }, premium: { coins: 2000, gems: 235, type: 'coins' } },
    { level: 28, free: { coins: 825, type: 'coins' }, premium: { coins: 2050, gems: 240, item: 'Efecto "Chispas"', type: 'effect' } },
    { level: 29, free: { coins: 850, type: 'coins' }, premium: { coins: 2100, gems: 245, type: 'coins' } },
    { level: 30, free: { coins: 900, gems: 30, type: 'gems' }, premium: { coins: 2300, gems: 280, item: 'Fondo "Aurora"', type: 'background' } },

    // Niveles 31-40
    { level: 31, free: { coins: 925, type: 'coins' }, premium: { coins: 2350, gems: 285, item: 'Badge "Leyenda"', type: 'badge' } },
    { level: 32, free: { coins: 950, item: 'Emoji 🥰', type: 'emoji' }, premium: { coins: 2400, gems: 290, type: 'coins' } },
    { level: 33, free: { coins: 975, type: 'coins' }, premium: { coins: 2450, gems: 295, item: 'Marco "Platino"', type: 'frame' } },
    { level: 34, free: { coins: 1000, type: 'coins' }, premium: { coins: 2500, gems: 300, type: 'coins' } },
    { level: 35, free: { coins: 1100, gems: 35, type: 'gems' }, premium: { coins: 2750, gems: 350, item: 'Sticker Pack "Aniversario"', type: 'sticker' } },
    { level: 36, free: { coins: 1125, type: 'coins' }, premium: { coins: 2800, gems: 355, item: 'Fondo "Espacial"', type: 'background' } },
    { level: 37, free: { coins: 1150, item: 'Emoji 😘', type: 'emoji' }, premium: { coins: 2850, gems: 360, type: 'coins' } },
    { level: 38, free: { coins: 1175, type: 'coins' }, premium: { coins: 2900, gems: 365, item: 'Efecto "Fuegos"', type: 'effect' } },
    { level: 39, free: { coins: 1200, type: 'coins' }, premium: { coins: 2950, gems: 370, type: 'coins' } },
    { level: 40, free: { coins: 1500, gems: 50, type: 'gems' }, premium: { coins: 3500, gems: 500, item: 'Set Completo Elite', type: 'badge' } },
  ];

  const xpNeeded = level * 100;
  const xpProgress = (xp / xpNeeded) * 100;

  const getRewardIcon = (type?: string) => {
    switch (type) {
      case 'frame': return <Frame className="w-4 h-4" />;
      case 'background': return <ImageIcon className="w-4 h-4" />;
      case 'sticker': return <Sticker className="w-4 h-4" />;
      case 'emoji': return <span className="text-sm">😊</span>;
      case 'badge': return <Award className="w-4 h-4" />;
      case 'effect': return <Sparkles className="w-4 h-4" />;
      case 'theme': return <Palette className="w-4 h-4" />;
      case 'gems': return <span className="text-sm">💎</span>;
      default: return <span className="text-sm">💰</span>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-w-full h-full sm:h-auto p-0">
        <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <Star className="absolute top-2 left-10 w-6 h-6 text-white animate-pulse" />
            <Star className="absolute top-10 right-20 w-4 h-4 text-white animate-pulse" style={{ animationDelay: '0.5s' }} />
            <Sparkles className="absolute bottom-4 left-1/4 w-5 h-5 text-white animate-pulse" style={{ animationDelay: '1s' }} />
            <Trophy className="absolute bottom-2 right-10 w-8 h-8 text-white animate-pulse" style={{ animationDelay: '1.5s' }} />
          </div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Battle Pass de Pareja</h2>
                <p className="text-sm text-white/90">Nivel {level} • {getDayName()}</p>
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

          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/90">Progreso al Nivel {level + 1}</span>
              <span className="text-sm text-white font-bold">{xp}/{xpNeeded} XP</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-yellow-400 to-orange-400 h-3 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                style={{ width: `${xpProgress}%` }}
              >
                <Sparkles className="w-3 h-3 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setCurrentTab('missions')}
              className={`flex-1 py-3 px-4 font-semibold transition-colors ${
                currentTab === 'missions'
                  ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Target className="w-4 h-4" />
                Misiones
              </div>
            </button>
            <button
              onClick={() => setCurrentTab('pass')}
              className={`flex-1 py-3 px-4 font-semibold transition-colors ${
                currentTab === 'pass'
                  ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Niveles
              </div>
            </button>
            <button
              onClick={() => setCurrentTab('rewards')}
              className={`flex-1 py-3 px-4 font-semibold transition-colors ${
                currentTab === 'rewards'
                  ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Gift className="w-4 h-4" />
                Racha
              </div>
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(100vh-300px)]">
          {currentTab === 'missions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Misiones de {getDayName()}</h3>
                <div className="flex items-center gap-2 bg-orange-100 px-3 py-1 rounded-full">
                  <Calendar className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-bold text-orange-700">
                    {todaysMissions.filter(m => m.completed).length}/{todaysMissions.length}
                  </span>
                </div>
              </div>

              {todaysMissions.map((mission) => (
                <div
                  key={mission.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    mission.completed
                      ? 'bg-green-50 border-green-400'
                      : 'bg-white border-gray-300 hover:border-pink-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="text-4xl">{mission.icon}</div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{mission.title}</h4>
                        <p className="text-sm text-gray-600">{mission.description}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs font-semibold text-blue-600">+{mission.xp} XP</span>
                          <span className="text-xs font-semibold text-yellow-600">+{mission.coins}💰</span>
                        </div>
                      </div>
                    </div>
                    {mission.completed ? (
                      <div className="bg-green-500 text-white p-2 rounded-full">
                        <Check className="w-5 h-5" />
                      </div>
                    ) : (
                      <Button
                        onClick={() => completeMission(mission.id)}
                        className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
                      >
                        Completar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentTab === 'pass' && (
            <div className="space-y-4">
              {!hasBattlePass && (
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2">Battle Pass Premium</h3>
                      <p className="text-white/90 mb-4">Desbloquea todas las recompensas premium</p>
                      <ul className="space-y-2 mb-4">
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4" />
                          40 niveles de recompensas exclusivas
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4" />
                          Marcos, fondos y stickers premium
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4" />
                          10x más gemas y monedas
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4" />
                          Badges exclusivos de pareja
                        </li>
                      </ul>
                      <Button
                        onClick={purchaseBattlePass}
                        className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-6"
                      >
                        Comprar por $9.99
                      </Button>
                    </div>
                    <Crown className="w-24 h-24 text-yellow-300" />
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {battlePassTiers.map((tier) => {
                  const isUnlocked = level >= tier.level;
                  const isClaimed = localStorage.getItem(`bp_reward_${tier.level}`) === 'true';
                  const reward = hasBattlePass ? tier.premium : tier.free;
                  
                  return (
                    <div
                      key={tier.level}
                      className={`relative p-3 rounded-xl border-2 transition-all ${
                        isUnlocked
                          ? isClaimed
                            ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-400'
                            : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-400'
                          : 'bg-gray-50 border-gray-300'
                      }`}
                    >
                      <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-3 items-center">
                        <div className="flex items-center justify-center">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                            isUnlocked
                              ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white'
                              : 'bg-gray-300 text-gray-600'
                          }`}>
                            {tier.level}
                          </div>
                        </div>

                        <div className="bg-white/50 rounded-lg p-2">
                          <div className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                            <Trophy className="w-3 h-3" />
                            Gratis
                          </div>
                          <div className="flex items-center gap-2">
                            {getRewardIcon(tier.free.type)}
                            <div className="text-xs">
                              {tier.free.coins && `${tier.free.coins}💰`}
                              {tier.free.gems && ` +${tier.free.gems}💎`}
                              {tier.free.item && <div className="font-semibold text-gray-900">{tier.free.item}</div>}
                            </div>
                          </div>
                        </div>

                        <div className={`rounded-lg p-2 ${hasBattlePass ? 'bg-gradient-to-br from-purple-100 to-pink-100' : 'bg-gray-200 opacity-60'}`}>
                          <div className="text-xs text-gray-700 mb-1 flex items-center gap-1">
                            <Crown className="w-3 h-3 text-yellow-600" />
                            Premium
                          </div>
                          <div className="flex items-center gap-2">
                            {hasBattlePass ? (
                              <>
                                {getRewardIcon(tier.premium.type)}
                                <div className="text-xs">
                                  {tier.premium.coins && `${tier.premium.coins}💰`}
                                  {tier.premium.gems && ` +${tier.premium.gems}💎`}
                                  {tier.premium.item && <div className="font-semibold text-purple-900">{tier.premium.item}</div>}
                                </div>
                              </>
                            ) : (
                              <div className="flex items-center gap-1 text-xs text-gray-500">
                                <Lock className="w-3 h-3" />
                                Bloqueado
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          {isUnlocked ? (
                            isClaimed ? (
                              <div className="bg-green-500 text-white p-2 rounded-lg flex items-center gap-1 text-xs font-semibold">
                                <Check className="w-4 h-4" />
                                Reclamado
                              </div>
                            ) : (
                              <Button
                                onClick={() => claimReward(tier)}
                                className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white text-xs px-3 py-2"
                              >
                                <Gift className="w-3 h-3 mr-1" />
                                Reclamar
                              </Button>
                            )
                          ) : (
                            <div className="bg-gray-300 text-gray-600 p-2 rounded-lg flex items-center gap-1 text-xs">
                              <Lock className="w-3 h-3" />
                              Nivel {tier.level}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {currentTab === 'rewards' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-xl p-6 text-white text-center">
                <h3 className="text-3xl font-bold mb-2">🔥 Racha Actual: {streak} días</h3>
                <p className="text-white/90">¡Sigue conectándote cada día!</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { days: 3, reward: '50💰', desc: '3 días seguidos' },
                  { days: 7, reward: '150💰 + 5💎', desc: '1 semana' },
                  { days: 14, reward: '300💰 + 15💎', desc: '2 semanas' },
                  { days: 30, reward: '750💰 + 50💎', desc: '1 mes' },
                  { days: 60, reward: '1,500💰 + 100💎', desc: '2 meses' },
                  { days: 100, reward: '3,000💰 + 250💎', desc: '100 días' },
                ].map((milestone) => (
                  <div
                    key={milestone.days}
                    className={`p-4 rounded-xl border-2 text-center ${
                      streak >= milestone.days
                        ? 'bg-green-50 border-green-400'
                        : 'bg-gray-50 border-gray-300'
                    }`}
                  >
                    <div className="text-2xl font-bold text-gray-900 mb-1">{milestone.days}</div>
                    <div className="text-xs text-gray-600 mb-2">{milestone.desc}</div>
                    <div className="text-sm font-bold text-orange-600">{milestone.reward}</div>
                    {streak >= milestone.days && (
                      <div className="mt-2">
                        <Check className="w-5 h-5 text-green-600 mx-auto" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
