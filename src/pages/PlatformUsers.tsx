import { useState } from 'react';
import { Header } from '@/components/Header';
import { usePlatformUsers, PlatformUser } from '@/hooks/usePlatformUsers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Key, Pencil, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const createPlatformUserSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  email: z.string().trim().email('Email inválido').max(255, 'Email muito longo'),
  username: z.string().trim().max(50, 'Código de acesso muito longo').optional(),
  password: z
    .string()
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .max(72, 'Senha muito longa'),
});

const editPlatformUserSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  username: z.string().trim().max(50, 'Código de acesso muito longo').optional(),
});

type CreatePlatformUserForm = z.infer<typeof createPlatformUserSchema>;
type EditPlatformUserForm = z.infer<typeof editPlatformUserSchema>;

const PlatformUsers = () => {
  const { users, loading, createPlatformUser, updatePlatformUser, deletePlatformUser } =
    usePlatformUsers();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PlatformUser | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const form = useForm<CreatePlatformUserForm>({
    resolver: zodResolver(createPlatformUserSchema),
    defaultValues: {
      name: '',
      email: '',
      username: '',
      password: '',
    },
  });

  const editForm = useForm<EditPlatformUserForm>({
    resolver: zodResolver(editPlatformUserSchema),
    defaultValues: {
      name: '',
      username: '',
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

  const handleOpenEdit = (user: PlatformUser) => {
    setEditingUser(user);
    editForm.reset({
      name: user.name,
      username: user.username,
    });
    setEditOpen(true);
  };

  const onEditSubmit = async (values: EditPlatformUserForm) => {
    if (!editingUser) return;

    setEditSubmitting(true);
    const { error } = await updatePlatformUser(editingUser.id, {
      name: values.name,
      username: values.username || editingUser.username,
    });

    if (!error) {
      setEditOpen(false);
      setEditingUser(null);
    }

    setEditSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const { error } = await deletePlatformUser(id);
    if (!error && editingUser?.id === id) {
      setEditOpen(false);
      setEditingUser(null);
    }
    setDeletingId(null);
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
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        A carregar utilizadores...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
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
                        <td className="px-4 py-3 text-gray-700">{user.email}</td>
                        <td className="px-4 py-3 text-gray-700">
                          <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
                            {user.username}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(user.created_at).toLocaleDateString('pt-PT')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleOpenEdit(user)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="border-red-100 text-red-600 hover:bg-red-50"
                                  disabled={deletingId === user.id}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Remover utilizador da plataforma
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem a certeza que pretende remover o utilizador
                                    <span className="font-semibold"> {user.name}</span>? Esta ação
                                    impede o acesso à plataforma e não pode ser desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(user.id)}
                                    disabled={deletingId === user.id}
                                  >
                                    {deletingId === user.id
                                      ? 'A remover...'
                                      : 'Remover utilizador'}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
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

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar utilizador da plataforma</DialogTitle>
              <DialogDescription>
                Altere o nome ou o código de acesso deste utilizador. O email é
                apenas informativo e está ligado ao login interno.
              </DialogDescription>
            </DialogHeader>

            {editingUser && (
              <Form {...editForm}>
                <form
                  onSubmit={editForm.handleSubmit(onEditSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={editForm.control}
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
                    control={editForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código de acesso</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Código utilizado para login"
                            autoComplete="off"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <FormLabel>Email (não editável)</FormLabel>
                    <FormControl>
                      <Input value={editingUser.email} disabled />
                    </FormControl>
                    <p className="text-xs text-gray-500 mt-1">
                      Para alterar o email ou a palavra-passe, crie um novo
                      utilizador ou contacte o suporte técnico.
                    </p>
                  </FormItem>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={editSubmitting}>
                      {editSubmitting ? 'A guardar...' : 'Guardar alterações'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default PlatformUsers;
