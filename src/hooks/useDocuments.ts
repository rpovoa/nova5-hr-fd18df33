import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';

export interface Document {
  id: string;
  name: string;
  type: string;
  employee_id: string | null;
  file_url: string | null;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
  updated_at: string;
  employee?: {
    name: string;
  };
}

export const useDocuments = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin, employeeId } = useUserRole();

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('documents')
        .select(`
          *,
          employee:employees(name)
        `);
      
      // If not admin, only fetch own documents
      if (!isAdmin && employeeId) {
        query = query.eq('employee_id', employeeId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar documentos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async (documentData: Omit<Document, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      // Handle "none" value for employee_id
      let processedData = {
        ...documentData,
        employee_id: documentData.employee_id === "none" ? null : documentData.employee_id
      };

      // If collaborator, force employee_id to their own id
      if (!isAdmin && employeeId) {
        processedData.employee_id = employeeId;
      }

      const { data, error } = await supabase
        .from('documents')
        .insert([processedData])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Documento criado com sucesso",
      });

      fetchDocuments();
      return data;
    } catch (error) {
      console.error('Error creating document:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar documento",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateDocument = async (id: string, documentData: Partial<Document>) => {
    try {
      // Handle "none" value for employee_id
      let processedData = {
        ...documentData,
        employee_id: documentData.employee_id === "none" ? null : documentData.employee_id
      };

      // If collaborator, ensure they can only update their own documents
      if (!isAdmin && employeeId) {
        processedData.employee_id = employeeId;
      }

      const { error } = await supabase
        .from('documents')
        .update(processedData)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Documento atualizado com sucesso",
      });

      fetchDocuments();
    } catch (error) {
      console.error('Error updating document:', error);
      toast({
        title: "Erro",
        description: "Erro ao atualizar documento",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteDocument = async (id: string) => {
    try {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Documento excluído com sucesso",
      });

      fetchDocuments();
    } catch (error) {
      console.error('Error deleting document:', error);
      toast({
        title: "Erro",
        description: "Erro ao excluir documento",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    if (isAdmin !== null && (isAdmin || employeeId)) {
      fetchDocuments();
    }
  }, [isAdmin, employeeId]);

  return {
    documents,
    loading,
    createDocument,
    updateDocument,
    deleteDocument,
    refetch: fetchDocuments,
  };
};
