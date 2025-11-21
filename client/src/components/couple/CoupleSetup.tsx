import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Copy, Check, Users, Heart, AlertCircle } from "lucide-react";

interface CoupleSetupProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected: () => void;
}

export default function CoupleSetup({ isOpen, onClose, onConnected }: CoupleSetupProps) {
  const [mode, setMode] = useState<"choose" | "create" | "join">("choose");
  const [inviteCode, setInviteCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);

  const createCodeMutation = trpc.couple.createInviteCode.useMutation();
  const joinMutation = trpc.couple.joinWithCode.useMutation();

  const handleCreateCode = async () => {
    try {
      const result = await createCodeMutation.mutateAsync();
      setInviteCode(result.inviteCode);
      setMode("create");
    } catch (error: any) {
      alert(error.message || "Error al crear código");
    }
  };

  const handleJoin = async () => {
    try {
      await joinMutation.mutateAsync({ inviteCode: joinCode });
      onConnected();
      onClose();
    } catch (error: any) {
      alert(error.message || "Error al unirse");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            Conectar con tu Pareja
          </DialogTitle>
          <DialogDescription>
            Para usar el chat, necesitas conectarte con tu pareja
          </DialogDescription>
        </DialogHeader>

        {mode === "choose" && (
          <div className="space-y-4 py-4">
            <Button
              onClick={handleCreateCode}
              className="w-full h-auto py-6 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
              disabled={createCodeMutation.isPending}
            >
              <div className="text-center">
                <Users className="w-8 h-8 mx-auto mb-2" />
                <div className="font-bold text-lg">Crear Código de Invitación</div>
                <div className="text-xs opacity-90">Genera un código para compartir</div>
              </div>
            </Button>

            <Button
              onClick={() => setMode("join")}
              variant="outline"
              className="w-full h-auto py-6 border-2 border-purple-300 hover:bg-purple-50"
            >
              <div className="text-center">
                <Heart className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                <div className="font-bold text-lg text-gray-900">Unirme con Código</div>
                <div className="text-xs text-gray-600">Ingresa el código de tu pareja</div>
              </div>
            </Button>
          </div>
        )}

        {mode === "create" && (
          <div className="space-y-4 py-4">
            <div className="bg-gradient-to-r from-pink-50 to-purple-50 border-2 border-purple-200 rounded-lg p-6 text-center">
              <div className="text-sm text-gray-600 mb-2">Tu Código de Invitación</div>
              <div className="text-3xl font-bold text-purple-600 mb-4 tracking-wider">
                {inviteCode}
              </div>
              <Button
                onClick={copyToClipboard}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar Código
                  </>
                )}
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                Comparte este código con tu pareja para que puedan conectarse y usar el chat juntos
              </div>
            </div>

            <Button
              onClick={() => {
                setMode("choose");
                setInviteCode("");
              }}
              variant="ghost"
              className="w-full"
            >
              Volver
            </Button>
          </div>
        )}

        {mode === "join" && (
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Código de Invitación
              </label>
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Ingresa el código"
                maxLength={10}
                className="text-center text-lg tracking-wider font-mono"
              />
            </div>

            <Button
              onClick={handleJoin}
              disabled={joinCode.length < 8 || joinMutation.isPending}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
            >
              {joinMutation.isPending ? "Conectando..." : "Conectar"}
            </Button>

            <Button
              onClick={() => {
                setMode("choose");
                setJoinCode("");
              }}
              variant="ghost"
              className="w-full"
            >
              Volver
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
