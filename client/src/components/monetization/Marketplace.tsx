import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Heart, Palette, Sparkles, Crown, Lock, Check } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

interface MarketplaceProps {
  isOpen: boolean;
  onClose: () => void;
}

type Category = "stickers" | "themes" | "filters";

interface Item {
  id: string;
  name: string;
  price: number;
  currency: "coins" | "gems";
  premium?: boolean;
  owned?: boolean;
  preview: string;
}

const stickers: Item[] = [
  { id: "s1", name: "Corazón Brillante", price: 100, currency: "coins", preview: "🫀" },
  { id: "s2", name: "Cupido Sonriente", price: 150, currency: "coins", preview: "🥰" },
  { id: "s3", name: "Rosa Romántica", price: 200, currency: "coins", preview: "🌹" },
  { id: "s4", name: "Anillo de Compromiso", price: 5, currency: "gems", preview: "💍" },
  { id: "s5", name: "Corazones Giratorios", price: 300, currency: "coins", premium: true, preview: "💞" },
  { id: "s6", name: "Beso Mágico", price: 10, currency: "gems", premium: true, preview: "💋" },
];

const themes: Item[] = [
  { id: "t1", name: "Atardecer Romántico", price: 500, currency: "coins", preview: "🌇" },
  { id: "t2", name: "Cielo Estrellado", price: 600, currency: "coins", preview: "🌃" },
  { id: "t3", name: "Jardín de Rosas", price: 15, currency: "gems", preview: "🏡" },
  { id: "t4", name: "Aurora Boreal", price: 20, currency: "gems", premium: true, preview: "🌌" },
  { id: "t5", name: "Playa al Atardecer", price: 800, currency: "coins", preview: "🏖️" },
  { id: "t6", name: "Galaxia del Amor", price: 25, currency: "gems", premium: true, preview: "🌠" },
];

const filters: Item[] = [
  { id: "f1", name: "Brillo Romántico", price: 200, currency: "coins", preview: "✨" },
  { id: "f2", name: "Efecto Vintage", price: 250, currency: "coins", preview: "📸" },
  { id: "f3", name: "Neón de Amor", price: 10, currency: "gems", preview: "💖" },
  { id: "f4", name: "Acuarela Pastel", price: 300, currency: "coins", preview: "🎨" },
  { id: "f5", name: "Partículas Mágicas", price: 15, currency: "gems", premium: true, preview: "🪄" },
  { id: "f6", name: "Holográfico", price: 20, currency: "gems", premium: true, preview: "🌈" },
];

