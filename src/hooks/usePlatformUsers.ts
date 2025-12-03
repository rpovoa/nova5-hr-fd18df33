import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';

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
        description: 'Não foi possível carregar a lista de utilizadores da plataforma.',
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
        const message = (data as any)?.error || error?.message || 'Erro ao criar utilizador';
        toast({
          title: 'Erro ao criar utilizador',
          description: message,
          variant: 'destructive',
        });
        return { data: null, error: new Error(message) };
      }

      // Atualizar lista
      await fetchUsers();

      toast({
        title: 'Utilizador criado com sucesso',
        description: `Código de acesso: ${(data as any).username} | Guarde a senha temporária em segurança.`,
      });

      return { data, error: null };
    } catch (err: any) {
      console.error('Error creating platform user:', err);
      const message = err?.message || 'Erro ao criar utilizador';
      toast({
        title: 'Erro ao criar utilizador',
        description: message,
        variant: 'destructive',
      });
      return { data: null, error: err };
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  return { users, loading, refetch: fetchUsers, createPlatformUser };
};
