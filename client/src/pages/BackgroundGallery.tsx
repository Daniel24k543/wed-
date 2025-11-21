import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft, Check, Lock, Crown, Sparkles, Heart, Star, Palette } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface Background {
  id: string;
  name: string;
  category: 'romantic' | 'nature' | 'abstract' | 'space' | 'seasonal' | 'premium';
  gradient: string;
  pattern?: string;
  premium: boolean;
  cost: number;
  preview: string;
}

export default function BackgroundGallery() {
  const [, setLocation] = useLocation();
  const { coins, gems, premiumTier } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBackground, setSelectedBackground] = useState<string>('bg1');
  const [currentBackground, setCurrentBackground] = useState<string>(() => {
    return localStorage.getItem('duolove_background') || 'bg1';
  });

  const backgrounds: Background[] = [
    // Romántico
    { id: 'bg1', name: 'Atardecer Rosa', category: 'romantic', gradient: 'from-pink-300 via-rose-300 to-red-300', premium: false, cost: 0, preview: '🌅' },
    { id: 'bg2', name: 'Corazones', category: 'romantic', gradient: 'from-red-400 via-pink-400 to-rose-400', premium: false, cost: 100, preview: '💕' },
    { id: 'bg3', name: 'Amor Eterno', category: 'romantic', gradient: 'from-purple-400 via-pink-400 to-red-400', premium: false, cost: 200, preview: '💖' },
    { id: 'bg4', name: 'Romance Premium', category: 'romantic', gradient: 'from-rose-500 via-pink-500 to-fuchsia-500', premium: true, cost: 500, preview: '💝' },

    // Naturaleza
    { id: 'bg5', name: 'Bosque Mágico', category: 'nature', gradient: 'from-green-400 via-emerald-400 to-teal-400', premium: false, cost: 150, preview: '🌲' },
    { id: 'bg6', name: 'Océano Tranquilo', category: 'nature', gradient: 'from-blue-300 via-cyan-300 to-teal-300', premium: false, cost: 150, preview: '🌊' },
    { id: 'bg7', name: 'Jardín Secreto', category: 'nature', gradient: 'from-lime-400 via-green-400 to-emerald-400', premium: false, cost: 200, preview: '🌸' },
    { id: 'bg8', name: 'Paraíso Tropical', category: 'nature', gradient: 'from-cyan-400 via-teal-400 to-emerald-400', premium: true, cost: 600, preview: '🏝️' },

    // Abstracto
    { id: 'bg9', name: 'Neón Futurista', category: 'abstract', gradient: 'from-purple-500 via-fuchsia-500 to-pink-500', premium: false, cost: 250, preview: '✨' },
    { id: 'bg10', name: 'Arcoíris', category: 'abstract', gradient: 'from-red-400 via-yellow-400 to-green-400', premium: false, cost: 200, preview: '🌈' },
    { id: 'bg11', name: 'Degradado Sunset', category: 'abstract', gradient: 'from-orange-400 via-red-400 to-purple-400', premium: false, cost: 250, preview: '🎨' },
    { id: 'bg12', name: 'Cristal Premium', category: 'abstract', gradient: 'from-indigo-500 via-purple-500 to-pink-500', premium: true, cost: 700, preview: '💎' },

    // Espacio
    { id: 'bg13', name: 'Galaxia Estelar', category: 'space', gradient: 'from-indigo-600 via-purple-600 to-violet-600', premium: false, cost: 300, preview: '🌌' },
    { id: 'bg14', name: 'Nebulosa', category: 'space', gradient: 'from-blue-600 via-purple-600 to-pink-600', premium: false, cost: 300, preview: '🌠' },
    { id: 'bg15', name: 'Aurora Boreal', category: 'space', gradient: 'from-green-500 via-cyan-500 to-blue-500', premium: false, cost: 350, preview: '🌃' },
    { id: 'bg16', name: 'Cosmos Infinito', category: 'space', gradient: 'from-violet-600 via-purple-600 to-fuchsia-600', premium: true, cost: 800, preview: '🚀' },

    // Estacional
    { id: 'bg17', name: 'Primavera Floral', category: 'seasonal', gradient: 'from-pink-300 via-rose-300 to-pink-400', premium: false, cost: 200, preview: '🌺' },
    { id: 'bg18', name: 'Verano Tropical', category: 'seasonal', gradient: 'from-yellow-400 via-orange-400 to-red-400', premium: false, cost: 200, preview: '☀️' },
    { id: 'bg19', name: 'Otoño Dorado', category: 'seasonal', gradient: 'from-amber-500 via-orange-500 to-red-500', premium: false, cost: 200, preview: '🍂' },
    { id: 'bg20', name: 'Invierno Nevado', category: 'seasonal', gradient: 'from-blue-200 via-cyan-200 to-white', premium: false, cost: 200, preview: '❄️' },

    // Premium Exclusivos
    { id: 'bg21', name: 'Oro Real', category: 'premium', gradient: 'from-yellow-500 via-amber-500 to-orange-500', premium: true, cost: 1000, preview: '👑' },
    { id: 'bg22', name: 'Platino Elite', category: 'premium', gradient: 'from-gray-400 via-slate-400 to-zinc-400', premium: true, cost: 1000, preview: '💍' },
    { id: 'bg23', name: 'Diamante', category: 'premium', gradient: 'from-cyan-400 via-blue-400 to-indigo-400', premium: true, cost: 1500, preview: '💎' },
    { id: 'bg24', name: 'Arcoíris Premium', category: 'premium', gradient: 'from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500', premium: true, cost: 2000, preview: '🦄' },
  ];

  const categories = [
    { id: 'all', name: 'Todos', icon: '🎨' },
    { id: 'romantic', name: 'Romántico', icon: '💕' },
    { id: 'nature', name: 'Naturaleza', icon: '🌿' },
    { id: 'abstract', name: 'Abstracto', icon: '✨' },
    { id: 'space', name: 'Espacio', icon: '🌌' },
    { id: 'seasonal', name: 'Estacional', icon: '🍃' },
    { id: 'premium', name: 'Premium', icon: '👑' },
  ];

  const filteredBackgrounds = selectedCategory === 'all'
    ? backgrounds
    : backgrounds.filter(bg => bg.category === selectedCategory);

  const canAfford = (bg: Background) => {
    if (bg.premium && premiumTier === 'free') return false;
    return coins >= bg.cost;
  };

  const applyBackground = (bg: Background) => {
    if (!canAfford(bg)) {
      if (bg.premium && premiumTier === 'free') {
        alert('Necesitas ser miembro Premium para usar este fondo');
      } else {
        alert(`Necesitas ${bg.cost} monedas para desbloquear este fondo`);
      }
      return;
    }

    setCurrentBackground(bg.id);
    localStorage.setItem('duolove_background', bg.id);
    alert(`¡Fondo "${bg.name}" aplicado! 🎨`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="rounded-full"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Palette className="w-6 h-6 text-purple-600" />
                  Fondos de Sala
                </h1>
                <p className="text-sm text-gray-600">Personaliza tu espacio con tu pareja</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold">
              <div className="bg-yellow-100 px-4 py-2 rounded-full">
                💰 {coins}
              </div>
              <div className="bg-purple-100 px-4 py-2 rounded-full">
                💎 {gems}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white border-b border-gray-200 sticky top-[73px] z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="text-lg">{cat.icon}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Current Background Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Fondo Actual
          </h2>
          <div className={`w-full h-48 rounded-xl bg-gradient-to-r ${backgrounds.find(b => b.id === currentBackground)?.gradient} flex items-center justify-center shadow-lg`}>
            <div className="text-white text-center">
              <div className="text-6xl mb-2">
                {backgrounds.find(b => b.id === currentBackground)?.preview}
              </div>
              <div className="text-xl font-bold bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm">
                {backgrounds.find(b => b.id === currentBackground)?.name}
              </div>
            </div>
          </div>
        </div>

        {/* Backgrounds Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredBackgrounds.map((bg) => {
            const isUnlocked = canAfford(bg) || bg.id === 'bg1';
            const isCurrent = currentBackground === bg.id;
            const isSelected = selectedBackground === bg.id;

            return (
              <div
                key={bg.id}
                onClick={() => setSelectedBackground(bg.id)}
                className={`relative bg-white rounded-xl overflow-hidden cursor-pointer transition-all hover:scale-105 ${
                  isSelected ? 'ring-4 ring-purple-500' : ''
                } ${isCurrent ? 'ring-4 ring-green-500' : ''}`}
              >
                {bg.premium && (
                  <div className="absolute top-2 right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 z-10">
                    <Crown className="w-3 h-3" />
                    Premium
                  </div>
                )}

                {isCurrent && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 z-10">
                    <Check className="w-3 h-3" />
                    Activo
                  </div>
                )}

                <div className={`h-40 bg-gradient-to-r ${bg.gradient} flex items-center justify-center relative`}>
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                      <Lock className="w-12 h-12 text-white" />
                    </div>
                  )}
                  <div className="text-6xl">{bg.preview}</div>
                </div>

                <div className="p-3">
                  <h3 className="font-bold text-gray-900 text-sm mb-1">{bg.name}</h3>
                  <div className="flex items-center justify-between">
                    {bg.cost === 0 ? (
                      <span className="text-xs text-green-600 font-semibold">Gratis</span>
                    ) : (
                      <span className="text-xs text-gray-600 font-semibold">{bg.cost}💰</span>
                    )}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        applyBackground(bg);
                      }}
                      disabled={!isUnlocked}
                      size="sm"
                      className={`text-xs ${
                        isCurrent
                          ? 'bg-green-500 hover:bg-green-600'
                          : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                      } text-white`}
                    >
                      {isCurrent ? 'Activo' : isUnlocked ? 'Aplicar' : 'Bloqueado'}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <Sparkles className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-purple-900 mb-2">¿Cómo funcionan los fondos?</h3>
              <ul className="text-sm text-purple-800 space-y-1">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Ambos miembros de la pareja ven el mismo fondo
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Los fondos premium requieren membresía Premium
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Desbloquea nuevos fondos ganando monedas en juegos
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Cambia el fondo cuando quieras sin costo adicional
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
