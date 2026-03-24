import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';

export interface Employee {
  id: string;
  name: string;
  surname?: string;
  email: string;
  username?: string;
  mobile_phone?: string;
  birth_day?: string;
  gender?: string;
  marital_status?: string;
  nationality?: string;
  role: string;
  client?: string;
  contract_type: 'Empresa' | 'Contrato';
  start_date?: string;
  dependents?: number;
  street?: string;
  street_number?: string;
  city?: string;
  country?: string;
  zip_code?: string;
  full_address?: string;
  created_at: string;
  updated_at: string;
}

type EmployeeFromDB = {
  id: string;
  name: string;
  surname: string | null;
  email: string;
  username: string | null;
  mobile_phone: string | null;
  birth_day: string | null;
  gender: string | null;
  marital_status: string | null;
  nationality: string | null;
  role: string;
  client: string | null;
  contract_type: string;
  start_date: string | null;
  dependents: number | null;
  street: string | null;
  street_number: string | null;
  city: string | null;
  country: string | null;
  zip_code: string | null;
  full_address: string | null;
  created_at: string;
  updated_at: string;
};

export const useEmployees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin, employeeId } = useUserRole();

  const transformEmployee = (dbEmployee: EmployeeFromDB): Employee => ({
    ...dbEmployee,
    surname: dbEmployee.surname || undefined,
    username: dbEmployee.username || undefined,
    mobile_phone: dbEmployee.mobile_phone || undefined,
    birth_day: dbEmployee.birth_day || undefined,
    gender: dbEmployee.gender || undefined,
    marital_status: dbEmployee.marital_status || undefined,
    nationality: dbEmployee.nationality || undefined,
    client: dbEmployee.client || undefined,
    contract_type: dbEmployee.contract_type as 'Empresa' | 'Contrato',
    start_date: dbEmployee.start_date || undefined,
    dependents: dbEmployee.dependents || undefined,
    street: dbEmployee.street || undefined,
    street_number: dbEmployee.street_number || undefined,
    city: dbEmployee.city || undefined,
    country: dbEmployee.country || undefined,
    zip_code: dbEmployee.zip_code || undefined,
    full_address: dbEmployee.full_address || undefined,
  });

  const fetchEmployees = async () => {
    try {
      let query = supabase.from('employees').select('*');
      
      // If not admin, only fetch own employee record
      if (!isAdmin && employeeId) {
        query = query.eq('id', employeeId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setEmployees((data || []).map(transformEmployee));
    } catch (error) {
      toast({
        title: "Erro ao carregar funcionários",
        description: "Não foi possível carregar a lista de funcionários.",
        variant: "destructive",
      });
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const createEmployee = async (employeeData: Omit<Employee, 'id' | 'created_at' | 'updated_at'>) => {
    // Only admins can create employees
    if (!isAdmin) {
      toast({
        title: "Acesso negado",
        description: "Apenas administradores podem criar funcionários.",
        variant: "destructive",
      });
      return { data: null, error: new Error('Access denied') };
    }

    try {
      console.log('Creating collaborator with auth:', employeeData);
      
      const { data, error } = await supabase.functions.invoke('create-collaborator', {
        body: employeeData
      });

      // Check for error or unsuccessful response
      if (error || (data && !data.success)) {
        let errorMessage = 'Erro ao criar colaborador';
        
        // Try to extract detailed error from FunctionsHttpError
        if (error && typeof error === 'object' && 'context' in error) {
          try {
            const errorBody = await (error as any).context.json();
            errorMessage = errorBody?.error || errorMessage;
          } catch {
            errorMessage = data?.error || error?.message || errorMessage;
          }
        } else {
          errorMessage = data?.error || error?.message || errorMessage;
        }
        
        toast({
          title: "Erro ao criar colaborador",
          description: errorMessage,
          variant: "destructive",
        });
        
        return { data: null, error: new Error(errorMessage) };
      }

      // Refresh employees list
      await fetchEmployees();
      
      toast({
        title: "Colaborador criado",
        description: "Colaborador criado com sucesso com credenciais temporárias!",
      });
      
      // Return the full response including credentials
      return {
        data: data.employee,
        error: null,
        credentials: {
          email: data.email,
          temporary_password: data.temporary_password,
          username: data.username
        }
      };
    } catch (error: any) {
      console.error('Error creating employee:', error);
      
      const errorMessage = error.message || 'Erro ao criar colaborador';
      
      toast({
        title: "Erro ao criar colaborador",
        description: errorMessage,
        variant: "destructive",
      });
      return { data: null, error };
    }
  };

  const updateEmployee = async (id: string, employeeData: Partial<Omit<Employee, 'id' | 'created_at' | 'updated_at'>>) => {
    // Check permissions: admin can update all, collaborator can only update their own
    if (!isAdmin && (!employeeId || id !== employeeId)) {
      toast({
        title: "Acesso negado",
        description: "Você só pode editar seu próprio perfil.",
        variant: "destructive",
      });
      return { data: null, error: new Error('Access denied') };
    }

    try {
      const { data, error } = await supabase
        .from('employees')
        .update(employeeData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setEmployees(prev => prev.map(emp => emp.id === id ? transformEmployee(data) : emp));
      toast({
        title: "Funcionário atualizado",
        description: "Funcionário atualizado com sucesso!",
      });
      return { data, error: null };
    } catch (error) {
      toast({
        title: "Erro ao atualizar funcionário",
        description: "Não foi possível atualizar o funcionário.",
        variant: "destructive",
      });
      console.error('Error updating employee:', error);
      return { data: null, error };
    }
  };

  const deleteEmployee = async (id: string) => {
    // Only admins can delete employees
    if (!isAdmin) {
      toast({
        title: "Acesso negado",
        description: "Apenas administradores podem excluir funcionários.",
        variant: "destructive",
      });
      return { error: new Error('Access denied') };
    }

    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setEmployees(prev => prev.filter(emp => emp.id !== id));
      toast({
        title: "Funcionário excluído",
        description: "Funcionário excluído com sucesso!",
      });
      return { error: null };
    } catch (error) {
      toast({
        title: "Erro ao excluir funcionário",
        description: "Não foi possível excluir o funcionário.",
        variant: "destructive",
      });
      console.error('Error deleting employee:', error);
      return { error };
    }
  };

  const getEmployee = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching employee:', error);
      return { data: null, error };
    }
  };

  useEffect(() => {
    if (isAdmin !== null && (isAdmin || employeeId)) {
      fetchEmployees();
    }
  }, [isAdmin, employeeId]);

  return {
    employees,
    loading,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployee,
    refetch: fetchEmployees,
  };
};
