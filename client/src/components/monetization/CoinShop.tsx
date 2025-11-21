import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Sparkles, Zap, Crown, Check, Globe, CreditCard } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { loadStripe } from '@stripe/stripe-js';
import { trpc } from "@/lib/trpc";

interface CoinShopProps {
  isOpen: boolean;
  onClose: () => void;
}

type Currency = 'USD' | 'PEN';

const coinPacks = [
  {
    id: 1,
    coins: 500,
    bonus: 0,
    priceUSD: 0.99,
    pricePEN: 3.70,
    popular: false,
    color: "from-gray-400 to-gray-600"
  },
  {
    id: 2,
    coins: 1200,
    bonus: 200,
    priceUSD: 1.99,
    pricePEN: 7.50,
    popular: true,
    color: "from-blue-400 to-blue-600"
  },
  {
    id: 3,
    coins: 3000,
    bonus: 600,
    priceUSD: 4.99,
    pricePEN: 18.90,
    popular: false,
    color: "from-purple-400 to-purple-600"
  },
  {
    id: 4,
    coins: 10000,
    bonus: 3000,
    priceUSD: 24.99,
    pricePEN: 94.90,
    popular: false,
    color: "from-yellow-400 to-orange-600"
  }
];

export default function CoinShop({ isOpen, onClose }: CoinShopProps) {
  const { addCoins } = useCurrency();
  const [purchasing, setPurchasing] = useState<number | null>(null);
  const [currency, setCurrency] = useState<Currency>('USD');

  // Hook de tRPC para crear pagos
  const createPaymentMutation = trpc.payment.createCoinPayment.useMutation();

  // Detectar la ubicación del usuario y establecer la moneda
  useEffect(() => {
    const detectLocation = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        if (data.country_code === 'PE') {
          setCurrency('PEN');
        }
      } catch (error) {
        console.log('Using default currency USD');
      }
    };
    detectLocation();
  }, []);

  const formatPrice = (pack: typeof coinPacks[0]) => {
    if (currency === 'PEN') {
      return `S/. ${pack.pricePEN.toFixed(2)}`;
    }
    return `$${pack.priceUSD.toFixed(2)}`;
  };

  const handlePurchase = async (pack: typeof coinPacks[0]) => {
    setPurchasing(pack.id);
    
    try {
      // Modo de prueba - simular compra exitosa
      // TODO: Implementar integración real con Stripe Checkout
      
      // Simular delay de procesamiento
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Agregar monedas inmediatamente (modo de prueba)
      addCoins(pack.coins + pack.bonus);
      alert(`✅ ¡Compra exitosa! +${pack.coins + pack.bonus} monedas 🎉\n\n(Modo de prueba - No se realizó cargo real)`);
      onClose();
      
      /* 
      // CÓDIGO PARA PRODUCCIÓN CON STRIPE:
      const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
      const stripe = await stripePromise;

      if (!stripe) {
        throw new Error('Error al cargar Stripe');
      }

      const amount = currency === 'PEN' 
        ? Math.round(pack.pricePEN * 100) 
        : Math.round(pack.priceUSD * 100);

      const result = await createPaymentMutation.mutateAsync({
        amount,
        coins: pack.coins + pack.bonus,
        currency,
      });

      const { error } = await stripe.confirmCardPayment(result.clientSecret!, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: 'Usuario',
          },
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      addCoins(pack.coins + pack.bonus);
      alert(`¡Compra exitosa! +${pack.coins + pack.bonus} monedas 🎉`);
      onClose();
      */
    } catch (error: any) {
      console.error('Purchase error:', error);
      alert('Error al procesar el pago. Intenta nuevamente.');
    } finally {
      setPurchasing(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-w-full h-full sm:h-auto p-0">
        <div className="bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-500 p-4 flex items-center justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="text-4xl animate-bounce">💰</div>
            <div>
              <h2 className="text-2xl font-bold text-white drop-shadow-lg flex items-center gap-2">
                Tienda Premium ✨
              </h2>
              <p className="text-xs text-white/90">Desbloquea contenido exclusivo</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrency(currency === 'USD' ? 'PEN' : 'USD')}
              className="bg-white/20 hover:bg-white/30 px-2 py-1 rounded text-xs text-white flex items-center gap-1 transition-colors"
              title="Cambiar moneda"
            >
              <Globe className="w-3 h-3" />
              {currency}
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {coinPacks.map((pack) => (
              <div
                key={pack.id}
                className={`relative bg-gradient-to-br ${pack.color} rounded-xl p-3 text-white transform transition-all hover:scale-105 ${
                  pack.popular ? 'ring-2 ring-yellow-400' : ''
                }`}
              >
                {pack.popular && (
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    <div className="bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <Crown className="w-2.5 h-2.5" />
                      POPULAR
                    </div>
                  </div>
                )}

                <div className="text-center mb-3">
                  <div className="text-6xl mb-2 animate-bounce">
                    {pack.id === 1 && '🪙'}
                    {pack.id === 2 && '💎'}
                    {pack.id === 3 && '🏆'}
                    {pack.id === 4 && '👑'}
                  </div>

                  <div className="text-2xl font-bold mb-0.5 drop-shadow-lg">
                    {pack.coins.toLocaleString()}
                  </div>
                  {pack.bonus > 0 && (
                    <div className="text-[10px] opacity-90 flex items-center justify-center gap-0.5 bg-white/20 rounded-full px-2 py-0.5">
                      <Zap className="w-3 h-3" />
                      +{pack.bonus} BONUS
                    </div>
                  )}
                  <div className="text-lg font-bold mt-1 drop-shadow">{formatPrice(pack)}</div>
                </div>

                <Button
                  onClick={() => handlePurchase(pack)}
                  disabled={purchasing === pack.id}
                  className="w-full bg-white text-gray-900 hover:bg-gray-100 font-bold py-2 rounded-lg text-sm"
                >
                  {purchasing === pack.id ? (
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs">Procesando...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1">
                      <CreditCard className="w-4 h-4" />
                      Comprar Ahora
                    </div>
                  )}
                </Button>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="text-3xl">🎁</div>
              <div>
                <h3 className="font-bold text-purple-900 text-base mb-2 flex items-center gap-2">
                  ¿Qué puedes hacer? 🚀
                </h3>
                <ul className="text-sm text-purple-700 space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="text-lg">🎮</span>
                    <span>Juegos premium exclusivos</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">🎨</span>
                    <span>Stickers y temas únicos</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">💝</span>
                    <span>Regalos para tu pareja</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">✨</span>
                    <span>Personalización total</span>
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
