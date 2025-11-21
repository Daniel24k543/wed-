import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Crown, Check, Sparkles, Heart, Zap, Star } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const premiumTiers = [
  {
    id: 'basic',
    name: 'Premium Basic',
    price: '$4.99',
    period: '/mes',
    color: 'from-blue-500 to-cyan-500',
    icon: Star,
    features: [
      'Salas ilimitadas',
      'Juegos sin límite diario',
      'Sin anuncios',
      '10 stickers exclusivos',
      'Temas básicos premium',
      'Soporte prioritario'
    ]
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$7.99',
    period: '/mes',
    color: 'from-purple-500 to-pink-500',
    icon: Crown,
    popular: true,
    features: [
      'Todo de Basic +',
      '50 stickers exclusivos',
      'Todos los temas premium',
      'Álbum de fotos compartido',
      'Calendario de eventos',
      '500 monedas mensuales',
      'Badge exclusivo de pareja'
    ]
  },
  {
    id: 'plus',
    name: 'Premium Plus',
    price: '$12.99',
    period: '/mes',
    color: 'from-yellow-500 to-orange-500',
    icon: Sparkles,
    features: [
      'Todo de Premium +',
      'Videollamadas ilimitadas',
      'Stickers ilimitados',
      'Temas personalizados',
      'Historial infinito',
      '1000 monedas mensuales',
      '20 gemas mensuales',
      'Acceso anticipado a features'
    ]
  }
];

export default function PremiumModal({ isOpen, onClose }: PremiumModalProps) {
  const { upgradePremium, premiumTier } = useCurrency();
  const [purchasing, setPurchasing] = useState<string | null>(null);

  const handlePurchase = (tier: 'basic' | 'premium' | 'plus') => {
    setPurchasing(tier);
    
    setTimeout(() => {
      upgradePremium(tier);
      setPurchasing(null);
      alert(`¡Bienvenido a ${premiumTiers.find(t => t.id === tier)?.name}! 🎉`);
      onClose();
    }, 1500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-w-full h-full sm:h-auto p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <svg className="w-full h-full">
              <pattern id="premium-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <circle cx="20" cy="20" r="2" fill="white" />
              </pattern>
              <rect x="0" y="0" width="100%" height="100%" fill="url(#premium-pattern)" />
            </svg>
          </div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  Hazte Premium
                  <Sparkles className="w-5 h-5" />
                </h2>
                <p className="text-sm text-white/90">Desbloquea todo el potencial de DuoLove</p>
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

        <div className="p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {premiumTiers.map((tier) => {
              const Icon = tier.icon;
              const isCurrentTier = premiumTier === tier.id;

              return (
                <div
                  key={tier.id}
                  className={`relative bg-white rounded-2xl border-2 ${
                    tier.popular
                      ? 'border-purple-400 shadow-xl scale-105'
                      : 'border-gray-200'
                  } p-6 transition-all hover:shadow-lg`}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 rounded-full text-xs font-bold">
                        MÁS POPULAR
                      </div>
                    </div>
                  )}

                  {isCurrentTier && (
                    <div className="absolute top-4 right-4">
                      <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Activo
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className={`inline-flex p-3 rounded-2xl bg-gradient-to-br ${tier.color} mb-3`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-gray-900">{tier.price}</span>
                      <span className="text-gray-500">{tier.period}</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handlePurchase(tier.id as any)}
                    disabled={purchasing === tier.id || isCurrentTier}
                    className={`w-full bg-gradient-to-r ${tier.color} hover:opacity-90 text-white font-bold py-3 rounded-xl`}
                  >
                    {purchasing === tier.id ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Procesando...
                      </div>
                    ) : isCurrentTier ? (
                      'Plan Actual'
                    ) : (
                      'Suscribirse'
                    )}
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-6 bg-gradient-to-r from-pink-50 to-purple-50 border-2 border-pink-200 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="bg-pink-200 p-3 rounded-full">
                <Heart className="w-6 h-6 text-pink-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">¿Por qué elegir Premium?</h3>
                <ul className="text-sm text-gray-700 space-y-2">
                  <li className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-600" />
                    Experiencia sin límites ni interrupciones
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    Contenido exclusivo actualizado mensualmente
                  </li>
                  <li className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-600" />
                    Fortalece tu relación con herramientas únicas
                  </li>
                  <li className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-orange-600" />
                    Cancela cuando quieras, sin compromisos
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
