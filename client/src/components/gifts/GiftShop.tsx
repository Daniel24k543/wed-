import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Heart, Gift, Sparkles, ShoppingBag, Crown } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface GiftShopProps {
  isOpen: boolean;
  onClose: () => void;
  onSendGift: (gift: GiftItem) => void;
}

export interface GiftItem {
  id: string;
  name: string;
  category: 'flores' | 'accesorios' | 'peluches' | 'comida' | 'lujo';
  gender: 'ella' | 'el' | 'ambos';
  price: number;
  gems?: number;
  animation: string;
  description: string;
  rarity: 'comun' | 'raro' | 'epico' | 'legendario';
}

const gifts: GiftItem[] = [
  // Regalos para ELLA
  {
    id: 'ramo_rosas',
    name: 'Ramo de Rosas',
    category: 'flores',
    gender: 'ella',
    price: 150,
    animation: '🌹💐',
    description: 'Clásico ramo de rosas rojas',
    rarity: 'comun'
  },
  {
    id: 'ramo_buchon',
    name: 'Ramo Buchón',
    category: 'flores',
    gender: 'ella',
    price: 500,
    gems: 5,
    animation: '💐✨🎀',
    description: 'Ramo buchón de lujo con peluche',
    rarity: 'epico'
  },
  {
    id: 'chocolates',
    name: 'Caja de Chocolates',
    category: 'comida',
    gender: 'ella',
    price: 100,
    animation: '🍫💝',
    description: 'Deliciosos chocolates artesanales',
    rarity: 'comun'
  },
  {
    id: 'peluche_oso',
    name: 'Oso de Peluche',
    category: 'peluches',
    gender: 'ella',
    price: 200,
    animation: '🧸💕',
    description: 'Tierno oso con corazón',
    rarity: 'raro'
  },
  {
    id: 'collar_corazon',
    name: 'Collar de Corazón',
    category: 'accesorios',
    gender: 'ella',
    price: 800,
    gems: 10,
    animation: '💎❤️✨',
    description: 'Elegante collar con dije de corazón',
    rarity: 'epico'
  },
  {
    id: 'vestido_rojo',
    name: 'Vestido Rojo',
    category: 'lujo',
    gender: 'ella',
    price: 1500,
    gems: 20,
    animation: '👗💃✨',
    description: 'Hermoso vestido rojo de gala',
    rarity: 'legendario'
  },

  // Regalos para ÉL
  {
    id: 'reloj_casual',
    name: 'Reloj Casual',
    category: 'accesorios',
    gender: 'el',
    price: 400,
    animation: '⌚🎁',
    description: 'Reloj deportivo moderno',
    rarity: 'raro'
  },
  {
    id: 'reloj_lujo',
    name: 'Reloj de Lujo',
    category: 'accesorios',
    gender: 'el',
    price: 1200,
    gems: 15,
    animation: '⌚✨👑',
    description: 'Reloj premium de marca',
    rarity: 'legendario'
  },
  {
    id: 'hotwheels',
    name: 'Hot Wheels Edición',
    category: 'accesorios',
    gender: 'el',
    price: 250,
    animation: '🏎️💨',
    description: 'Carro coleccionable Hot Wheels',
    rarity: 'raro'
  },
  {
    id: 'cerveza_premium',
    name: 'Pack Cerveza Premium',
    category: 'comida',
    gender: 'el',
    price: 180,
    animation: '🍺🎉',
    description: 'Cervezas artesanales de colección',
    rarity: 'comun'
  },
  {
    id: 'consola_gaming',
    name: 'Consola Gaming',
    category: 'lujo',
    gender: 'el',
    price: 2000,
    gems: 30,
    animation: '🎮👾✨',
    description: 'Consola de última generación',
    rarity: 'legendario'
  },
  {
    id: 'tenis_jordan',
    name: 'Tenis Jordan',
    category: 'lujo',
    gender: 'el',
    price: 1800,
    gems: 25,
    animation: '👟🔥',
    description: 'Tenis Air Jordan exclusivos',
    rarity: 'legendario'
  },

  // Regalos para AMBOS
  {
    id: 'cena_romantica',
    name: 'Cena Romántica',
    category: 'comida',
    gender: 'ambos',
    price: 600,
    gems: 8,
    animation: '🍽️🕯️💑',
    description: 'Cena para dos en restaurante',
    rarity: 'epico'
  },
  {
    id: 'viaje_playa',
    name: 'Viaje a la Playa',
    category: 'lujo',
    gender: 'ambos',
    price: 3000,
    gems: 50,
    animation: '🏖️✈️💕',
    description: 'Fin de semana en la playa',
    rarity: 'legendario'
  },
  {
    id: 'sesion_fotos',
    name: 'Sesión de Fotos',
    category: 'accesorios',
    gender: 'ambos',
    price: 700,
    gems: 10,
    animation: '📸💑✨',
    description: 'Sesión fotográfica profesional',
    rarity: 'epico'
  },
  {
    id: 'masaje_parejas',
    name: 'Masaje para Parejas',
    category: 'lujo',
    gender: 'ambos',
    price: 900,
    gems: 12,
    animation: '💆‍♀️💆‍♂️🌸',
    description: 'Spa con masaje relajante',
    rarity: 'epico'
  },
];

