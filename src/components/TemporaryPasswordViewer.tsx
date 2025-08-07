import { useState } from "react";
import { Copy, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface TemporaryPasswordViewerProps {
  temporaryPassword: string;
  collaboratorName: string;
  email: string;
}

export const TemporaryPasswordViewer = ({ 
  temporaryPassword, 
  collaboratorName,
  email
}: TemporaryPasswordViewerProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: `${type} copiado para a área de transferência`,
    });
  };

  const copyCredentials = () => {
    const credentials = `Email: ${email}\nSenha Temporária: ${temporaryPassword}`;
    navigator.clipboard.writeText(credentials);
    toast({
      title: "Credenciais Copiadas!",
      description: "As credenciais foram copiadas para a área de transferência",
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-center text-orange-600">
          Credenciais Temporárias
        </CardTitle>
        <p className="text-center text-gray-600">
          {collaboratorName} - Registo não confirmado
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="font-semibold text-orange-800 mb-2">
            ⚠️ Registo Pendente
          </h4>
          <p className="text-sm text-orange-700">
            O colaborador ainda não fez o primeiro acesso. Envie estas credenciais de forma segura.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email:
            </label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm">
                {email}
              </code>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(email, "Email")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha Temporária:
            </label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm">
                {showPassword ? temporaryPassword : '••••••••••••'}
              </code>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(temporaryPassword, "Senha")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button 
            onClick={copyCredentials}
            className="w-full"
            variant="default"
          >
            Copiar Todas as Credenciais
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};