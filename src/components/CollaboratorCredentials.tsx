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

export const CollaboratorCredentials = ({ email, temporaryPassword, collaboratorName, username }: CollaboratorCredentialsProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: `${type} copied to clipboard` });
  };

  const copyCredentials = () => {
    const credentials = `Access Code: ${username}\nTemporary Password: ${temporaryPassword}\nEmail: ${email}`;
    navigator.clipboard.writeText(credentials);
    toast({ title: "Credentials Copied!", description: "Credentials have been copied to clipboard" });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-center text-green-600">Employee Created Successfully!</CardTitle>
        <p className="text-center text-gray-600">{collaboratorName} has been added to the system</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Temporary Credentials</h4>
          <p className="text-sm text-yellow-700">These credentials are temporary. The employee must change the password on first login.</p>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Access Code:</label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-blue-50 px-3 py-2 rounded text-sm font-semibold text-blue-700">{username}</code>
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(username, "Access Code")}><Copy className="h-4 w-4" /></Button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Use this code to log into the application</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email:</label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm">{email}</code>
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(email, "Email")}><Copy className="h-4 w-4" /></Button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Temporary Password:</label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm">{showPassword ? temporaryPassword : '••••••••••••'}</code>
              <Button size="sm" variant="outline" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(temporaryPassword, "Password")}><Copy className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
        <div className="pt-4 space-y-2">
          <Button onClick={copyCredentials} className="w-full" variant="default">Copy All Credentials</Button>
          <div className="text-xs text-gray-500 text-center">Make sure to send these credentials securely to the employee</div>
        </div>
      </CardContent>
    </Card>
  );
};
