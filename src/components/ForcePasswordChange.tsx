import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Lock } from "lucide-react";

interface ForcePasswordChangeProps {
  onPasswordChanged: () => void;
}

export const ForcePasswordChange = ({ onPasswordChanged }: ForcePasswordChangeProps) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const validatePassword = (password: string) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return {
      isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem",
        variant: "destructive",
      });
      return;
    }

    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      toast({
        title: "Erro",
        description: "A senha não atende aos requisitos de segurança",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('change-password', {
        body: { new_password: newPassword }
      });

      if (error) {
        // Handle specific password validation errors from backend
        if (error.message?.includes('requirements')) {
          toast({
            title: "Erro de validação",
            description: "A senha não atende aos requisitos de segurança",
            variant: "destructive",
          });
          return;
        }
        throw error;
      }

      toast({
        title: "Sucesso",
        description: "Senha alterada com sucesso!",
      });

      // Force refresh user session to update metadata
      await supabase.auth.refreshSession();
      
      // Wait a brief moment for the session to update
      setTimeout(() => {
        onPasswordChanged();
      }, 1000);
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao alterar senha",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const validation = validatePassword(newPassword);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            <Lock className="h-6 w-6 text-yellow-600" />
          </div>
          <CardTitle className="text-2xl">Alterar Senha</CardTitle>
          <CardDescription>
            Por motivos de segurança, você deve alterar sua senha temporária antes de continuar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nova Senha</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Digite sua nova senha"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirme sua nova senha"
                required
              />
            </div>

            {newPassword && (
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">Requisitos da senha:</Label>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center ${validation.minLength ? 'text-green-600' : 'text-red-600'}`}>
                    <span className="mr-2">{validation.minLength ? '✓' : '✗'}</span>
                    Mínimo 8 caracteres
                  </div>
                  <div className={`flex items-center ${validation.hasUpperCase ? 'text-green-600' : 'text-red-600'}`}>
                    <span className="mr-2">{validation.hasUpperCase ? '✓' : '✗'}</span>
                    Pelo menos uma letra maiúscula
                  </div>
                  <div className={`flex items-center ${validation.hasLowerCase ? 'text-green-600' : 'text-red-600'}`}>
                    <span className="mr-2">{validation.hasLowerCase ? '✓' : '✗'}</span>
                    Pelo menos uma letra minúscula
                  </div>
                  <div className={`flex items-center ${validation.hasNumbers ? 'text-green-600' : 'text-red-600'}`}>
                    <span className="mr-2">{validation.hasNumbers ? '✓' : '✗'}</span>
                    Pelo menos um número
                  </div>
                  <div className={`flex items-center ${validation.hasSpecialChar ? 'text-green-600' : 'text-red-600'}`}>
                    <span className="mr-2">{validation.hasSpecialChar ? '✓' : '✗'}</span>
                    Pelo menos um caractere especial
                  </div>
                </div>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || !validation.isValid || newPassword !== confirmPassword}
            >
              {loading ? "Alterando..." : "Alterar Senha"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};