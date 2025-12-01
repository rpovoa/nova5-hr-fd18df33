import { supabase } from '@/integrations/supabase/client';

interface CreateNotificationParams {
  type: 'document' | 'timesheet' | 'absence' | 'review';
  employeeId: string;
  employeeName: string;
  action: 'upload' | 'submit' | 'approve' | 'reject' | 'assign';
  link?: string;
}

export const createNotification = async (params: CreateNotificationParams) => {
  try {
    const { data, error } = await supabase.functions.invoke('create-notification', {
      body: params
    });

    if (error) {
      console.error('Error creating notification:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('Error invoking notification function:', error);
    return { error };
  }
};