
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
      toast.error("Please enter your access code and password");
      return;
    }

    setLoading(true);

    try {
      const { data: lookupData, error: lookupError } = await supabase.functions.invoke('lookup-username', {
        body: { username: loginInput }
      });

      if (lookupError || !lookupData?.email) {
        toast.error("Invalid access code", {
          description: "Please check if the code is correct"
        });
        setLoading(false);
        return;
      }

      const resolvedEmail = lookupData.email;
      const email = resolvedEmail;
      
      const { error } = await signIn(email, password);
      
      if (error) {
        console.error('Login error:', error);
        
        let errorMessage = "Login error";
        let errorDescription = error.message;
        
        switch (error.message) {
          case "Invalid login credentials":
            errorDescription = "Incorrect access code or password.";
            break;
          case "Email not confirmed":
            errorDescription = "Email not confirmed. Check your inbox or confirm the email in the system.";
            break;
          case "Too many requests":
            errorDescription = "Too many login attempts. Please try again in a few minutes.";
            break;
          default:
            errorDescription = `Error: ${error.message}`;
        }
        
        toast.error(errorMessage, {
          description: errorDescription
        });
      } else {
        toast.success("Login successful!");
        navigate("/");
      }
    } catch (error) {
      console.error('Unexpected login error:', error);
      toast.error("Unexpected login error");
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
            <CardTitle className="text-2xl font-semibold text-gray-900">Welcome 👋</CardTitle>
            <CardDescription>Please log in here</CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="loginInput">Access Code</Label>
                <Input
                  id="loginInput"
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="Enter your access code"
                  required
                  autoComplete="username"
                />
                <p className="text-xs text-muted-foreground">
                  Use the access code provided (e.g. name-1234)
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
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
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
