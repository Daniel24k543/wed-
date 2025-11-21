import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, MessageCircle, Palette, Image as ImageIcon, Lock, Crown, Settings, User, Smile, Image, Paperclip, Mic } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ChatMessage {
  id: number;
  content: string;
  isUser: boolean;
  time: Date;
  reactions?: string[];
}

const colorThemes = [
  { id: 1, name: "Azul Clásico", header: "from-blue-600 to-purple-600", userBubble: "bg-blue-600", bgGradient: "from-blue-50 via-purple-50 to-pink-50", premium: false },
  { id: 2, name: "Bosque Esmeralda", header: "from-emerald-600 to-teal-700", userBubble: "bg-emerald-600", bgGradient: "from-emerald-50 via-teal-50 to-cyan-50", premium: true },
  { id: 3, name: "Sunset Premium", header: "from-rose-600 to-orange-600", userBubble: "bg-rose-600", bgGradient: "from-rose-50 via-orange-50 to-amber-50", premium: true },
  { id: 4, name: "Océano Profundo", header: "from-cyan-700 to-blue-800", userBubble: "bg-cyan-700", bgGradient: "from-cyan-50 via-blue-50 to-indigo-50", premium: true },
  { id: 5, name: "Nebulosa", header: "from-violet-700 to-purple-900", userBubble: "bg-violet-700", bgGradient: "from-violet-100 via-purple-100 to-indigo-100", premium: true },
];

