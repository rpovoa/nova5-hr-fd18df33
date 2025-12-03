import { useState } from 'react';
import { Header } from '@/components/Header';
import { usePlatformUsers } from '@/hooks/usePlatformUsers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Key } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';

const createPlatformUserSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  email: z.string().trim().email('Email inválido').max(255, 'Email muito longo'),
  username: z.string().trim().max(50, 'Código de acesso muito longo').optional(),
  password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres').max(72, 'Senha muito longa'),
});

type CreatePlatformUserForm = z.infer<typeof createPlatformUserSchema>;

const PlatformUsers = () => {
  const { users, loading, createPlatformUser } = usePlatformUsers();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreatePlatformUserForm>({
    resolver: zodResolver(createPlatformUserSchema),
    defaultValues: {
      name: '',
      email: '',
      username: '',
      password: '',
    },
  });
  const onSubmit = async (values: CreatePlatformUserForm) => {
    setSubmitting(true);
    const { error } = await createPlatformUser({
      name: values.name,
      email: values.email,
      password: values.password,
      username: values.username || undefined,
    });

    if (!error) {
      setOpen(false);
      form.reset();
    }

    setSubmitting(false);
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header
        title="Utilizadores da Plataforma"
        subtitle="Admins e gestores que têm acesso à gestão da aplicação"
      />

      <div className="p-6">
        <Card className="border-gray-200">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Key className="h-5 w-5 text-purple-600" />
                Utilizadores com acesso administrativo
              </CardTitle>
            </div>
            <Button variant="default" onClick={() => setOpen(true)}>
              Novo utilizador
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Código de acesso
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Criado em
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        A carregar utilizadores...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        Nenhum utilizador de plataforma encontrado.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-900 font-medium">
                          {user.name}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {user.email}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
                            {user.username}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(user.created_at).toLocaleDateString('pt-PT')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo utilizador da plataforma</DialogTitle>
              <DialogDescription>
                Crie um novo utilizador administrador que terá acesso à gestão da
                aplicação. Estes utilizadores não aparecem como colaboradores.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome completo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="email@exemplo.com"
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código de acesso (opcional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: gestor-1234 (deixe vazio para gerar automaticamente)"
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha temporária</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Defina uma senha forte (mín. 8 caracteres)"
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <p className="text-xs text-gray-500 mt-1">
                        Guarde esta senha com segurança. O utilizador pode alterá-la
                        depois.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'A criar...' : 'Criar utilizador'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default PlatformUsers;
