import { Award, Crown, Star, Trophy, Heart, Sparkles } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface BadgeShowcaseProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: 'award' | 'crown' | 'star' | 'trophy' | 'heart' | 'sparkles';
  rarity: 'común' | 'raro' | 'épico' | 'legendario';
  unlocked: boolean;
}

const badges: Badge[] = [
  {
    id: 'elite',
    name: 'Pareja Elite',
    description: 'Alcanzar nivel 11 en el Battle Pass',
    icon: 'crown',
    rarity: 'épico',
    unlocked: false,
  },
  {
    id: 'eternal',
    name: 'Amor Eterno',
    description: 'Alcanzar nivel 21 en el Battle Pass',
    icon: 'heart',
    rarity: 'épico',
    unlocked: false,
  },
  {
    id: 'legend',
    name: 'Leyenda',
    description: 'Alcanzar nivel 31 en el Battle Pass',
    icon: 'trophy',
    rarity: 'legendario',
    unlocked: false,
  },
  {
    id: 'collector',
    name: 'Coleccionista',
    description: 'Desbloquear 10 items premium',
    icon: 'star',
    rarity: 'raro',
    unlocked: false,
  },
  {
    id: 'supporter',
    name: 'Apoyador',
    description: 'Comprar el Battle Pass Premium',
    icon: 'award',
    rarity: 'raro',
    unlocked: false,
  },
  {
    id: 'vip',
    name: 'VIP Premium',
    description: 'Tener cuenta Premium activa',
    icon: 'sparkles',
    rarity: 'épico',
    unlocked: false,
  },
];

const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'común': return 'from-gray-400 to-gray-600';
    case 'raro': return 'from-blue-400 to-blue-600';
    case 'épico': return 'from-purple-400 to-purple-600';
    case 'legendario': return 'from-yellow-400 to-orange-600';
    default: return 'from-gray-400 to-gray-600';
  }
};

const getIcon = (iconName: string) => {
  const iconClass = "w-8 h-8";
  switch (iconName) {
    case 'award': return <Award className={iconClass} />;
    case 'crown': return <Crown className={iconClass} />;
    case 'star': return <Star className={iconClass} />;
    case 'trophy': return <Trophy className={iconClass} />;
    case 'heart': return <Heart className={iconClass} />;
    case 'sparkles': return <Sparkles className={iconClass} />;
    default: return <Award className={iconClass} />;
  }
};

export default function BadgeShowcase({ isOpen, onClose }: BadgeShowcaseProps) {
  // Verificar badges desbloqueados desde localStorage
  const unlockedItems = JSON.parse(localStorage.getItem('unlocked_items') || '[]');
  const hasBattlePass = localStorage.getItem('duolove_battle_pass') === 'true';

  const updatedBadges = badges.map(badge => {
    let unlocked = badge.unlocked;

    // Verificar si el badge está desbloqueado
    if (badge.id === 'elite' && unlockedItems.some((item: any) => item.name === 'Badge "Pareja Elite"')) {
      unlocked = true;
    } else if (badge.id === 'eternal' && unlockedItems.some((item: any) => item.name === 'Badge "Amor Eterno"')) {
      unlocked = true;
    } else if (badge.id === 'legend' && unlockedItems.some((item: any) => item.name === 'Badge "Leyenda"')) {
      unlocked = true;
    } else if (badge.id === 'supporter' && hasBattlePass) {
      unlocked = true;
    } else if (badge.id === 'collector' && unlockedItems.length >= 10) {
      unlocked = true;
    }

    return { ...badge, unlocked };
  });

  const unlockedCount = updatedBadges.filter(b => b.unlocked).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-w-full h-full sm:h-auto p-0">
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Mis Insignias</h2>
              <p className="text-sm text-white/90">{unlockedCount}/{badges.length} desbloqueadas</p>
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

          {/* Barra de progreso */}
          <div className="mt-4 bg-white/20 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-full transition-all duration-500"
              style={{ width: `${(unlockedCount / badges.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {updatedBadges.map((badge) => (
            <div
              key={badge.id}
              className={`relative rounded-xl p-4 text-center transition-all ${
                badge.unlocked
                  ? `bg-gradient-to-br ${getRarityColor(badge.rarity)} text-white shadow-lg hover:scale-105`
                  : 'bg-gray-100 text-gray-400 opacity-50'
              }`}
            >
              {/* Icono del badge */}
              <div className="flex justify-center mb-2">
                {getIcon(badge.icon)}
              </div>

              {/* Nombre */}
              <div className="font-bold text-sm mb-1">{badge.name}</div>

              {/* Descripción */}
              <div className="text-xs opacity-90">{badge.description}</div>

              {/* Rareza */}
              <div className="mt-2 text-xs font-bold uppercase">
                {badge.rarity}
              </div>

              {/* Lock overlay para badges bloqueados */}
              {!badge.unlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl">
                  <div className="bg-gray-800 p-2 rounded-full">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
