import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { Send, Smile, Heart, Home, Settings, Check, Upload, Image as ImageIcon, AlertTriangle, Users } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useAuth } from "@/_core/hooks/useAuth";
import CoupleSetup from "@/components/couple/CoupleSetup";
import { trpc } from "@/lib/trpc";

interface Message {
  id: number;
  content: string;
  senderId: number;
  coupleId: number;
  createdAt: Date;
}

export default function CoupleChatPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { coins } = useCurrency();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [showCoupleSetup, setShowCoupleSetup] = useState(false);
  const [hasSanction, setHasSanction] = useState(false);
  const [sanctionMessage, setSanctionMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: couple, refetch: refetchCouple } = trpc.couple.getMyCouple.useQuery(undefined, {
    retry: false,
  });
  
  const { data: messagesData = [], refetch: refetchMessages } = trpc.couple.getMessages.useQuery(
    { limit: 50, offset: 0 },
    { enabled: !!couple, refetchInterval: 3000 }
  );
  
  const { data: sanctions = [] } = trpc.couple.getMySanctions.useQuery(undefined, {
    enabled: !!user,
  });
  
  const sendMessageMutation = trpc.couple.sendMessage.useMutation();

  useEffect(() => {
    if (!couple && user) {
      setShowCoupleSetup(true);
    }
  }, [couple, user]);

  useEffect(() => {
    if (messagesData) {
      setMessages(messagesData.map((msg: any) => ({
        id: msg.id,
        content: msg.content,
        senderId: msg.senderId,
        coupleId: msg.coupleId,
        createdAt: new Date(msg.createdAt)
      })));
    }
  }, [messagesData]);

  useEffect(() => {
    if (sanctions && sanctions.length > 0) {
      const activeSanction = sanctions.find((s: any) => {
        if (s.severity === 'permanent') return true;
        if (s.severity === 'temporary' && s.expiresAt) {
          return new Date(s.expiresAt) > new Date();
        }
        return false;
      });

      if (activeSanction) {
        setHasSanction(true);
        if (activeSanction.severity === 'permanent') {
          setSanctionMessage('Tienes una sanción permanente por uso repetido de lenguaje inapropiado');
        } else if (activeSanction.expiresAt) {
          const expiresAt = new Date(activeSanction.expiresAt);
          setSanctionMessage(`Sanción temporal hasta ${expiresAt.toLocaleString()}`);
        }
      } else {
        setHasSanction(false);
        setSanctionMessage('');
      }
    }
  }, [sanctions]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputValue.trim()) return;
    if (!couple) {
      alert('No tienes una conexión de pareja activa');
      return;
    }
    if (hasSanction) {
      alert(sanctionMessage);
      return;
    }

    try {
      await sendMessageMutation.mutateAsync({
        content: inputValue
      });
      setInputValue('');
      refetchMessages();
    } catch (error: any) {
      alert(error.message || 'Error al enviar mensaje');
      if (error.message.includes('Sanción')) {
        setTimeout(() => window.location.reload(), 2000);
      }
    }
  };

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Área Principal del Chat */}
      <div className="flex-1 flex flex-col">
        {/* Header del Chat */}
        <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 text-white shadow-lg">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation('/home')}
                  className="rounded-lg px-3 h-9 text-white hover:bg-white/20 flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span className="text-sm">Inicio</span>
                </Button>
                <Heart className="w-6 h-6 fill-white" />
                <div>
                  <h1 className="text-xl font-bold">Chat</h1>
                  <p className="text-sm text-white/80">
                    {couple ? `Hola, ${user?.name || 'Usuario'}` : 'Conecta con tu pareja'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 px-2.5 py-1 rounded-full flex items-center gap-1 border border-yellow-200">
                  <span className="text-xl">🪙</span>
                  <span className="text-yellow-700 text-xs font-semibold">{coins}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 rounded-lg"
                >
                  <Settings className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Área de Mensajes con Scroll */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-br from-pink-50 via-rose-50 to-red-50">
          <div className="px-6 py-4 space-y-3">
            {!couple ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 mb-4">Conecta con tu pareja para empezar a chatear</p>
                  <Button onClick={() => setShowCoupleSetup(true)} className="bg-gradient-to-r from-pink-500 to-purple-500">
                    Conectar Ahora
                  </Button>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Heart className="w-16 h-16 mx-auto mb-4 text-pink-400" />
                  <p className="text-gray-600">¡Hola! Bienvenido al chat</p>
                  <p className="text-sm text-gray-500 mt-2">¡Envía tu primer mensaje!</p>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                      message.senderId === user?.id
                        ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md'
                        : 'bg-white text-gray-900 border border-gray-200 shadow-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed break-words">{message.content}</p>
                    <div className={`text-xs mt-1 flex items-center gap-1 ${message.senderId === user?.id ? 'text-white/70 justify-end' : 'text-gray-400'}`}>
                      <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {message.senderId === user?.id && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area - Fijo en la parte inferior */}
        <div className="border-t border-gray-200 bg-white shadow-lg">
          <div className="px-6 py-3">
            {hasSanction && (
              <div className="mb-3 bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <div className="text-sm text-red-800">
                  <div className="font-semibold">Cuenta Sancionada</div>
                  <div>{sanctionMessage}</div>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="flex-shrink-0 rounded-full h-10 w-10 p-0 text-gray-600 hover:bg-gray-100"
                disabled={hasSanction || !couple}
              >
                <Upload className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex-shrink-0 rounded-full h-10 w-10 p-0 text-yellow-600 hover:bg-yellow-50"
                disabled={hasSanction || !couple}
              >
                <Smile className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex-shrink-0 rounded-full h-10 w-10 p-0 text-gray-600 hover:bg-gray-100"
                disabled={hasSanction || !couple}
              >
                <ImageIcon className="w-5 h-5" />
              </Button>

              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !hasSanction && couple && sendMessage()}
                placeholder={hasSanction ? "No puedes enviar mensajes" : !couple ? "Conecta con tu pareja primero" : "Mensaje"}
                className="flex-1 h-10 rounded-full border border-gray-300 focus:border-pink-400 focus:ring-1 focus:ring-pink-200 px-4 text-sm transition-all"
                disabled={hasSanction || !couple}
              />

              <Button
                variant="ghost"
                size="sm"
                className="flex-shrink-0 rounded-full h-10 w-10 p-0 text-gray-600 hover:bg-gray-100"
                disabled={hasSanction || !couple}
              >
                <span className="text-lg">🎤</span>
              </Button>

              <Button
                onClick={sendMessage}
                disabled={!inputValue.trim() || hasSanction || !couple}
                className="rounded-full h-10 w-10 p-0 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white flex-shrink-0 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                size="sm"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Derecho - Temas */}
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
        {/* Temas de Color */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm">🎨</span>
              <h3 className="text-sm font-semibold text-gray-700">Temas de Color</h3>
            </div>
            <div className="space-y-2">
              <button className="w-full text-left px-4 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-md hover:shadow-lg transition-all">
                Azul Clásico
              </button>
              <button className="w-full text-left px-4 py-3 rounded-lg bg-gradient-to-r from-teal-400 to-emerald-500 text-white font-medium opacity-60 cursor-not-allowed flex items-center justify-between">
                <span>Bosque Esmeralda</span>
                <span className="text-sm">🔒</span>
              </button>
              <button className="w-full text-left px-4 py-3 rounded-lg bg-gradient-to-r from-orange-400 to-pink-500 text-white font-medium opacity-60 cursor-not-allowed flex items-center justify-between">
                <span>Sunset Premium</span>
                <span className="text-sm">🔒</span>
              </button>
              <button className="w-full text-left px-4 py-3 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-medium opacity-60 cursor-not-allowed flex items-center justify-between">
                <span>Océano Profundo</span>
                <span className="text-sm">🔒</span>
              </button>
              <button className="w-full text-left px-4 py-3 rounded-lg bg-gradient-to-r from-purple-400 to-pink-500 text-white font-medium opacity-60 cursor-not-allowed flex items-center justify-between">
                <span>Nebulosa</span>
                <span className="text-sm">🔒</span>
              </button>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm">🖼️</span>
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                Fondo Personalizado
                <span className="text-xs text-orange-600">🔒</span>
              </h3>
            </div>
            <button className="w-full text-left px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 text-gray-500 font-medium opacity-60 cursor-not-allowed flex items-center justify-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span className="text-sm">Premium</span>
            </button>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">👑</span>
              <h3 className="text-sm font-bold text-yellow-800">Premium</h3>
            </div>
            <p className="text-xs text-yellow-700">
              Desbloquea temas exclusivos, fondos personalizados y más diseños únicos
            </p>
          </div>

          <div className="mt-4 bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">💬</span>
              <h3 className="text-sm font-bold text-purple-800">Chat en vivo</h3>
            </div>
            <p className="text-xs text-purple-700 mb-2">Mensajería instantánea</p>
            <button className="w-full bg-purple-600 text-white rounded-full py-2 text-sm font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2">
              <span>💬</span>
              Abrir Chat
            </button>
          </div>
        </div>
      </div>

      {/* Couple Setup Modal */}
      <CoupleSetup 
        isOpen={showCoupleSetup} 
        onClose={() => setShowCoupleSetup(false)}
        onConnected={() => {
          setShowCoupleSetup(false);
          refetchCouple();
          refetchMessages();
        }}
      />
    </div>
  );
}
