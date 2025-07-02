
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export type UserRole = 'admin' | 'collaborator' | null;

export const useUserRole = () => {
  const { user } = useAuth();
  const [role, setRole] = useState<UserRole>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) {
        setRole(null);
        setEmployeeId(null);
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching user role for user:', user.id);
        const { data, error } = await supabase
          .from('user_roles')
          .select('role, employee_id')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user role:', error);
          console.log('User not found in user_roles table. User ID:', user.id);
          setRole(null);
          setEmployeeId(null);
        } else {
          console.log('User role data:', data);
          setRole(data.role);
          setEmployeeId(data.employee_id);
          console.log('Employee ID found:', data.employee_id);
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
        setRole(null);
        setEmployeeId(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [user]);

  const isAdmin = role === 'admin';
  const isCollaborator = role === 'collaborator';
  const hasRole = (requiredRole: UserRole) => role === requiredRole;

  return {
    role,
    employeeId,
    loading,
    isAdmin,
    isCollaborator,
    hasRole,
  };
};
