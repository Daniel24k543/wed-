import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";
import { useLocation } from "wouter";

type AuthMode = "login" | "register" | null;

export default function Landing() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [scrollY, setScrollY] = useState(0);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const newsletterMutation = trpc.newsletter.subscribe.useMutation();
  const statsQuery = trpc.newsletter.getStats.useQuery();
  const loginMutation = trpc.auth.login.useMutation();
  const registerMutation = trpc.auth.register.useMutation();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginData.email || !loginData.password) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    setIsAuthLoading(true);
    try {
      const result = await loginMutation.mutateAsync({
        email: loginData.email,
        password: loginData.password,
      });

      if (result.success) {
        toast.success(result.message);
        setAuthMode(null);
        setLoginData({ email: "", password: "" });
        // Redirigir a la página principal después de login exitoso
        setTimeout(() => {
          window.location.href = "/home";
        }, 500);
      }
    } catch (error: any) {
      toast.error(error.message || "Error al iniciar sesión");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!registerData.name || !registerData.email || !registerData.password || !registerData.confirmPassword) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    if (registerData.password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setIsAuthLoading(true);
    try {
      const result = await registerMutation.mutateAsync({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
      });

      if (result.success) {
        toast.success(result.message);
        setAuthMode(null);
        setRegisterData({ name: "", email: "", password: "", confirmPassword: "" });
        // Redirigir a la página principal después de registro exitoso
        setTimeout(() => {
          window.location.href = "/home";
        }, 500);
      }
    } catch (error: any) {
      toast.error(error.message || "Error al crear la cuenta");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    // Redirigir al flujo OAuth
    window.location.href = getLoginUrl();
  };

  // Redirigir usuarios autenticados a /home
  useEffect(() => {
    if (!loading && isAuthenticated) {
      window.location.href = "/home";
    }
  }, [loading, isAuthenticated]);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await newsletterMutation.mutateAsync({ email, name });
      if (result.success) {
        toast.success(result.message);
        setEmail("");
        setName("");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Error al suscribirse. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-pink-50">
        <div className="text-indigo-600 font-semibold">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 overflow-hidden">
      {/* Navigation */}
      <nav className={`w-full transition-all duration-300 ${
        isScrolled ? "bg-white/95 backdrop-blur shadow-lg" : "bg-transparent"
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/icon-heart.png" alt="DuoLove" className="w-8 h-8" />
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
              DuoLove
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-gray-700 hover:text-indigo-600 transition font-medium">
              Características
            </a>
            <a href="#testimonios" className="text-gray-700 hover:text-indigo-600 transition font-medium">
              Testimonios
            </a>
            <a href="/faq" className="text-gray-700 hover:text-indigo-600 transition font-medium">
              FAQ
            </a>
            {isAuthenticated && (
              <Button
                onClick={() => logout()}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Cerrar Sesión
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section with Parallax */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <img 
            src="/feature-bg.png" 
            alt="bg" 
            className="absolute inset-0 w-full h-full object-cover opacity-30"
            style={{ transform: `translateY(${scrollY * 0.5}px)` }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-6xl md:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-indigo-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                  Fortalece tu Amor
                </span>
                <br />
                <span className="text-gray-800">con DuoLove</span>
              </h1>
              <p className="text-xl text-gray-600 max-w-lg leading-relaxed">
                La aplicación diseñada para parejas que desean crear momentos inolvidables, compartir emociones y construir una relación más fuerte cada día.
              </p>
            </div>

            <div className="flex gap-4 pt-4 flex-wrap">
              <Button onClick={() => setAuthMode("register")} className="bg-gradient-to-r from-indigo-600 to-pink-600 text-white hover:shadow-lg hover:shadow-indigo-200 px-8 py-6 text-lg font-semibold transition-all">
                Comenzar Gratis
              </Button>
              <Button onClick={() => setAuthMode("login")} variant="outline" className="px-8 py-6 text-lg font-semibold border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50">
                Iniciar Sesión
              </Button>
            </div>

            {/* Download Buttons */}
            <div className="flex gap-4 pt-6 flex-wrap">
              <a
                href="https://play.google.com/store/apps/details?id=com.duolove.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition font-semibold"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.609 22.186a.996.996 0 0 1-.609-.908V2.722c0-.385.22-.738.609-.908zm.318-.318C4.412.779 5.146 0 6.036 0c.675 0 1.314.286 1.764.754l10.277 10.277a1.994 1.994 0 0 1 0 2.822L7.8 23.13c-.45.468-1.089.754-1.764.754-.89 0-1.624-.779-1.909-1.496L21.614 12 3.927 2.496z"/>
                </svg>
                Google Play
              </a>
              <a
                href="https://apps.apple.com/app/duolove/id1234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition font-semibold"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.05 2.29.89 3.08.89.79 0 2.04-1.1 3.28-.95 1.62.05 2.79.91 3.46 2.27-3.27 2.03-2.79 6.02.48 7.56-.6 1.44-1.62 2.58-3.3 3.2zm-3.11-13.42c-.33-2.12 1.61-4.04 3.52-4.3.35 2.34-2.21 4.05-3.52 4.3z"/>
                </svg>
                App Store
              </a>
            </div>

            <div className="flex gap-12 pt-8">
              <div className="space-y-1">
                <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
                  50K+
                </div>
                <div className="text-gray-600 font-medium">Parejas Felices</div>
              </div>
              <div className="space-y-1">
                <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
                  4.9★
                </div>
                <div className="text-gray-600 font-medium">Calificación</div>
              </div>
              <div className="space-y-1">
                <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
                  1M+
                </div>
                <div className="text-gray-600 font-medium">Momentos</div>
              </div>
            </div>
          </div>

          <div className="relative h-96 md:h-full flex items-center justify-center">
            <img 
              src="/hero-illustration.png" 
              alt="Pareja" 
              className="w-full h-auto object-contain drop-shadow-2xl"
              style={{ transform: `translateY(${scrollY * 0.3}px)` }}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              Características que Fortalecen tu Relación
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Descubre todas las herramientas diseñadas para que compartas momentos especiales con tu pareja
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon="/icon-drawing.png"
              title="Pizarra Compartida"
              description="Dibujen juntos en tiempo real, expresen su creatividad y creen arte romántico que perdure para siempre."
            />
            <FeatureCard
              icon="/icon-diary.png"
              title="Diario de Pareja"
              description="Registren sus emociones, momentos especiales y construyan una hermosa historia de amor juntos."
            />
            <FeatureCard
              icon="/icon-calendar.png"
              title="Calendario de Aniversarios"
              description="Nunca olviden fechas importantes con recordatorios automáticos que mantienen viva la magia."
            />
            <FeatureCard
              icon="/icon-room.png"
              title="Salas Privadas"
              description="Espacios exclusivos solo para ustedes dos, donde compartir momentos íntimos sin preocupaciones."
            />
            <FeatureCard
              icon="/icon-lock.png"
              title="Seguridad Total"
              description="Protección de datos de nivel bancario. Su amor está seguro con la mejor tecnología disponible."
            />
            <FeatureCard
              icon="/icon-heart.png"
              title="Personalización"
              description="Adapten la app a cada momento especial con temas y colores que reflejen su amor."
            />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonios" className="py-24 bg-gradient-to-br from-indigo-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              Lo que Dicen Nuestras Parejas
            </h2>
            <p className="text-xl text-gray-600">
              Miles de parejas han fortalecido su relación con DuoLove
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <TestimonialCard
              avatar="/testimonial-avatar.png"
              quote="DuoLove cambió completamente nuestra forma de comunicarnos. La pizarra compartida se convirtió en nuestro lugar favorito para expresar amor."
              author="María y Carlos"
              location="Madrid, España"
              years="3 años juntos"
            />
            <TestimonialCard
              avatar="/testimonial-avatar.png"
              quote="El diario de pareja nos ayudó a recordar todos los momentos especiales. Es como tener un tesoro de nuestro amor en un solo lugar."
              author="Ana y Juan"
              location="Barcelona, España"
              years="5 años juntos"
            />
          </div>

          <div className="grid md:grid-cols-4 gap-6 mt-16">
            <StatCard number="50K+" label="Parejas Registradas" />
            <StatCard number="1M+" label="Momentos Compartidos" />
            <StatCard number="4.9" label="Calificación Promedio" />
            <StatCard number="99%" label="Parejas Satisfechas" />
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 bg-white">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            Mantente Conectado
          </h2>
          <p className="text-xl text-gray-600 mb-12">
            Recibe consejos para parejas, actualizaciones y ofertas exclusivas
          </p>

          <form onSubmit={handleNewsletterSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Tu nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-6 py-4 rounded-xl border-2 border-gray-200 focus:border-indigo-600 focus:outline-none text-gray-900 placeholder-gray-500 transition disabled:opacity-50"
            />
            <input
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-6 py-4 rounded-xl border-2 border-gray-200 focus:border-indigo-600 focus:outline-none text-gray-900 placeholder-gray-500 transition disabled:opacity-50"
            />
            <Button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-indigo-600 to-pink-600 text-white hover:shadow-lg py-4 text-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Suscribiendo..." : "Suscribirse"}
            </Button>
          </form>

          <p className="text-gray-600 text-sm mt-6">
            Únete a más de {statsQuery.data?.activeSubscribers || "25,000"} parejas que ya reciben nuestro newsletter
          </p>
        </div>
      </section>

      {/* Footer Decoration */}
      <section className="relative py-12 bg-gradient-to-r from-indigo-600 via-pink-600 to-purple-600 overflow-hidden">
        <img 
          src="/footer-decoration.png" 
          alt="decoration" 
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center text-white space-y-4">
          <p className="text-lg font-semibold">DuoLove</p>
          <div className="flex justify-center gap-6 text-sm flex-wrap">
            <a href="/terms" className="hover:opacity-80 transition">Terminos</a>
            <span>•</span>
            <a href="/privacy" className="hover:opacity-80 transition">Privacidad</a>
            <span>•</span>
            <a href="/faq" className="hover:opacity-80 transition">FAQ</a>
            <span>•</span>
            <a href="/login" className="hover:opacity-80 transition">Iniciar Sesion</a>
          </div>
          <p className="text-white/80">
            © 2025 DuoLove. Hecho con amor para parejas enamoradas.
          </p>
        </div>
      </section>

      {/* Modal de Login */}
      <Dialog open={authMode === "login"} onOpenChange={(open) => !open && setAuthMode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Iniciar Sesión</DialogTitle>
            <DialogDescription>Ingresa tus credenciales para acceder a tu cuenta</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleLoginSubmit} className="space-y-4 mt-4">
            <Button type="button" variant="outline" className="w-full h-12 rounded-xl border-gray-200 hover:bg-gray-50" onClick={handleGoogleAuth}>
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continuar con Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-400">o</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-email" className="text-gray-700 font-medium">Correo electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input 
                  id="login-email" 
                  type="email" 
                  placeholder="ejemplo@correo.com" 
                  className="pl-10 bg-gray-50 border-gray-200 focus:border-pink-500 focus:ring-pink-500 h-12 rounded-xl" 
                  value={loginData.email}
                  onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password" className="text-gray-700 font-medium">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input 
                  id="login-password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:border-pink-500 focus:ring-pink-500 h-12 rounded-xl" 
                  value={loginData.password}
                  onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  required 
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" className="border-gray-300 text-pink-600 focus:ring-pink-500 rounded" />
                <label htmlFor="remember" className="text-sm text-gray-600">Recordarme</label>
              </div>
              <a href="#" className="text-sm font-medium text-pink-600 hover:text-pink-500">¿Olvidó su contraseña?</a>
            </div>

            <Button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white h-12 rounded-xl font-medium" disabled={isAuthLoading}>
              {isAuthLoading ? "Ingresando..." : "Ingresar"}
            </Button>

            <p className="text-center text-sm text-gray-600">
              ¿No tienes cuenta? <button type="button" onClick={() => setAuthMode("register")} className="text-pink-600 font-bold hover:underline">Regístrate</button>
            </p>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de Registro */}
      <Dialog open={authMode === "register"} onOpenChange={(open) => !open && setAuthMode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Crear Cuenta</DialogTitle>
            <DialogDescription>Completa tus datos para comenzar a fortalecer tu relación</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRegisterSubmit} className="space-y-4 mt-4">
            <Button type="button" variant="outline" className="w-full h-12 rounded-xl border-gray-200 hover:bg-gray-50" onClick={handleGoogleAuth}>
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Registrarse con Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-400">o</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-name" className="text-gray-700 font-medium">Nombre completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input id="register-name" type="text" placeholder="Tu nombre" className="pl-10 bg-gray-50 border-gray-200 focus:border-pink-500 focus:ring-pink-500 h-12 rounded-xl" value={registerData.name} onChange={(e) => setRegisterData({...registerData, name: e.target.value})} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-email" className="text-gray-700 font-medium">Correo electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input id="register-email" type="email" placeholder="ejemplo@correo.com" className="pl-10 bg-gray-50 border-gray-200 focus:border-pink-500 focus:ring-pink-500 h-12 rounded-xl" value={registerData.email} onChange={(e) => setRegisterData({...registerData, email: e.target.value})} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-password" className="text-gray-700 font-medium">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input id="register-password" type={showPassword ? "text" : "password"} placeholder="••••••••" className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:border-pink-500 focus:ring-pink-500 h-12 rounded-xl" value={registerData.password} onChange={(e) => setRegisterData({...registerData, password: e.target.value})} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-gray-700 font-medium">Confirmar contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input id="confirm-password" type={showPassword ? "text" : "password"} placeholder="••••••••" className="pl-10 bg-gray-50 border-gray-200 focus:border-pink-500 focus:ring-pink-500 h-12 rounded-xl" value={registerData.confirmPassword} onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})} required />
              </div>
            </div>

            <Button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white h-12 rounded-xl font-medium" disabled={isAuthLoading}>
              {isAuthLoading ? "Creando cuenta..." : "Crear Cuenta"}
            </Button>

            <p className="text-center text-sm text-gray-600">
              ¿Ya tienes cuenta? <button type="button" onClick={() => setAuthMode("login")} className="text-pink-600 font-bold hover:underline">Inicia sesión</button>
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border-2 border-gray-100 hover:border-indigo-200 hover:shadow-xl transition-all duration-300 space-y-4">
      <img src={icon} alt={title} className="w-16 h-16 object-contain group-hover:scale-110 transition-transform" />
      <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

function TestimonialCard({
  avatar,
  quote,
  author,
  location,
  years,
}: {
  avatar: string;
  quote: string;
  author: string;
  location: string;
  years: string;
}) {
  return (
    <div className="p-8 rounded-2xl bg-white border-2 border-gray-100 hover:shadow-xl transition-all duration-300 space-y-6">
      <p className="text-lg text-gray-700 italic leading-relaxed">"{quote}"</p>
      <div className="flex items-center gap-4">
        <img src={avatar} alt={author} className="w-16 h-16 rounded-full object-cover" />
        <div>
          <p className="font-bold text-gray-900">{author}</p>
          <p className="text-sm text-gray-600">{location}</p>
          <p className="text-sm text-indigo-600 font-medium">{years}</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div className="p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-pink-50 border-2 border-indigo-100 text-center">
      <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent mb-2">
        {number}
      </div>
      <div className="text-gray-600 font-medium">{label}</div>
    </div>
  );
}
