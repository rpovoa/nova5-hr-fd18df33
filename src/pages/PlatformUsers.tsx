import { useState } from 'react';
import { Header } from '@/components/Header';
import { usePlatformUsers, PlatformUser } from '@/hooks/usePlatformUsers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Key, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const createPlatformUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().trim().email('Invalid email').max(255, 'Email too long'),
  username: z.string().trim().max(50, 'Access code too long').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password too long'),
});

const editPlatformUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name too long'),
  username: z.string().trim().max(50, 'Access code too long').optional(),
});

type CreatePlatformUserForm = z.infer<typeof createPlatformUserSchema>;
type EditPlatformUserForm = z.infer<typeof editPlatformUserSchema>;

const PlatformUsers = () => {
  const { users, loading, createPlatformUser, updatePlatformUser, deletePlatformUser } = usePlatformUsers();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PlatformUser | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const form = useForm<CreatePlatformUserForm>({ resolver: zodResolver(createPlatformUserSchema), defaultValues: { name: '', email: '', username: '', password: '' } });
  const editForm = useForm<EditPlatformUserForm>({ resolver: zodResolver(editPlatformUserSchema), defaultValues: { name: '', username: '' } });

  const onSubmit = async (values: CreatePlatformUserForm) => {
    setSubmitting(true);
    const { error } = await createPlatformUser({ name: values.name, email: values.email, password: values.password, username: values.username || undefined });
    if (!error) { setOpen(false); form.reset(); }
    setSubmitting(false);
  };

  const handleOpenEdit = (user: PlatformUser) => { setEditingUser(user); editForm.reset({ name: user.name, username: user.username }); setEditOpen(true); };

  const onEditSubmit = async (values: EditPlatformUserForm) => {
    if (!editingUser) return;
    setEditSubmitting(true);
    const { error } = await updatePlatformUser(editingUser.id, { name: values.name, username: values.username || editingUser.username });
    if (!error) { setEditOpen(false); setEditingUser(null); }
    setEditSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const { error } = await deletePlatformUser(id);
    if (!error && editingUser?.id === id) { setEditOpen(false); setEditingUser(null); }
    setDeletingId(null);
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Platform Users" subtitle="Admins and managers with access to the application" />
      <div className="p-6">
        <Card className="border-gray-200">
          <CardHeader className="flex items-center justify-between">
            <div><CardTitle className="flex items-center gap-2 text-lg"><Key className="h-5 w-5 text-purple-600" />Users with admin access</CardTitle></div>
            <Button variant="default" onClick={() => setOpen(true)}>New User</Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Access Code</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {loading ? (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">Loading users...</td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No platform users found.</td></tr>
                  ) : users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 font-medium">{user.name}</td>
                      <td className="px-4 py-3 text-gray-700">{user.email}</td>
                      <td className="px-4 py-3 text-gray-700"><span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">{user.username}</span></td>
                      <td className="px-4 py-3 text-gray-500">{new Date(user.created_at).toLocaleDateString('en-US')}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="icon" onClick={() => handleOpenEdit(user)}><Pencil className="h-4 w-4" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="outline" size="icon" className="border-red-100 text-red-600 hover:bg-red-50" disabled={deletingId === user.id}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove platform user</AlertDialogTitle>
                                <AlertDialogDescription>Are you sure you want to remove user <span className="font-semibold"> {user.name}</span>? This action prevents access to the platform and cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(user.id)} disabled={deletingId === user.id}>{deletingId === user.id ? 'Removing...' : 'Remove User'}</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>New Platform User</DialogTitle><DialogDescription>Create a new admin user who will have access to manage the application. These users do not appear as employees.</DialogDescription></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="Full name" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="email@example.com" autoComplete="off" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="username" render={({ field }) => (<FormItem><FormLabel>Access Code (optional)</FormLabel><FormControl><Input placeholder="E.g. manager-1234 (leave empty to auto-generate)" autoComplete="off" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="password" render={({ field }) => (<FormItem><FormLabel>Temporary Password</FormLabel><FormControl><Input type="text" placeholder="Set a strong password (min. 8 characters)" autoComplete="off" {...field} /></FormControl><p className="text-xs text-gray-500 mt-1">Keep this password safe. The user can change it later.</p><FormMessage /></FormItem>)} />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create User'}</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Edit Platform User</DialogTitle><DialogDescription>Change the name or access code of this user. Email is informational only and linked to internal login.</DialogDescription></DialogHeader>
            {editingUser && (
              <Form {...editForm}>
                <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                  <FormField control={editForm.control} name="name" render={({ field }) => (<FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="Full name" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={editForm.control} name="username" render={({ field }) => (<FormItem><FormLabel>Access Code</FormLabel><FormControl><Input placeholder="Code used for login" autoComplete="off" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormItem><FormLabel>Email (not editable)</FormLabel><FormControl><Input value={editingUser.email} disabled /></FormControl><p className="text-xs text-gray-500 mt-1">To change the email or password, create a new user or contact support.</p></FormItem>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={editSubmitting}>{editSubmitting ? 'Saving...' : 'Save Changes'}</Button>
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
