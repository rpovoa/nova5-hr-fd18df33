import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { getUserFriendlyError } from '@/utils/errorMessages';

export interface PlatformUser {
  id: string;
  user_id: string;
  name: string;
  email: string;
  username: string;
  created_at: string;
  updated_at: string;
}

interface CreatePlatformUserInput {
  name: string;
  email: string;
  password: string;
  username?: string;
}

export const usePlatformUsers = () => {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin } = useUserRole();

  const fetchUsers = async () => {
    if (!isAdmin) {
      setUsers([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('platform_users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers((data as PlatformUser[]) || []);
    } catch (error) {
      console.error('Error fetching platform users:', error);
      toast({
        title: 'Erro ao carregar utilizadores',
        description: getUserFriendlyError(error, 'Não foi possível carregar a lista de utilizadores da plataforma.'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const createPlatformUser = async (input: CreatePlatformUserInput) => {
    if (!isAdmin) {
      toast({
        title: 'Acesso negado',
        description: 'Apenas administradores podem criar utilizadores da plataforma.',
        variant: 'destructive',
      });
      return { data: null, error: new Error('Access denied') };
    }

    try {
      const { data, error } = await supabase.functions.invoke('create-super-admin', {
        body: {
          email: input.email,
          password: input.password,
          name: input.name,
          username: input.username || undefined,
        },
      });

      if (error || !data?.success) {
        const message = getUserFriendlyError((data as any)?.error || error, 'Não foi possível criar o utilizador.');
        toast({
          title: 'Erro ao criar utilizador',
          description: message,
          variant: 'destructive',
        });
        return { data: null, error: new Error(message) };
      }

      await fetchUsers();

      toast({
        title: 'Utilizador criado com sucesso',
        description: `Código de acesso: ${(data as any).username} | Guarde a palavra-passe temporária em segurança.`,
      });

      return { data, error: null };
    } catch (err: any) {
      console.error('Error creating platform user:', err);
      toast({
        title: 'Erro ao criar utilizador',
        description: getUserFriendlyError(err, 'Não foi possível criar o utilizador.'),
        variant: 'destructive',
      });
      return { data: null, error: err };
    }
  };

  const updatePlatformUser = async (
    id: string,
    updates: Pick<PlatformUser, 'name' | 'username'>,
  ) => {
    if (!isAdmin) {
      toast({
        title: 'Acesso negado',
        description: 'Apenas administradores podem editar utilizadores da plataforma.',
        variant: 'destructive',
      });
      return { data: null, error: new Error('Access denied') };
    }

    try {
      const { data, error } = await supabase
        .from('platform_users')
        .update({
          name: updates.name,
          username: updates.username,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      setUsers((current) =>
        current.map((user) => (user.id === id ? { ...user, ...(data as PlatformUser) } : user)),
      );

      toast({
        title: 'Utilizador atualizado',
        description: 'Os dados do utilizador foram atualizados com sucesso.',
      });

      return { data, error: null };
    } catch (err: any) {
      console.error('Error updating platform user:', err);
      toast({
        title: 'Erro ao atualizar utilizador',
        description: getUserFriendlyError(err, 'Não foi possível atualizar o utilizador.'),
        variant: 'destructive',
      });
      return { data: null, error: err };
    }
  };

  const deletePlatformUser = async (id: string) => {
    if (!isAdmin) {
      toast({
        title: 'Acesso negado',
        description: 'Apenas administradores podem remover utilizadores da plataforma.',
        variant: 'destructive',
      });
      return { error: new Error('Access denied') };
    }

    try {
      const { error } = await supabase.from('platform_users').delete().eq('id', id);

      if (error) throw error;

      setUsers((current) => current.filter((user) => user.id !== id));

      toast({
        title: 'Utilizador removido',
        description: 'Este utilizador já não pode aceder à plataforma.',
      });

      return { error: null };
    } catch (err: any) {
      console.error('Error deleting platform user:', err);
      toast({
        title: 'Erro ao remover utilizador',
        description: getUserFriendlyError(err, 'Não foi possível remover o utilizador.'),
        variant: 'destructive',
      });
      return { error: err };
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  return { users, loading, refetch: fetchUsers, createPlatformUser, updatePlatformUser, deletePlatformUser };
};
