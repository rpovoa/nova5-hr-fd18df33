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
        title: 'Error loading users',
        description: getUserFriendlyError(error, 'Could not load the platform users list.'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const createPlatformUser = async (input: CreatePlatformUserInput) => {
    if (!isAdmin) {
      toast({
        title: 'Access denied',
        description: 'Only administrators can create platform users.',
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
        const message = getUserFriendlyError((data as any)?.error || error, 'Could not create the user.');
        toast({
          title: 'Error creating user',
          description: message,
          variant: 'destructive',
        });
        return { data: null, error: new Error(message) };
      }

      await fetchUsers();

      toast({
        title: 'User created successfully',
        description: `Access code: ${(data as any).username} | Store the temporary password securely.`,
      });

      return { data, error: null };
    } catch (err: any) {
      console.error('Error creating platform user:', err);
      toast({
        title: 'Error creating user',
        description: getUserFriendlyError(err, 'Could not create the user.'),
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
        title: 'Access denied',
        description: 'Only administrators can edit platform users.',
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
        title: 'User updated',
        description: 'The user data has been updated successfully.',
      });

      return { data, error: null };
    } catch (err: any) {
      console.error('Error updating platform user:', err);
      toast({
        title: 'Error updating user',
        description: getUserFriendlyError(err, 'Could not update the user.'),
        variant: 'destructive',
      });
      return { data: null, error: err };
    }
  };

  const deletePlatformUser = async (id: string) => {
    if (!isAdmin) {
      toast({
        title: 'Access denied',
        description: 'Only administrators can delete platform users.',
        variant: 'destructive',
      });
      return { error: new Error('Access denied') };
    }

    try {
      const { error } = await supabase.from('platform_users').delete().eq('id', id);

      if (error) throw error;

      setUsers((current) => current.filter((user) => user.id !== id));

      toast({
        title: 'User deleted',
        description: 'This user can no longer access the platform.',
      });

      return { error: null };
    } catch (err: any) {
      console.error('Error deleting platform user:', err);
      toast({
        title: 'Error deleting user',
        description: getUserFriendlyError(err, 'Could not delete the user.'),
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
