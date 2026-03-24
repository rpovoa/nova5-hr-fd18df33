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
  const [name, setName] = useState("Administrator");
  const [password, setPassword] = useState("Admin@2025");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email || !name || !password) { toast.error("Fill in all fields to create the administrator."); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-super-admin", { body: { email, password, name } });
      if (error) { toast.error("Could not create administrator", { description: typeof error.message === "string" ? error.message : "Check the data and try again." }); return; }
      toast.success("Administrator created successfully!", { description: "You can now log in with the generated access code." });
      navigate("/login");
    } catch (err: any) { toast.error("Unexpected error creating administrator."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <section className="w-full max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>Initial Administrator Setup</CardTitle>
            <CardDescription>This page is temporary and is only used to create the first admin user.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Administrator name" required /></div>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" required /></div>
              <div className="space-y-2">
                <Label htmlFor="password">Temporary Password</Label>
                <Input id="password" type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Set a strong password" required />
                <p className="text-xs text-muted-foreground">Keep this password safe. It can be changed later within the application.</p>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating administrator..." : "Create Administrator"}</Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default SetupSuperAdmin;