export default function GiftShop({ isOpen, onClose, onSendGift }: GiftShopProps) {
  const { coins, gems, addCoins } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [selectedGender, setSelectedGender] = useState<string>('todos');

  const filteredGifts = gifts.filter(gift => {
    if (selectedCategory !== 'todos' && gift.category !== selectedCategory) return false;
    if (selectedGender !== 'todos' && gift.gender !== selectedGender && gift.gender !== 'ambos') return false;
    return true;
  });

  const canAfford = (gift: GiftItem) => {
    return coins >= gift.price && (!gift.gems || gems >= gift.gems);
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'comun': return 'from-gray-400 to-gray-600';
      case 'raro': return 'from-blue-400 to-blue-600';
      case 'epico': return 'from-purple-400 to-purple-600';
      case 'legendario': return 'from-yellow-400 to-orange-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getRarityBorder = (rarity: string) => {
    switch (rarity) {
      case 'comun': return 'border-gray-300';
      case 'raro': return 'border-blue-400';
      case 'epico': return 'border-purple-400';
      case 'legendario': return 'border-yellow-400';
      default: return 'border-gray-300';
    }
  };

  const handleBuyGift = (gift: GiftItem) => {
    if (!canAfford(gift)) {
      alert('No tienes suficientes recursos 😢');
      return;
    }

    if (window.confirm(`¿Enviar ${gift.name}?\n💰 ${gift.price}${gift.gems ? ` + 💎 ${gift.gems}` : ''}`)) {
      addCoins(-gift.price);
      // TODO: deduct gems when implemented
      onSendGift(gift);
      alert(`¡${gift.name} enviado! ${gift.animation} 💕`);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[1000px] max-w-full h-full sm:h-auto p-0">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <Gift className="absolute top-2 left-10 w-8 h-8 text-white animate-bounce" />
            <Heart className="absolute top-10 right-20 w-6 h-6 text-white animate-pulse" />
            <Sparkles className="absolute bottom-4 left-1/4 w-5 h-5 text-white animate-pulse" style={{ animationDelay: '0.5s' }} />
            <ShoppingBag className="absolute bottom-2 right-10 w-7 h-7 text-white animate-bounce" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <Gift className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">Tienda de Regalos</h2>
                <p className="text-sm text-white/90">Sorprende a tu pareja con detalles especiales</p>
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

          {/* Balance */}
          <div className="mt-4 flex gap-4">
            <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
              <span className="text-white font-bold text-lg">{coins} 💰</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
              <span className="text-white font-bold text-lg">{gems} 💎</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-600 mb-2 block">PARA QUIÉN</label>
              <div className="flex gap-2">
                {[
                  { value: 'todos', label: 'Todos', icon: '💑' },
                  { value: 'ella', label: 'Ella', icon: '👩' },
                  { value: 'el', label: 'Él', icon: '👨' },
                ].map((option) => (
                  <Button
                    key={option.value}
                    onClick={() => setSelectedGender(option.value)}
                    variant={selectedGender === option.value ? 'default' : 'outline'}
                    size="sm"
                    className={selectedGender === option.value ? 'bg-pink-500 hover:bg-pink-600' : ''}
                  >
                    {option.icon} {option.label}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-600 mb-2 block">CATEGORÍA</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium"
              >
                <option value="todos">Todos</option>
                <option value="flores">🌹 Flores</option>
                <option value="accesorios">⌚ Accesorios</option>
                <option value="peluches">🧸 Peluches</option>
                <option value="comida">🍫 Comida</option>
                <option value="lujo">👑 Lujo</option>
              </select>
            </div>
          </div>
        </div>

        {/* Gift Grid */}
        <div className="p-6 overflow-y-auto max-h-[calc(100vh-400px)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredGifts.map((gift) => (
              <div
                key={gift.id}
                className={`relative p-4 rounded-2xl border-3 transition-all hover:scale-105 ${getRarityBorder(gift.rarity)} ${
                  canAfford(gift) ? 'bg-white shadow-lg' : 'bg-gray-100 opacity-60'
                }`}
              >
                {/* Rarity Badge */}
                <div className={`absolute top-2 right-2 bg-gradient-to-r ${getRarityColor(gift.rarity)} text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1`}>
                  {gift.rarity === 'legendario' && <Crown className="w-3 h-3" />}
                  {gift.rarity === 'epico' && <Sparkles className="w-3 h-3" />}
                  {gift.rarity.toUpperCase()}
                </div>

                {/* Animation */}
                <div className="text-center mb-3">
                  <div className="text-5xl mb-2 animate-pulse">
                    {gift.animation.split('').map((emoji, i) => (
                      <span
                        key={i}
                        className="inline-block"
                        style={{
                          animation: 'bounce 1s ease-in-out infinite',
                          animationDelay: `${i * 0.2}s`
                        }}
                      >
                        {emoji}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Info */}
                <h3 className="font-bold text-gray-900 text-sm mb-1 text-center">{gift.name}</h3>
                <p className="text-xs text-gray-600 mb-3 text-center line-clamp-2">{gift.description}</p>

                {/* Price */}
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-sm font-bold text-yellow-600">{gift.price}💰</span>
                    {gift.gems && <span className="text-sm font-bold text-cyan-600">{gift.gems}💎</span>}
                  </div>

                  <Button
                    onClick={() => handleBuyGift(gift)}
                    disabled={!canAfford(gift)}
                    size="sm"
                    className={`w-full ${
                      canAfford(gift)
                        ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {canAfford(gift) ? 'Enviar 💝' : 'Sin fondos'}
                  </Button>
                </div>

                {/* Gender Badge */}
                <div className="mt-2 text-center">
                  <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                    {gift.gender === 'ella' ? '👩 Para Ella' : gift.gender === 'el' ? '👨 Para Él' : '💑 Ambos'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {filteredGifts.length === 0 && (
            <div className="text-center py-12">
              <Gift className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No se encontraron regalos en esta categoría</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
