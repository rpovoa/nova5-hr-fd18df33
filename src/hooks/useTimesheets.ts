import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { createNotification } from '@/utils/notificationHelpers';

export interface Timesheet {
  id: string;
  employee_id: string;
  month: string;
  period_type: 'day' | 'week' | 'month';
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  timesheet_data: any;
  total_hours: number;
  notes?: string;
  admin_comments?: string;
  created_at: string;
  updated_at: string;
  employee?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TimesheetData {
  month: string;
  period_type: 'day' | 'week' | 'month';
  timesheet_data: any;
  total_hours: number;
  notes?: string;
  employee_id?: string;
}

export const useTimesheets = () => {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin, employeeId } = useUserRole();

  const fetchTimesheets = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('timesheets')
        .select(`
          *,
          employee:employees(id, name, email)
        `)
        .order('month', { ascending: false });

      // If not admin, only fetch own timesheets
      if (!isAdmin && employeeId) {
        query = query.eq('employee_id', employeeId);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      if (data) {
        setTimesheets(data.map(item => ({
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
      console.error('Error fetching timesheets:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar timesheets",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createTimesheet = async (timesheetData: TimesheetData & { employee_id?: string }) => {
    try {
      // For admins, use the employee_id from the form data
      // For collaborators, use their own employee_id
      const targetEmployeeId = isAdmin ? timesheetData.employee_id : employeeId;
      
      if (!targetEmployeeId) {
        throw new Error(isAdmin ? 'Please select an employee' : 'Employee ID not found');
      }

      const { data, error } = await supabase
        .from('timesheets')
        .insert({
          employee_id: targetEmployeeId,
          month: timesheetData.month,
          period_type: timesheetData.period_type,
          timesheet_data: timesheetData.timesheet_data,
          total_hours: timesheetData.total_hours,
          notes: timesheetData.notes,
          status: isAdmin ? 'draft' : 'submitted'
        })
        .select('*')
        .single();

      if (error) throw error;

      // Create notification if collaborator submitted timesheet
      if (!isAdmin && employeeId) {
        const { data: employeeData } = await supabase
          .from('employees')
          .select('name')
          .eq('id', employeeId)
          .single();

        if (employeeData) {
          await createNotification({
            type: 'timesheet',
            employeeId: employeeId,
            employeeName: employeeData.name,
            action: 'submit',
            link: '/timesheet'
          });
        }
      }

      toast({
        title: "Sucesso",
        description: isAdmin ? "Timesheet criada com sucesso" : "Timesheet enviada para aprovação",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error creating timesheet:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar timesheet",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateTimesheet = async (id: string, timesheetData: Partial<TimesheetData>) => {
    try {
      const { data, error } = await supabase
        .from('timesheets')
        .update(timesheetData)
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Timesheet atualizada com sucesso",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error updating timesheet:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar timesheet",
        variant: "destructive",
      });
      throw error;
    }
  };

  const submitTimesheet = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('timesheets')
        .update({ status: 'submitted' })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Timesheet enviada para aprovação",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error submitting timesheet:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao enviar timesheet",
        variant: "destructive",
      });
      throw error;
    }
  };

  const approveTimesheet = async (id: string, admin_comments?: string) => {
    try {
      const { data, error } = await supabase
        .from('timesheets')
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
        description: "Timesheet aprovada",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error approving timesheet:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao aprovar timesheet",
        variant: "destructive",
      });
      throw error;
    }
  };

  const rejectTimesheet = async (id: string, admin_comments?: string) => {
    try {
      const { data, error } = await supabase
        .from('timesheets')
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
        description: "Timesheet rejeitada",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error rejecting timesheet:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao rejeitar timesheet",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteTimesheet = async (id: string) => {
    try {
      const { error } = await supabase
        .from('timesheets')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Timesheet deletada com sucesso",
      });

      await fetchTimesheets();
    } catch (error: any) {
      console.error('Error deleting timesheet:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao deletar timesheet",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchTimesheets();
  }, [isAdmin, employeeId]);

  return {
    timesheets,
    loading,
    createTimesheet,
    updateTimesheet,
    submitTimesheet,
    approveTimesheet,
    rejectTimesheet,
    deleteTimesheet,
    refetch: fetchTimesheets,
  };
};