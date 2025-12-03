import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SetupSuperAdmin = () => {
  const [email, setEmail] = useState("rodpovoa@gmail.com");
  const [name, setName] = useState("Administrador");
  const [password, setPassword] = useState("Admin@2025");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!email || !name || !password) {
      toast.error("Preencha todos os campos para criar o administrador.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("create-super-admin", {
        body: { email, password, name },
      });

      if (error) {
        console.error("Erro ao criar super admin:", error);
        toast.error("Não foi possível criar o administrador", {
          description: typeof error.message === "string" ? error.message : "Verifique os dados e tente novamente.",
        });
        return;
      }

      console.log("Super admin criado:", data);
      toast.success("Administrador criado com sucesso!", {
        description: "Agora já pode fazer login com o código de acesso gerado.",
      });

      navigate("/login");
    } catch (err: any) {
      console.error("Erro inesperado ao criar super admin:", err);
      toast.error("Erro inesperado ao criar o administrador.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <section className="w-full max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>Configuração inicial do administrador</CardTitle>
            <CardDescription>
              Esta página é temporária e serve apenas para criar o primeiro utilizador administrador.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome do administrador"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@exemplo.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha temporária</Label>
                <Input
                  id="password"
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Defina uma senha forte"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Guarde esta senha com segurança. Poderá ser alterada depois dentro da aplicação.
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "A criar administrador..." : "Criar administrador"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default SetupSuperAdmin;
