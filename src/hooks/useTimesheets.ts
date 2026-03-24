import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { createNotification } from '@/utils/notificationHelpers';
import { getUserFriendlyError } from '@/utils/errorMessages';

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
        title: "Error loading timesheets",
        description: getUserFriendlyError(error, "Could not load the timesheets."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createTimesheet = async (timesheetData: TimesheetData & { employee_id?: string }) => {
    try {
      const targetEmployeeId = isAdmin ? timesheetData.employee_id : employeeId;
      
      if (!targetEmployeeId) {
        throw new Error(isAdmin ? 'Please select an employee.' : 'Could not identify the employee. Please try signing in again.');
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
        title: "Timesheet created",
        description: isAdmin ? "Timesheet created successfully." : "Timesheet submitted for approval.",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error creating timesheet:', error);
      toast({
        title: "Error creating timesheet",
        description: getUserFriendlyError(error, "Could not create the timesheet."),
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
        title: "Timesheet updated",
        description: "The timesheet has been updated successfully.",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error updating timesheet:', error);
      toast({
        title: "Error updating timesheet",
        description: getUserFriendlyError(error, "Could not update the timesheet."),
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
        title: "Timesheet submitted",
        description: "The timesheet has been submitted for approval.",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error submitting timesheet:', error);
      toast({
        title: "Error submitting timesheet",
        description: getUserFriendlyError(error, "Could not submit the timesheet."),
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
        title: "Timesheet approved",
        description: "The timesheet has been approved successfully.",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error approving timesheet:', error);
      toast({
        title: "Error approving timesheet",
        description: getUserFriendlyError(error, "Could not approve the timesheet."),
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
        title: "Timesheet rejected",
        description: "The timesheet has been rejected.",
      });

      await fetchTimesheets();
      return data;
    } catch (error: any) {
      console.error('Error rejecting timesheet:', error);
      toast({
        title: "Error rejecting timesheet",
        description: getUserFriendlyError(error, "Could not reject the timesheet."),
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
        title: "Timesheet deleted",
        description: "The timesheet has been deleted successfully.",
      });

      await fetchTimesheets();
    } catch (error: any) {
      console.error('Error deleting timesheet:', error);
      toast({
        title: "Error deleting timesheet",
        description: getUserFriendlyError(error, "Could not delete the timesheet."),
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