export default function Marketplace({ isOpen, onClose }: MarketplaceProps) {
  const { coins, gems, spendCoins, spendGems, premiumTier } = useCurrency();
  const [category, setCategory] = useState<Category>("stickers");
  const [ownedItems, setOwnedItems] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('duolove_owned_items');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const items = category === "stickers" ? stickers : category === "themes" ? themes : filters;

  const purchaseItem = (item: Item) => {
    if (ownedItems.has(item.id)) {
      alert('Ya tienes este artículo');
      return;
    }

    if (item.premium && premiumTier === 'free') {
      alert('Este artículo requiere suscripción Premium');
      return;
    }

    const hasEnough = item.currency === "coins" ? coins >= item.price : gems >= item.price;
    
    if (!hasEnough) {
      alert(`No tienes suficientes ${item.currency === "coins" ? "monedas" : "gemas"}`);
      return;
    }

    if (item.currency === "coins") {
      spendCoins(item.price);
    } else {
      spendGems(item.price);
    }

    const newOwned = new Set(ownedItems);
    newOwned.add(item.id);
    setOwnedItems(newOwned);
    localStorage.setItem('duolove_owned_items', JSON.stringify(Array.from(newOwned)));

    alert(`¡${item.name} comprado! 🎉`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-w-full h-full sm:h-auto p-0">
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 p-6 relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/5 via-transparent to-transparent animate-pulse"></div>
            <div className="absolute top-4 left-10 text-4xl animate-bounce">🎉</div>
            <div className="absolute bottom-4 right-10 text-3xl animate-pulse">🎁</div>
            <div className="absolute top-1/2 left-1/4 text-2xl opacity-50">✨</div>
            <div className="absolute top-1/3 right-1/3 text-2xl opacity-30">💎</div>
          </div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-5xl animate-bounce">🛍️</div>
              <div>
                <h2 className="text-3xl font-bold text-white drop-shadow-2xl flex items-center gap-2">
                  Marketplace 🌈
                </h2>
                <p className="text-sm text-white/90">Tu tienda de experiencias únicas ✨</p>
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
          {/* Currency Display */}
          <div className="flex items-center gap-3 mb-6 p-4 bg-gradient-to-r from-yellow-50 via-purple-50 to-pink-50 rounded-2xl border-2 border-purple-200 shadow-lg">
            <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-xl shadow-md">
              <span className="text-3xl animate-bounce">🪙</span>
              <div>
                <p className="text-xs text-gray-500">Monedas</p>
                <span className="font-bold text-gray-900 text-lg">{coins}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-xl shadow-md">
              <span className="text-3xl animate-pulse">💎</span>
              <div>
                <p className="text-xs text-gray-500">Gemas</p>
                <span className="font-bold text-gray-900 text-lg">{gems}</span>
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-3 mb-6">
            <Button
              onClick={() => setCategory("stickers")}
              variant={category === "stickers" ? "default" : "outline"}
              className={`transition-all transform hover:scale-105 ${
                category === "stickers" 
                  ? "bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg" 
                  : "border-2 border-pink-300"
              }`}
            >
              <span className="mr-2 text-lg">💖</span>
              Stickers
            </Button>
            <Button
              onClick={() => setCategory("themes")}
              variant={category === "themes" ? "default" : "outline"}
              className={`transition-all transform hover:scale-105 ${
                category === "themes" 
                  ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg" 
                  : "border-2 border-purple-300"
              }`}
            >
              <span className="mr-2 text-lg">🎨</span>
              Temas
            </Button>
            <Button
              onClick={() => setCategory("filters")}
              variant={category === "filters" ? "default" : "outline"}
              className={`transition-all transform hover:scale-105 ${
                category === "filters" 
                  ? "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg" 
                  : "border-2 border-indigo-300"
              }`}
            >
              <span className="mr-2 text-lg">✨</span>
              Filtros
            </Button>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((item) => {
              const owned = ownedItems.has(item.id);
              const canBuy = item.premium ? premiumTier !== 'free' : true;

              return (
                <div
                  key={item.id}
                  className={`relative border-2 rounded-2xl p-4 transition-all transform hover:scale-105 ${
                    owned
                      ? 'border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 shadow-md'
                      : canBuy
                      ? 'border-purple-300 bg-gradient-to-br from-white to-purple-50 hover:border-pink-400 hover:shadow-2xl cursor-pointer'
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  {/* Premium Badge */}
                  {item.premium && (
                    <div className="absolute -top-2 -right-2 z-10">
                      <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-lg animate-pulse">
                        <Crown className="w-3 h-3" />
                        VIP
                      </div>
                    </div>
                  )}

                  {/* Owned Badge */}
                  {owned && (
                    <div className="absolute top-2 right-2 z-10">
                      <div className="bg-green-500 text-white p-1 rounded-full shadow-lg">
                        <Check className="w-4 h-4" />
                      </div>
                    </div>
                  )}

                  {/* Preview */}
                  <div className="text-center mb-3">
                    <div className="text-7xl mb-2 transform transition-transform hover:scale-110 hover:rotate-12">
                      {item.preview}
                    </div>
                    <h3 className="font-bold text-gray-900 text-sm">{item.name}</h3>
                  </div>

                  {/* Price & Action */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 bg-white/60 px-2 py-1 rounded-lg">
                      <span className="text-xl">{item.currency === "coins" ? "🪙" : "💎"}</span>
                      <span className="font-bold text-gray-900">{item.price}</span>
                    </div>

                    {owned ? (
                      <Button
                        size="sm"
                        disabled
                        className="bg-green-500 text-white shadow-md"
                      >
                        ✔️ Tuyo
                      </Button>
                    ) : !canBuy ? (
                      <Button
                        size="sm"
                        disabled
                        className="bg-gray-400 text-white"
                      >
                        <Lock className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => purchaseItem(item)}
                        className="bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:from-pink-600 hover:to-purple-700 shadow-lg transform transition-transform hover:scale-110"
                      >
                        🛍️ Comprar
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info Section */}
          <div className="mt-8 p-5 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl shadow-lg">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-3xl">🧠</span>
              <h4 className="font-bold text-gray-900 text-lg">¿Cómo funciona?</h4>
            </div>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex items-center gap-2">
                <span className="text-lg">🪙</span>
                <span>Usa <strong>monedas</strong> para items básicos y premium</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-lg">💎</span>
                <span>Usa <strong>gemas</strong> para contenido exclusivo VIP</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-lg">👑</span>
                <span>Items <strong>Premium</strong> requieren suscripción activa</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-lg">🎨</span>
                <span>Personaliza tu sala, chats y fotos con todo lo que compres</span>
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