export default function ChatPage() {
  const { isPremium } = useCurrency();
  const [chatMessages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      content: "¡Hola! Bienvenido al chat",
      isUser: false,
      time: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(0);
  const [customBackground, setCustomBackground] = useState<string | null>(null);
  const [backgroundLocked, setBackgroundLocked] = useState(true);
  const [userName, setUserName] = useState("");
  const [tempUserName, setTempUserName] = useState("");
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState<number | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const emojis = ["😀", "😂", "🥰", "😍", "🤗", "😎", "🤔", "😊", "🎉", "❤️", "💕", "💖", "✨", "🌟", "⭐", "🔥", "👍", "👏", "🙌", "💪"];
  const quickReactions = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

  // Auto scroll al agregar mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Cargar nombre de usuario desde localStorage
  useEffect(() => {
    const savedName = localStorage.getItem("chatUserName");
    if (savedName) {
      setUserName(savedName);
    }
  }, []);

  const currentTheme = colorThemes[selectedTheme];

  const handleSendMessage = () => {
    if (inputText.trim()) {
      setMessages([
        ...chatMessages,
        {
          id: chatMessages.length + 1,
          content: inputText,
          isUser: true,
          time: new Date(),
        },
      ]);
      setInputText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const selectTheme = (index: number) => {
    const theme = colorThemes[index];
    if (theme.premium && !isPremium) {
      alert("🔒 Este tema es exclusivo para usuarios Premium");
      return;
    }
    setSelectedTheme(index);
  };

  const uploadBackground = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isPremium) {
      alert("🔒 Los fondos personalizados son exclusivos para usuarios Premium");
      return;
    }
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomBackground(reader.result as string);
        setBackgroundLocked(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearBackground = () => {
    setCustomBackground(null);
    setBackgroundLocked(true);
  };

  const saveUserName = () => {
    if (tempUserName.trim()) {
      setUserName(tempUserName.trim());
      localStorage.setItem("chatUserName", tempUserName.trim());
      setShowSettingsDialog(false);
      setTempUserName("");
    }
  };

  const addEmoji = (emoji: string) => {
    setInputText(inputText + emoji);
    setShowEmojiPicker(false);
  };

  const handleVoiceMessage = () => {
    alert("🎤 Función de mensajes de voz próximamente");
  };

  const handleAttachment = () => {
    alert("📎 Función de adjuntar archivos próximamente");
  };

  const handleGifSticker = () => {
    alert("🎨 GIFs y Stickers próximamente");
  };

  const addReaction = (messageId: number, reaction: string) => {
    setMessages(messages =>
      messages.map(msg => {
        if (msg.id === messageId) {
          const currentReactions = msg.reactions || [];
          const hasReaction = currentReactions.includes(reaction);
          return {
            ...msg,
            reactions: hasReaction
              ? currentReactions.filter(r => r !== reaction)
              : [...currentReactions, reaction]
          };
        }
        return msg;
      })
    );
    setShowReactionPicker(null);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentTheme.bgGradient} p-0 relative overflow-hidden`}>
      {/* Fondo personalizado con overlay */}
      {customBackground && !backgroundLocked && (
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 z-0"
          style={{ backgroundImage: `url(${customBackground})` }}
        />
      )}
      
      <div className="max-w-[1600px] mx-auto relative z-10 h-[calc(100vh-2rem)] sm:h-[calc(100vh-4rem)] p-2 sm:p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 h-full">

          
          {/* Columna izquierda - Conversaciones */}
          <div className="hidden lg:block lg:col-span-3">
            <Card className="h-full p-4 bg-white/90 backdrop-blur-sm shadow-xl flex flex-col border-r">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 flex-shrink-0">
                <MessageCircle className="w-5 h-5 text-blue-600" />
                Conversaciones
              </h2>
              <div className="flex-1 overflow-y-auto min-h-0">
                <div className="space-y-2 pr-2">
                  <div className="p-3 rounded-lg bg-blue-50 hover:bg-blue-100 cursor-pointer transition-all">
                    <p className="font-semibold text-sm">Chat General</p>
                    <p className="text-xs text-gray-500">Activo ahora...</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Columna central - Área de chat */}
          <div className="lg:col-span-7 col-span-1">
            <Card className="h-full flex flex-col bg-white/95 backdrop-blur-sm shadow-2xl">
              
              {/* Header dinámico con tema */}
              <div className={`p-2.5 border-b bg-gradient-to-r ${currentTheme.header} text-white`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-lg font-bold flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4" />
                      Chat
                    </h1>
                    <p className="text-[11px] opacity-90">
                      {userName ? `Hola, ${userName}` : "Conectado"}
                    </p>
                  </div>
                  
                  {/* Botón de ajustes */}
                  <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white/20 h-7 w-7 p-0"
                      >
                        <Settings className="w-3.5 h-3.5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-gradient-to-br from-pink-500 to-purple-600 text-white border-none">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-white">Ajustes</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div>
                          <label className="text-sm font-semibold mb-2 block flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Mi nombre
                          </label>
                          <Input
                            value={tempUserName}
                            onChange={(e) => setTempUserName(e.target.value)}
                            placeholder={userName || "Usuario"}
                            className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                saveUserName();
                              }
                            }}
                          />
                        </div>
                        <Button
                          onClick={saveUserName}
                          className="w-full bg-white text-purple-600 hover:bg-white/90 font-semibold"
                        >
                          Guardar
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Área de mensajes */}
              <div 
                className="flex-1 overflow-y-auto p-4 bg-[#efeae2]"
                style={customBackground && !backgroundLocked ? {
                  backgroundImage: `url(${customBackground})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                } : {}}
              >
                <div className="space-y-3 pb-4">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isUser ? "justify-end" : "justify-start"} group relative`}
                    >
                      <div className="relative max-w-[75%]">
                        {/* Burbuja de mensaje */}
                        <div
                          className={`rounded-lg px-4 py-2 shadow-sm transition-all break-words ${
                            msg.isUser
                              ? `${currentTheme.userBubble} text-white rounded-tr-md`
                              : "bg-white text-gray-800 rounded-tl-md"
                          }`}
                          onDoubleClick={() => setShowReactionPicker(showReactionPicker === msg.id ? null : msg.id)}
                        >
                          <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                          <div className="flex items-center justify-end gap-1.5 mt-1">
                            <p
                              className={`text-[10px] ${
                                msg.isUser ? "text-white/60" : "text-gray-400"
                              }`}
                            >
                              {msg.time.toLocaleTimeString("es-ES", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                            {msg.isUser && (
                              <svg className="w-3.5 h-3.5 text-white/60" viewBox="0 0 16 15" fill="none">
                                <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.54l1.32 1.266a.32.32 0 0 0 .484-.034l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.88a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" fill="currentColor"/>
                              </svg>
                            )}
                          </div>
                        </div>

                        {/* Reacciones */}
                        {msg.reactions && msg.reactions.length > 0 && (
                          <div className={`absolute -bottom-3 ${msg.isUser ? 'right-0' : 'left-0'} flex gap-1 bg-white rounded-full px-2 py-1 shadow-md border border-gray-100`}>
                            {msg.reactions.map((reaction, idx) => (
                              <span key={idx} className="text-sm">{reaction}</span>
                            ))}
                          </div>
                        )}

                        {/* Picker de reacciones rápidas */}
                        {showReactionPicker === msg.id && (
                          <div className={`absolute ${msg.isUser ? 'right-0' : 'left-0'} -top-12 bg-white rounded-full px-3 py-2 shadow-xl border border-gray-100 flex gap-2 z-10 animate-in fade-in slide-in-from-bottom-2 duration-200`}>
                            {quickReactions.map((reaction, idx) => (
                              <button
                                key={idx}
                                onClick={() => addReaction(msg.id, reaction)}
                                className="text-xl hover:scale-125 transition-transform active:scale-110"
                              >
                                {reaction}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {/* Elemento invisible para hacer scroll */}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Input de envío */}
              <div className="p-2 border-t bg-white/98 backdrop-blur-sm">
                {/* Picker de emojis */}
                {showEmojiPicker && (
                  <div className="mb-1.5 p-2 bg-white rounded-xl shadow-2xl border border-gray-100">
                    <div className="grid grid-cols-10 gap-0.5">
                      {emojis.map((emoji, index) => (
                        <button
                          key={index}
                          onClick={() => addEmoji(emoji)}
                          className="text-base hover:bg-gray-50 rounded-lg p-1 transition-all hover:scale-125 active:scale-110"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex gap-1 items-center">
                  {/* Botón de adjuntar */}
                  <Button
                    onClick={handleAttachment}
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-full transition-all h-9 w-9"
                  >
                    <Paperclip className="w-5 h-5" />
                  </Button>

                  {/* Botón de emojis */}
                  <Button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    variant="ghost"
                    size="sm"
                    className={`hover:bg-yellow-50 p-2 rounded-full transition-all h-9 w-9 ${showEmojiPicker ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:text-yellow-500'}`}
                  >
                    <Smile className="w-5 h-5" />
                  </Button>

                  {/* Botón de GIF/Stickers */}
                  <Button
                    onClick={handleGifSticker}
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-purple-600 hover:bg-purple-50 p-2 rounded-full transition-all h-9 w-9"
                  >
                    <Image className="w-5 h-5" />
                  </Button>

                  {/* Input de texto */}
                  <Input
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Mensaje"
                    className="flex-1 bg-gray-50 border-none text-sm rounded-full px-4 h-10 focus:bg-white transition-all focus-visible:ring-1 focus-visible:ring-gray-200"
                  />

                  {/* Botón de voz o enviar */}
                  {inputText.trim() ? (
                    <Button
                      onClick={handleSendMessage}
                      className={`${currentTheme.userBubble} hover:opacity-90 text-white rounded-full shadow-sm hover:shadow-md transition-all h-10 w-10 p-0`}
                    >
                      <Send className="w-5 h-5" />
                    </Button>
                  ) : (
                    <Button
                      onClick={handleVoiceMessage}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-green-600 hover:bg-green-50 p-2 rounded-full transition-all h-9 w-9"
                    >
                      <Mic className="w-5 h-5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Columna derecha - Personalización */}
          <div className="hidden lg:block lg:col-span-3">
            <Card className="h-full p-4 bg-white/90 backdrop-blur-sm shadow-xl flex flex-col">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 flex-shrink-0">
                <Palette className="w-5 h-5" />
                Personalización
              </h2>
              
              <div className="flex-1 overflow-y-auto min-h-0 pr-2">
                {/* Sección de temas */}
                <div className="mb-6">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    🎨 Temas de Color
                  </h3>
                  <div className="space-y-2">
                    {colorThemes.map((theme, index) => (
                      <button
                        key={theme.id}
                        onClick={() => selectTheme(index)}
                        disabled={theme.premium && !isPremium}
                        className={`w-full p-3 rounded-lg bg-gradient-to-r ${theme.header} text-white text-sm font-medium transition-all hover:scale-105 relative ${
                          selectedTheme === index ? 'ring-2 ring-offset-2 ring-gray-400 scale-105' : ''
                        } ${theme.premium && !isPremium ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <span className="flex items-center justify-between">
                          {theme.name}
                          {theme.premium && !isPremium && <Lock className="w-4 h-4" />}
                          {theme.premium && isPremium && <Crown className="w-4 h-4 text-yellow-300" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sección de fondos */}
                <div className="mb-6">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" />
                    Fondo Personalizado
                    {!isPremium && <Lock className="w-4 h-4 text-amber-600" />}
                  </h3>
                  <input
                    ref={uploadRef}
                    type="file"
                    accept="image/*"
                    onChange={uploadBackground}
                    className="hidden"
                  />
                  <Button
                    onClick={() => {
                      if (!isPremium) {
                        alert("🔒 Fondos personalizados exclusivos para Premium");
                        return;
                      }
                      uploadRef.current?.click();
                    }}
                    variant="outline"
                    className="w-full mb-2 text-sm"
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    {isPremium ? "Subir Fondo" : "🔒 Premium"}
                  </Button>
                  {customBackground && isPremium && (
                    <Button
                      onClick={clearBackground}
                      variant="destructive"
                      className="w-full text-sm"
                    >
                      Quitar Fondo
                    </Button>
                  )}
                </div>

                {/* Info Premium */}
                {!isPremium && (
                  <div className="p-4 rounded-lg bg-gradient-to-br from-amber-50 to-yellow-100 border-2 border-amber-300 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Crown className="w-5 h-5 text-amber-600" />
                      <p className="font-bold text-sm text-amber-900">Premium</p>
                    </div>
                    <p className="text-xs text-amber-800">
                      Desbloquea temas exclusivos, fondos personalizados y más diseños únicos
                    </p>
                  </div>
                )}

                {/* Info adicional */}
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50">
                    <p className="text-xs text-gray-700">
                      💬 <strong>Chat en vivo</strong>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Mensajería instantánea
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
