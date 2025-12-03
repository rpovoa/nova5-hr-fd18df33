
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const Login = () => {
  const [loginInput, setLoginInput] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginInput || !password) {
      toast.error("Por favor, preencha o código de acesso e senha");
      return;
    }

    setLoading(true);

    try {
      console.log('Submitting login form');
      console.log('Login input:', loginInput);
      console.log('Password length:', password.length);
      
      // Lookup email by username (primeiro em employees, depois em platform_users)
      console.log('Looking up email for username in employees:', loginInput);
      let resolvedEmail: string | null = null;

      const { data: employeeData, error: employeeError } = await supabase
        .from('employees')
        .select('email')
        .eq('username', loginInput)
        .maybeSingle();

      if (employeeError) {
        console.error('Error looking up username in employees:', employeeError);
      }

      if (employeeData) {
        resolvedEmail = employeeData.email;
      } else {
        console.log('Username not found in employees, checking platform_users');
        const { data: platformUserData, error: platformError } = await supabase
          .from('platform_users')
          .select('email')
          .eq('username', loginInput)
          .maybeSingle();

        if (platformError) {
          console.error('Error looking up username in platform_users:', platformError);
        }

        if (platformUserData) {
          resolvedEmail = platformUserData.email;
        }
      }

      if (!resolvedEmail) {
        toast.error("Código de acesso inválido", {
          description: "Verifique se o código está correto"
        });
        setLoading(false);
        return;
      }

      const email = resolvedEmail;
      console.log('Found email for username:', email);
      
      const { error } = await signIn(email, password);
      
      if (error) {
        console.error('Login error:', error);
        
        let errorMessage = "Erro ao fazer login";
        let errorDescription = error.message;
        
        switch (error.message) {
          case "Invalid login credentials":
            errorDescription = "Código de acesso ou senha incorretos.";
            break;
          case "Email not confirmed":
            errorDescription = "Email não confirmado. Verifique sua caixa de entrada ou confirme o email no Supabase.";
            break;
          case "Too many requests":
            errorDescription = "Muitas tentativas de login. Tente novamente em alguns minutos.";
            break;
          default:
            errorDescription = `Erro: ${error.message}`;
        }
        
        toast.error(errorMessage, {
          description: errorDescription
        });
      } else {
        console.log('Login successful');
        toast.success("Login realizado com sucesso!");
        navigate("/");
      }
    } catch (error) {
      console.error('Unexpected login error:', error);
      toast.error("Erro inesperado ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 relative">
        <img
          src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
          alt="Team collaboration"
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold text-gray-900 mb-2">FIVE</CardTitle>
            <CardTitle className="text-2xl font-semibold text-gray-900">Bem-vindo 👋</CardTitle>
            <CardDescription>Por favor, faça login aqui</CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="loginInput">Código de Acesso</Label>
                <Input
                  id="loginInput"
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="Digite seu código de acesso"
                  required
                  autoComplete="username"
                />
                <p className="text-xs text-muted-foreground">
                  Use o código de acesso fornecido (ex: nome-1234)
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="pr-12"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              
              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
