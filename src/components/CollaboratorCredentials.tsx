import { Copy, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface CollaboratorCredentialsProps {
  email: string;
  temporaryPassword: string;
  collaboratorName: string;
  username: string;
}

export const CollaboratorCredentials = ({ 
  email, 
  temporaryPassword, 
  collaboratorName,
  username 
}: CollaboratorCredentialsProps) => {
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
    const credentials = `Código de Acesso: ${username}\nSenha Temporária: ${temporaryPassword}\nEmail: ${email}`;
    navigator.clipboard.writeText(credentials);
    toast({
      title: "Credenciais Copiadas!",
      description: "As credenciais foram copiadas para a área de transferência",
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-center text-green-600">
          Colaborador Criado com Sucesso!
        </CardTitle>
        <p className="text-center text-gray-600">
          {collaboratorName} foi adicionado ao sistema
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-800 mb-2">
            ⚠️ Credenciais Temporárias
          </h4>
          <p className="text-sm text-yellow-700">
            Estas credenciais são temporárias. O colaborador deve alterar a senha no primeiro acesso.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Código de Acesso:
            </label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-blue-50 px-3 py-2 rounded text-sm font-semibold text-blue-700">
                {username}
              </code>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(username, "Código de Acesso")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Use este código para fazer login na aplicação
            </p>
          </div>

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

        <div className="pt-4 space-y-2">
          <Button 
            onClick={copyCredentials}
            className="w-full"
            variant="default"
          >
            Copiar Todas as Credenciais
          </Button>
          
          <div className="text-xs text-gray-500 text-center">
            Certifique-se de enviar estas credenciais de forma segura para o colaborador
          </div>
        </div>
      </CardContent>
    </Card>
  );
};