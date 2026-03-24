import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { KeyRound, Copy, Eye, EyeOff } from "lucide-react";
import { getUserFriendlyError } from "@/utils/errorMessages";

interface ResetCredentialsDialogProps { employeeId: string; employeeName: string; currentUsername?: string; }

export const ResetCredentialsDialog = ({ employeeId, employeeName, currentUsername }: ResetCredentialsDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [resetPassword, setResetPassword] = useState(true);
  const [changeUsername, setChangeUsername] = useState(false);
  const [result, setResult] = useState<{ new_username?: string; temporary_password?: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const handleReset = async () => {
    if (!changeUsername && !resetPassword) { toast({ title: "Nenhuma opção selecionada", description: "Selecione pelo menos uma opção para repor.", variant: "destructive" }); return; }
    if (changeUsername && !newUsername.trim()) { toast({ title: "Código em falta", description: "Introduza o novo código de acesso.", variant: "destructive" }); return; }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('reset-collaborator-credentials', { body: { employee_id: employeeId, new_username: changeUsername ? newUsername.trim() : undefined, reset_password: resetPassword } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data);
      toast({ title: "Credenciais repostas", description: "As credenciais foram repostas com sucesso!" });
    } catch (error: any) {
      console.error('Error resetting credentials:', error);
      toast({ title: "Erro ao repor credenciais", description: getUserFriendlyError(error, "Não foi possível repor as credenciais. Tente novamente."), variant: "destructive" });
    } finally { setLoading(false); }
  };

  const copyToClipboard = (text: string, label: string) => { navigator.clipboard.writeText(text); toast({ title: "Copiado!", description: `${label} copiado para a área de transferência.` }); };

  const copyAllCredentials = () => {
    const parts: string[] = [];
    if (result?.new_username) parts.push(`Código de Acesso: ${result.new_username}`);
    if (result?.temporary_password) parts.push(`Palavra-passe Temporária: ${result.temporary_password}`);
    navigator.clipboard.writeText(parts.join('\n'));
    toast({ title: "Copiado!", description: "Credenciais copiadas para a área de transferência." });
  };

  const handleClose = () => { setOpen(false); setResult(null); setNewUsername(""); setResetPassword(true); setChangeUsername(false); setShowPassword(false); };

  return (
    <Dialog open={open} onOpenChange={(v) => v ? setOpen(true) : handleClose()}>
      <DialogTrigger asChild><Button variant="outline"><KeyRound className="mr-2 h-4 w-4" />Repor Credenciais</Button></DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {!result ? (
          <>
            <DialogHeader>
              <DialogTitle>Repor Credenciais</DialogTitle>
              <DialogDescription>Reponha o código de acesso e/ou a palavra-passe de <strong>{employeeName}</strong>.</DialogDescription>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="flex items-center justify-between">
                <div><Label className="text-sm font-medium">Repor Palavra-passe</Label><p className="text-xs text-muted-foreground">Gera uma nova palavra-passe temporária</p></div>
                <Switch checked={resetPassword} onCheckedChange={setResetPassword} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div><Label className="text-sm font-medium">Alterar Código de Acesso</Label><p className="text-xs text-muted-foreground">Atual: <code className="bg-muted px-1 rounded">{currentUsername || '—'}</code></p></div>
                  <Switch checked={changeUsername} onCheckedChange={setChangeUsername} />
                </div>
                {changeUsername && <Input placeholder="Novo código de acesso" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>Cancelar</Button>
              <Button onClick={handleReset} disabled={loading || (!changeUsername && !resetPassword)}>{loading ? "A repor..." : "Repor"}</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-green-600">Credenciais Repostas!</DialogTitle>
              <DialogDescription>Envie estas credenciais de forma segura ao colaborador.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3"><p className="text-sm text-yellow-800 font-medium">⚠️ O colaborador terá de alterar a palavra-passe no próximo início de sessão.</p></div>
              {result.new_username && (
                <div><Label className="text-sm text-muted-foreground">Novo Código de Acesso</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 bg-blue-50 px-3 py-2 rounded text-sm font-semibold text-blue-700">{result.new_username}</code>
                    <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.new_username!, "Código de Acesso")}><Copy className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}
              {result.temporary_password && (
                <div><Label className="text-sm text-muted-foreground">Palavra-passe Temporária</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 bg-muted px-3 py-2 rounded text-sm">{showPassword ? result.temporary_password : '••••••••••••'}</code>
                    <Button size="sm" variant="outline" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
                    <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.temporary_password!, "Palavra-passe")}><Copy className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}
              <Button onClick={copyAllCredentials} className="w-full">Copiar Todas as Credenciais</Button>
            </div>
            <DialogFooter><Button variant="outline" onClick={handleClose}>Fechar</Button></DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
