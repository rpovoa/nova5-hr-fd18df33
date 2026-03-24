import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { createNotification } from '@/utils/notificationHelpers';
import { getUserFriendlyError } from '@/utils/errorMessages';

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
        title: "Error loading absences",
        description: getUserFriendlyError(error, "Could not load the absences list."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createAbsence = async (absenceData: AbsenceData & { employee_id?: string }) => {
    try {
      const targetEmployeeId = isAdmin ? absenceData.employee_id : employeeId;
      
      if (!targetEmployeeId) {
        throw new Error(isAdmin ? 'Please select an employee.' : 'Could not identify the employee. Please try signing in again.');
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
        title: "Absence recorded",
        description: isAdmin ? "Absence created successfully." : "Absence submitted for approval.",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error creating absence:', error);
      toast({
        title: "Error creating absence",
        description: getUserFriendlyError(error, "Could not record the absence."),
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
        title: "Absence updated",
        description: "The absence has been updated successfully.",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error updating absence:', error);
      toast({
        title: "Error updating absence",
        description: getUserFriendlyError(error, "Could not update the absence."),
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
        title: "Absence submitted",
        description: "The absence has been submitted for approval.",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error submitting absence:', error);
      toast({
        title: "Error submitting absence",
        description: getUserFriendlyError(error, "Could not submit the absence for approval."),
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
        title: "Absence approved",
        description: "The absence has been approved successfully.",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error approving absence:', error);
      toast({
        title: "Error approving absence",
        description: getUserFriendlyError(error, "Could not approve the absence."),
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
        title: "Absence rejected",
        description: "The absence has been rejected.",
      });

      await fetchAbsences();
      return data;
    } catch (error: any) {
      console.error('Error rejecting absence:', error);
      toast({
        title: "Error rejecting absence",
        description: getUserFriendlyError(error, "Could not reject the absence."),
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
        title: "Absence deleted",
        description: "The absence has been deleted successfully.",
      });

      await fetchAbsences();
    } catch (error: any) {
      console.error('Error deleting absence:', error);
      toast({
        title: "Error deleting absence",
        description: getUserFriendlyError(error, "Could not delete the absence."),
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
