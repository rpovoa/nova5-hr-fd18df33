import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { createNotification } from '@/utils/notificationHelpers';

export interface Absence {
  id: string;
  employee_id: string;
  type: 'vacation' | 'sick_leave' | 'personal' | 'maternity' | 'paternity' | 'other';
  start_date: string;
  end_date: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  reason?: string;
  admin_comments?: string;
  created_at: string;
  updated_at: string;
  employee?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AbsenceData {
  type: 'vacation' | 'sick_leave' | 'personal' | 'maternity' | 'paternity' | 'other';
  start_date: string;
  end_date: string;
  reason?: string;
  employee_id?: string;
}

export const useAbsences = () => {
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin, employeeId } = useUserRole();

  const fetchAbsences = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('absences')
        .select(`
          *,
          employee:employees(id, name, email)
        `)
        .order('start_date', { ascending: false });

      // If not admin, only fetch own absences
      if (!isAdmin && employeeId) {
        query = query.eq('employee_id', employeeId);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      if (data) {
        setAbsences(data.map(item => ({
          ...item,
          employee: item.employee && 
                   typeof item.employee === 'object' && 
                   item.employee !== null && 
                   !Array.isArray(item.employee) &&
                   'name' in item.employee 
            ? item.employee as { id: string; name: string; email: string }
            : undefined
        })));
      }
    } catch (error) {
      console.error('Error fetching absences:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar ausências",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createAbsence = async (absenceData: AbsenceData & { employee_id?: string }) => {
    try {
      // For admins, use the employee_id from the form data
      // For collaborators, use their own employee_id
      const targetEmployeeId = isAdmin ? absenceData.employee_id : employeeId;
      
      if (!targetEmployeeId) {
        throw new Error(isAdmin ? 'Please select an employee' : 'Employee ID not found');
      }

      const { data, error } = await supabase
        .from('absences')
        .insert({
          employee_id: targetEmployeeId,
          type: absenceData.type,
          start_date: absenceData.start_date,
          end_date: absenceData.end_date,
          reason: absenceData.reason,
          status: isAdmin ? 'draft' : 'submitted'
        })
        .select('*')
        .single();

      if (error) throw error;

      // Create notification if collaborator submitted absence
      if (!isAdmin && employeeId) {
        const { data: employeeData } = await supabase
          .from('employees')
          .select('name')
          .eq('id', employeeId)
          .single();

        if (employeeData) {
          await createNotification({
            type: 'absence',
            employeeId: employeeId,
            employeeName: employeeData.name,
            action: 'submit',
            link: '/ausencias'
          });
        }
      }

      toast({
        title: "Sucesso",
        description: isAdmin ? "Ausência criada com sucesso" : "Ausência enviada para aprovação",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error creating absence:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar ausência",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateAbsence = async (id: string, absenceData: Partial<AbsenceData>) => {
    try {
      const { data, error } = await supabase
        .from('absences')
        .update(absenceData)
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Ausência atualizada com sucesso",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error updating absence:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar ausência",
        variant: "destructive",
      });
      throw error;
    }
  };

  const submitAbsence = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('absences')
        .update({ status: 'submitted' })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Ausência enviada para aprovação",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error submitting absence:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao enviar ausência",
        variant: "destructive",
      });
      throw error;
    }
  };

  const approveAbsence = async (id: string, admin_comments?: string) => {
    try {
      const { data, error } = await supabase
        .from('absences')
        .update({ 
          status: 'approved',
          admin_comments: admin_comments || null
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Ausência aprovada",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error approving absence:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao aprovar ausência",
        variant: "destructive",
      });
      throw error;
    }
  };

  const rejectAbsence = async (id: string, admin_comments?: string) => {
    try {
      const { data, error } = await supabase
        .from('absences')
        .update({ 
          status: 'rejected',
          admin_comments: admin_comments || null
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Ausência rejeitada",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error rejecting absence:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao rejeitar ausência",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteAbsence = async (id: string) => {
    try {
      const { error } = await supabase
        .from('absences')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Ausência deletada com sucesso",
      });

      await fetchAbsences();
    } catch (error: any) {
      console.error('Error deleting absence:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao deletar ausência",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchAbsences();
  }, [isAdmin, employeeId]);

  return {
    absences,
    loading,
    createAbsence,
    updateAbsence,
    submitAbsence,
    approveAbsence,
    rejectAbsence,
    deleteAbsence,
    refetch: fetchAbsences,
  };
};