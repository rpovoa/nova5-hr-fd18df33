
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';

export interface Notification {
  id: string;
  recipient_user_id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  related_document_id: string | null;
  created_at: string;
  updated_at: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin } = useUserRole();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      
      // Try to fetch notifications directly from the table
      try {
        const { data, error } = await supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        setNotifications(data || []);
        const unread = data?.filter(n => !n.read).length || 0;
        setUnreadCount(unread);
      } catch (notificationError) {
        console.log('Notifications table not accessible yet, using fallback');
        // Fallback: return empty notifications until the types are properly generated
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar notificações",
        variant: "destructive",
      });
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      // Try to update notification as read
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id);

      if (!error) {
        // Update local state
        setNotifications(prev => 
          prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      } else {
        console.log('Error marking notification as read:', error);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const createNotification = async (
    recipientUserId: string,
    title: string,
    message: string,
    type: string = 'info',
    relatedDocumentId?: string
  ) => {
    try {
      const notificationData = {
        recipient_user_id: recipientUserId,
        title,
        message,
        type,
        related_document_id: relatedDocumentId || null
      };

      const { error } = await supabase
        .from('notifications')
        .insert([notificationData]);

      if (error) {
        console.log('Error creating notification:', error);
      }
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  };

  useEffect(() => {
    if (isAdmin !== null) {
      fetchNotifications();
    }
  }, [isAdmin]);

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    createNotification,
  };
};
