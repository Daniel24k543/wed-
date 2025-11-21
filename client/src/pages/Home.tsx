import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Plus, X, Image, Pen, RotateCcw, Redo, Palette, Copy, Check, Menu, Key, Users, CreditCard, RotateCw, Music, Gamepad2, Trophy, Zap, Target, Clock, Brain, Heart, Sparkles, Puzzle, ShoppingBag, Crown, Gift, Play, Home as HomeIcon, Award, MessageCircle } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useLocation } from "wouter";
import MemoryGame from "@/components/games/MemoryGame";
import HeartClickGame from "@/components/games/HeartClickGame";
import ColorMatchGame from "@/components/games/ColorMatchGame";
import PuzzleGame from "@/components/games/PuzzleGame";
import ReactionGame from "@/components/games/ReactionGame";
import WordGuessGame from "@/components/games/WordGuessGame";
import RunnerGame from "@/components/games/RunnerGame";
import TriviaGame from "@/components/games/TriviaGame";
import CoinShop from "@/components/monetization/CoinShop";
import PremiumModal from "@/components/monetization/PremiumModal";
import BattlePass from "@/components/monetization/BattlePass";
import Marketplace from "@/components/monetization/Marketplace";
import RewardedAd from "@/components/monetization/RewardedAd";
import Stats from "@/components/monetization/Stats";
import BadgeShowcase from "@/components/profile/BadgeShowcase";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { coins, gems, level, premiumTier } = useCurrency();
  const [, setLocation] = useLocation();
  const [rooms, setRooms] = useState([
    { id: 1, name: "Pizarra 1", code: "DEMO123", isLocked: true }
  ]);
  const [activeRoom, setActiveRoom] = useState(1);
  const [brushSize, setBrushSize] = useState(4);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGamesOpen, setIsGamesOpen] = useState(false);
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Estados de monetización
  const [isCoinShopOpen, setIsCoinShopOpen] = useState(false);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const [isBattlePassOpen, setIsBattlePassOpen] = useState(false);
  const [isMarketplaceOpen, setIsMarketplaceOpen] = useState(false);
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isBadgesOpen, setIsBadgesOpen] = useState(false);
  
  // Estados para la mini pizarra arrastrable
  const [miniPosition, setMiniPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Referencias y estados para el canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState("#000000");
  const [canvasImage, setCanvasImage] = useState<string | null>(null);

  // Inicializar posición de mini pizarra
  useEffect(() => {
    setMiniPosition({
      x: window.innerWidth - 250,
      y: window.innerHeight - 200
    });
  }, []);

  // Generar código aleatorio único
  const generateRoomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const createNewRoom = () => {
    const newId = rooms.length + 1;
    const newCode = generateRoomCode();
    setRooms([...rooms, { id: newId, name: `Pizarra ${newId}`, code: newCode, isLocked: false }]);
    setActiveRoom(newId);
    setRoomCode(newCode);
    setIsModalOpen(false);
  };

  const joinRoom = () => {
    const room = rooms.find(r => r.code === joinCode.toUpperCase());
    if (room) {
      setActiveRoom(room.id);
      setIsModalOpen(false);
      setJoinCode("");
    } else {
      alert("Código de sala no válido");
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Funciones para arrastrar la mini pizarra
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - miniPosition.x,
      y: e.clientY - miniPosition.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      
      // Limitar para que no se salga de la pantalla
      const maxX = window.innerWidth - 200; // ancho aproximado de la mini pizarra
      const maxY = window.innerHeight - 150; // alto aproximado de la mini pizarra
      
      setMiniPosition({
        x: Math.max(10, Math.min(newX, maxX)),
        y: Math.max(10, Math.min(newY, maxY))
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - miniPosition.x,
      y: touch.clientY - miniPosition.y
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      const newX = touch.clientX - dragStart.x;
      const newY = touch.clientY - dragStart.y;
      
      // Limitar para que no se salga de la pantalla
      const maxX = window.innerWidth - 200;
      const maxY = window.innerHeight - 150;
      
      setMiniPosition({
        x: Math.max(10, Math.min(newX, maxX)),
        y: Math.max(10, Math.min(newY, maxY))
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Inicializar canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const miniCanvas = miniCanvasRef.current;
    
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    
    if (miniCanvas) {
      const ctx = miniCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, miniCanvas.width, miniCanvas.height);
      }
    }
  }, []);

  // Sincronizar canvas principal con mini canvas
  const syncMiniCanvas = () => {
    const canvas = canvasRef.current;
    const miniCanvas = miniCanvasRef.current;
    
    if (canvas && miniCanvas) {
      const miniCtx = miniCanvas.getContext('2d');
      if (miniCtx) {
        miniCtx.clearRect(0, 0, miniCanvas.width, miniCanvas.height);
        miniCtx.drawImage(canvas, 0, 0, miniCanvas.width, miniCanvas.height);
      }
    }
  };

  // Funciones de dibujo
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.strokeStyle = currentColor;
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
        syncMiniCanvas();
      }
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const miniCanvas = miniCanvasRef.current;
    
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    
    if (miniCanvas) {
      const ctx = miniCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, miniCanvas.width, miniCanvas.height);
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = document.createElement('img');
        img.onload = () => {
          const canvas = canvasRef.current;
          if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              syncMiniCanvas();
            }
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          {/* Botón de menú hamburguesa para móvil */}
          <Button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            variant="ghost"
            size="sm"
            className="lg:hidden p-2"
          >
            <Menu className="w-6 h-6" />
          </Button>
          <span className="text-2xl">❤️</span>
          <h1 className="text-xl font-bold text-gray-800">DuoLove</h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Currency Display */}
          <div className="hidden sm:flex items-center gap-3 mr-2">
            <button 
              onClick={() => setIsCoinShopOpen(true)}
              className="flex items-center gap-1 bg-yellow-100 border-2 border-yellow-400 rounded-full px-3 py-1 hover:bg-yellow-200 transition-colors"
            >
              <span className="text-xl">💰</span>
              <span className="font-bold text-gray-900">{coins}</span>
            </button>
            <button 
              onClick={() => setIsCoinShopOpen(true)}
              className="flex items-center gap-1 bg-blue-100 border-2 border-blue-400 rounded-full px-3 py-1 hover:bg-blue-200 transition-colors"
            >
              <span className="text-xl">💎</span>
              <span className="font-bold text-gray-900">{gems}</span>
            </button>
            <button 
              onClick={() => setIsStatsOpen(true)}
              className="flex items-center gap-1 bg-purple-100 border-2 border-purple-400 rounded-full px-3 py-1 hover:bg-purple-200 transition-colors"
            >
              <Trophy className="w-4 h-4 text-purple-600" />
              <span className="font-bold text-gray-900">{level}</span>
            </button>
            {premiumTier !== 'free' && (
              <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-full px-3 py-1 flex items-center gap-1">
                <Crown className="w-4 h-4" />
                <span className="font-bold text-xs">{premiumTier.toUpperCase()}</span>
              </div>
            )}
          </div>

          <span className="text-sm text-gray-600 hidden md:inline">
            {user?.name || "Usuario"}
          </span>
          <Button onClick={() => logout()} size="sm" variant="outline">
            Cerrar Sesión
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Overlay para móvil cuando el sidebar está abierto */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed lg:relative
            top-[73px] lg:top-0
            bottom-0 left-0
            w-64 bg-gray-50 border-r border-gray-200 p-4 flex flex-col
            transform transition-transform duration-300 ease-in-out
            z-40
            overflow-y-auto
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          {/* Message */}
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">
              Por favor crea o únete a una sala para poder usar la pizarra.
            </p>
          </div>

          {/* Home Button */}
          <Button 
            onClick={() => setLocation('/')}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white mb-4 flex items-center justify-center gap-2"
          >
            <HomeIcon className="w-4 h-4" />
            Ir al Inicio
          </Button>

          {/* Create Room Button */}
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-red-500 hover:bg-red-600 text-white mb-4 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Crear sala
          </Button>

          {/* Games Button */}
          <Button 
            variant="ghost" 
            className="w-full mb-2 justify-start gap-2 text-pink-600 hover:text-pink-700 hover:bg-pink-50"
            onClick={() => setIsGamesOpen(true)}
          >
            <Gamepad2 className="w-4 h-4" />
            Mini-Juegos
          </Button>

              {/* Chat Button */}
              <Button 
                variant="ghost" 
                className="w-full mb-2 justify-start gap-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                onClick={() => setLocation('/chat')}
              >
                <MessageCircle className="w-4 h-4" />
                Chat
              </Button>          {/* Backgrounds Button */}
          <Button 
            variant="ghost" 
            className="w-full mb-2 justify-start gap-2 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
            onClick={() => setLocation('/backgrounds')}
          >
            <Palette className="w-4 h-4" />
            Fondos de Sala
          </Button>

          {/* Divider */}
          <div className="border-t border-gray-300 my-3"></div>

          {/* Monetization Buttons */}
          <div className="space-y-2 mb-3">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
              onClick={() => setIsCoinShopOpen(true)}
            >
              <ShoppingBag className="w-4 h-4" />
              Tienda de Monedas
            </Button>

            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
              onClick={() => setIsPremiumOpen(true)}
            >
              <Crown className="w-4 h-4" />
              Premium
            </Button>

            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
              onClick={() => setIsBattlePassOpen(true)}
            >
              <Gift className="w-4 h-4" />
              Battle Pass
            </Button>

            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-pink-600 hover:text-pink-700 hover:bg-pink-50"
              onClick={() => setIsBadgesOpen(true)}
            >
              <Award className="w-4 h-4" />
              Mis Insignias
            </Button>

            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
              onClick={() => setIsMarketplaceOpen(true)}
            >
              <Palette className="w-4 h-4" />
              Marketplace
            </Button>

            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-green-600 hover:text-green-700 hover:bg-green-50"
              onClick={() => setIsRewardedAdOpen(true)}
            >
              <Play className="w-4 h-4" />
              Ver Anuncio
            </Button>

            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => setIsStatsOpen(true)}
            >
              <Trophy className="w-4 h-4" />
              Estadísticas
            </Button>
          </div>

          <div className="border-t border-gray-300 my-3"></div>

          {/* Modal para Crear/Unirse a Sala */}
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent className="sm:max-w-[500px] max-w-[95vw] mx-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
                  <span className="text-3xl">🎉</span>
                  ¡Sala Creada!
                </DialogTitle>
                <DialogDescription className="text-center text-base">
                  Comparte este código con tu pareja
                </DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="create" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="create" className="text-sm sm:text-base">
                    Crear Sala
                  </TabsTrigger>
                  <TabsTrigger value="join" className="text-sm sm:text-base">
                    Unirse a Sala
                  </TabsTrigger>
                </TabsList>

                {/* Tab: Crear Sala */}
                <TabsContent value="create" className="space-y-6">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-8 text-white">
                    <h3 className="text-lg font-semibold mb-4 text-center">Mi Sala</h3>
                    
                    {/* QR Code Placeholder */}
                    <div className="bg-white rounded-xl p-6 mb-4 flex items-center justify-center">
                      <div className="w-40 h-40 bg-gray-200 rounded-lg flex items-center justify-center">
                        <span className="text-gray-500 text-sm text-center px-4">
                          QR Code<br/>Próximamente
                        </span>
                      </div>
                    </div>

                    {/* Código de Sala */}
                    <div className="text-center">
                      <p className="text-sm mb-2 opacity-90">Código de sala:</p>
                      <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-6 py-4 mb-4">
                        <p className="text-3xl font-bold tracking-wider">
                          {roomCode || generateRoomCode()}
                        </p>
                      </div>

                      {/* Botón Copiar Código */}
                      <Button
                        onClick={() => copyCode(roomCode || generateRoomCode())}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-all"
                      >
                        {copied ? (
                          <>
                            <Check className="w-5 h-5 mr-2" />
                            ¡Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-5 h-5 mr-2" />
                            Compartir código
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={createNewRoom}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-6 rounded-xl text-lg"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Crear Nueva Sala
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => setIsModalOpen(false)}
                    className="w-full text-purple-600 hover:text-purple-700 hover:bg-purple-50 py-3"
                  >
                    Ir a mis salas
                  </Button>
                </TabsContent>

                {/* Tab: Unirse a Sala */}
                <TabsContent value="join" className="space-y-6">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                      <span className="text-4xl">🔗</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">
                      Únete a una Sala
                    </h3>
                    <p className="text-gray-600 text-sm px-4">
                      Ingresa el código que te compartió tu pareja
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="join-code" className="text-sm font-medium text-gray-700 mb-2 block">
                        Código de Sala
                      </Label>
                      <Input
                        id="join-code"
                        type="text"
                        placeholder="Ej: B8D7NW4X"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        className="text-center text-2xl font-bold tracking-wider uppercase h-14 border-2 focus:border-purple-500"
                        maxLength={8}
                      />
                    </div>

                    <Button
                      onClick={joinRoom}
                      disabled={joinCode.length < 6}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-6 rounded-xl text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Unirse a la Sala
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => setIsModalOpen(false)}
                      className="w-full border-2 border-gray-200 hover:border-gray-300 py-3"
                    >
                      Cancelar
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>

          {/* Room List */}
          <div className="flex-1 space-y-2 overflow-y-auto">
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => {
                  setActiveRoom(room.id);
                  setIsSidebarOpen(false); // Cerrar sidebar al seleccionar en móvil
                }}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeRoom === room.id
                    ? 'bg-red-100 border-2 border-red-500 text-red-700'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{room.name}</span>
                  {room.isLocked && <span className="text-xs">🔒</span>}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Código: {room.code}
                </div>
              </button>
            ))}
          </div>

          {/* Settings Button */}
          <Button 
            variant="ghost" 
            className="w-full mt-2 justify-start gap-2"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings className="w-4 h-4" />
            Configuración
          </Button>
        </aside>

        {/* Canvas Area */}
        <main 
          className="flex-1 flex flex-col bg-gray-100 w-full lg:w-auto"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Toolbar */}
          <div className="bg-white border-b border-gray-200 px-3 sm:px-6 py-3 flex items-center justify-between overflow-x-auto">
            <div className="flex items-center gap-2 sm:gap-3">
              <Button variant="ghost" size="sm" className="p-2" onClick={clearCanvas}>
                <X className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="sm" className="p-2" onClick={() => document.getElementById('image-upload')?.click()}>
                <Image className="w-5 h-5" />
              </Button>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button variant="ghost" size="sm" className="p-2 bg-blue-100">
                <Pen className="w-5 h-5 text-blue-600" />
              </Button>
              <input
                type="color"
                value={currentColor}
                onChange={(e) => setCurrentColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer"
                title="Seleccionar color"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Grosor: {brushSize}</span>
              <input
                type="range"
                min="1"
                max="20"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-20 sm:w-32 accent-red-500"
              />
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 p-4 sm:p-8 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl h-full max-h-[calc(100vh-250px)] relative overflow-hidden">
              <canvas
                ref={canvasRef}
                width={1200}
                height={800}
                className="w-full h-full cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
            </div>
          </div>

          {/* Mini Pizarra Flotante Arrastrable */}
          <div
            className={`fixed ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} z-50`}
            style={{
              left: `${miniPosition.x}px`,
              top: `${miniPosition.y}px`,
            }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
          >
            <div className="bg-purple-100 border-2 border-purple-300 rounded-lg p-2 sm:p-3 w-36 sm:w-48 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-purple-700">Mini pizarra</span>
                <button 
                  className="text-white bg-purple-600 hover:bg-purple-700 p-1.5 rounded-full transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsSettingsOpen(true);
                  }}
                >
                  <Settings className="w-3 h-3" />
                </button>
              </div>
              <canvas
                ref={miniCanvasRef}
                width={192}
                height={128}
                className="bg-white rounded w-full h-20 sm:h-24 pointer-events-none"
              />
            </div>
          </div>
        </main>
      </div>

      {/* Modal de Mini-Juegos */}
      <Dialog open={isGamesOpen} onOpenChange={setIsGamesOpen}>
        <DialogContent className="sm:max-w-[900px] max-w-full h-full sm:h-auto m-0 sm:m-auto sm:rounded-lg rounded-none p-0">
          {/* Header con fondo degradado */}
          <div className="bg-gradient-to-r from-pink-400 via-purple-400 to-pink-500 p-6 sm:rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                  <Gamepad2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Mini-Juegos</h2>
                  <p className="text-sm text-white/90">¡8 juegos diferentes para ganar recompensas!</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsGamesOpen(false)}
                className="text-white hover:bg-white/20 p-2 hidden sm:flex"
              >
                <X className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* Banner de recompensas */}
          <div className="bg-pink-50 border-l-4 border-pink-500 p-4 mx-6 mt-4 rounded-lg">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-pink-600" />
              <div>
                <h3 className="font-bold text-pink-900">¡8 Mini-Juegos Diferentes!</h3>
                <p className="text-sm text-pink-700">Cada juego te da monedas, XP y gemas según tu desempeño</p>
              </div>
            </div>
          </div>

          {/* Grid de Juegos */}
          <div className="p-4 overflow-y-auto max-h-[calc(100vh-200px)] sm:max-h-[600px]">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              
              {/* Juego 1: Corazones Enamorados */}
              <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-3 border-2 border-pink-200 hover:border-pink-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Fácil
                  </div>
                  <Heart className="w-4 h-4 text-pink-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Corazones Enamorados</h3>
                <p className="text-xs text-gray-600 mb-2">Encuentra las parejas</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>100 monedas</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('memory')}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 2: Tiro al Blanco del Amor */}
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-3 border-2 border-yellow-200 hover:border-yellow-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Media
                  </div>
                  <Zap className="w-4 h-4 text-yellow-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Tiro al Blanco del Amor</h3>
                <p className="text-xs text-gray-600 mb-2">Haz clic rápido</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>Score × 1.5</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('heartClick')}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 3: Colores del Amor */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-3 border-2 border-purple-200 hover:border-purple-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Fácil
                  </div>
                  <Palette className="w-4 h-4 text-purple-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Colores del Amor</h3>
                <p className="text-xs text-gray-600 mb-2">Empareja colores</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>Score × 1.2</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('colorMatch')}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 4: Rompecabezas de Parejas */}
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-3 border-2 border-blue-200 hover:border-blue-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Media
                  </div>
                  <Puzzle className="w-4 h-4 text-blue-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Rompecabezas</h3>
                <p className="text-xs text-gray-600 mb-2">Ordena piezas</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>150 monedas</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('puzzle')}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 5: Reacción en Pareja */}
              <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-3 border-2 border-green-200 hover:border-green-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Media
                  </div>
                  <Zap className="w-4 h-4 text-green-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Reacción en Pareja</h3>
                <p className="text-xs text-gray-600 mb-2">Compite rápido</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>Score × 1.5</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('reaction')}
                  className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 6: Adivina la Palabra */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-3 border-2 border-indigo-200 hover:border-indigo-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Media
                  </div>
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Adivina la Palabra</h3>
                <p className="text-xs text-gray-600 mb-2">Descubre palabras</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>Score × 1.3</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('wordGuess')}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 7: Carrera de Cupido */}
              <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl p-3 border-2 border-cyan-200 hover:border-cyan-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Media
                  </div>
                  <Zap className="w-4 h-4 text-cyan-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Carrera de Cupido</h3>
                <p className="text-xs text-gray-600 mb-2">Esquiva y salta</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>Score + dist.</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('runner')}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

              {/* Juego 8: Trivia del Amor */}
              <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-3 border-2 border-orange-200 hover:border-orange-400 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Fácil
                  </div>
                  <Brain className="w-4 h-4 text-orange-500" />
                </div>
                <h3 className="font-bold text-sm mb-1">Trivia del Amor</h3>
                <p className="text-xs text-gray-600 mb-2">Pon a prueba tu mente</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-2">
                  <Trophy className="w-3 h-3" />
                  <span>Score × 1.5</span>
                </div>
                <Button 
                  onClick={() => setActiveGame('trivia')}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-lg text-xs py-2"
                >
                  Jugar
                </Button>
              </div>

            </div>

            {/* Botón de cerrar para móvil */}
            <div className="sm:hidden mt-6">
              <Button
                onClick={() => setIsGamesOpen(false)}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white py-6 rounded-xl text-lg font-semibold"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Ajustes */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-[500px] max-w-full h-full sm:h-auto m-0 sm:m-auto sm:rounded-lg rounded-none p-0">
          {/* Header con fondo y botón de retroceso */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-6 sm:rounded-t-lg">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSettingsOpen(false)}
                className="text-white hover:bg-white/20 p-2 sm:hidden"
              >
                <X className="w-6 h-6" />
              </Button>
              <h2 className="text-2xl font-bold text-white">Ajustes</h2>
            </div>
          </div>

          <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(100vh-120px)] sm:max-h-[500px]">
            {/* Mi nombre */}
            <div className="bg-purple-50 rounded-xl p-4">
              <Label htmlFor="user-name" className="text-sm font-medium text-gray-700 mb-2 block">
                Mi nombre
              </Label>
              <Input
                id="user-name"
                type="text"
                defaultValue={user?.name || "Usuario"}
                className="bg-white border-2 border-purple-200 focus:border-purple-500"
                placeholder="Ingresa tu nombre"
              />
            </div>

            {/* Sin sala */}
            <button className="w-full bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:bg-gray-50 transition">
              <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                <Key className="w-5 h-5 text-pink-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-800">Sin sala</h3>
                <p className="text-sm text-gray-500">Estado de la conexión</p>
              </div>
            </button>

            {/* Miembros de la sala */}
            <button className="w-full bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:bg-gray-50 transition">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-800">Miembros de la sala</h3>
                <p className="text-sm text-gray-500">Ver participantes</p>
              </div>
            </button>

            {/* Administrar suscripción */}
            <button className="w-full bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:bg-gray-50 transition">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-800">Administrar suscripción</h3>
                <p className="text-sm text-gray-500">Plan actual y facturación</p>
              </div>
            </button>

            {/* Reiniciar cuenta */}
            <button className="w-full bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:bg-gray-50 transition">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <RotateCw className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-800">Reiniciar cuenta</h3>
                <p className="text-sm text-gray-500">Restablecer configuración</p>
              </div>
            </button>

            {/* TikTok */}
            <button className="w-full bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:bg-gray-50 transition">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-800">TikTok</h3>
                <p className="text-sm text-gray-500">Síguenos en redes sociales</p>
              </div>
            </button>

            {/* Botón de cerrar para desktop */}
            <div className="hidden sm:block pt-4">
              <Button
                onClick={() => setIsSettingsOpen(false)}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white py-6 rounded-xl text-lg font-semibold"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Componentes de Juegos */}
      <MemoryGame 
        isOpen={activeGame === 'memory'} 
        onClose={() => setActiveGame(null)} 
      />
      <HeartClickGame 
        isOpen={activeGame === 'heartClick'} 
        onClose={() => setActiveGame(null)} 
      />
      <ColorMatchGame 
        isOpen={activeGame === 'colorMatch'} 
        onClose={() => setActiveGame(null)} 
      />
      <PuzzleGame 
        isOpen={activeGame === 'puzzle'} 
        onClose={() => setActiveGame(null)} 
      />
      <ReactionGame 
        isOpen={activeGame === 'reaction'} 
        onClose={() => setActiveGame(null)} 
      />
      <WordGuessGame 
        isOpen={activeGame === 'wordGuess'} 
        onClose={() => setActiveGame(null)} 
      />
      <RunnerGame 
        isOpen={activeGame === 'runner'} 
        onClose={() => setActiveGame(null)} 
      />
      <TriviaGame 
        isOpen={activeGame === 'trivia'} 
        onClose={() => setActiveGame(null)} 
      />

      {/* Componentes de Monetización */}
      <CoinShop 
        isOpen={isCoinShopOpen} 
        onClose={() => setIsCoinShopOpen(false)} 
      />
      <PremiumModal 
        isOpen={isPremiumOpen} 
        onClose={() => setIsPremiumOpen(false)} 
      />
      <BattlePass 
        isOpen={isBattlePassOpen} 
        onClose={() => setIsBattlePassOpen(false)} 
      />
      <BadgeShowcase 
        isOpen={isBadgesOpen} 
        onClose={() => setIsBadgesOpen(false)} 
      />
      <Marketplace 
        isOpen={isMarketplaceOpen} 
        onClose={() => setIsMarketplaceOpen(false)} 
      />
      <RewardedAd 
        isOpen={isRewardedAdOpen} 
        onClose={() => setIsRewardedAdOpen(false)} 
      />
      <Stats 
        isOpen={isStatsOpen} 
        onClose={() => setIsStatsOpen(false)} 
      />

    </div>
  );
}
