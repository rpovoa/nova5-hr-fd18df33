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
  invoice_month: string | null;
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

  const uploadDocument = async (
    file: File,
    documentData: {
      name: string;
      type: string;
      employee_id?: string;
      invoice_month?: string;
    }
  ) => {
    try {
      // If collaborator, force employee_id to their own id
      const finalEmployeeId = !isAdmin && employeeId ? employeeId : (documentData.employee_id || null);
      
      // Create file path with employee folder structure
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = finalEmployeeId ? `${finalEmployeeId}/${fileName}` : fileName;

      // Upload file to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      // Create document record
      const docRecord = {
        name: documentData.name,
        type: documentData.type,
        employee_id: finalEmployeeId,
        file_url: urlData.publicUrl,
        file_size: file.size,
        mime_type: file.type,
        invoice_month: documentData.invoice_month || null,
      };

      const { data: docData, error: docError } = await supabase
        .from('documents')
        .insert([docRecord])
        .select()
        .single();

      if (docError) throw docError;

      // Create notification for admin if uploaded by collaborator
      if (!isAdmin && employeeId) {
        // Get admin users
        const { data: adminRoles, error: adminError } = await supabase
          .from('user_roles')
          .select('user_id')
          .eq('role', 'admin');

        if (!adminError && adminRoles) {
          // Get employee name for notification
          const { data: employee } = await supabase
            .from('employees')
            .select('name')
            .eq('id', employeeId)
            .single();

          const employeeName = employee?.name || 'Colaborador';

          // Create notifications for all admins
          for (const adminRole of adminRoles) {
            await supabase
              .from('notifications')
              .insert([{
                recipient_user_id: adminRole.user_id,
                title: 'Novo documento enviado',
                message: `${employeeName} enviou um novo documento: ${documentData.name}`,
                type: 'document_upload',
                related_document_id: docData.id
              }]);
          }
        }
      }

      toast({
        title: "Sucesso",
        description: "Documento enviado com sucesso",
      });

      fetchDocuments();
      return docData;
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Erro",
        description: "Erro ao enviar documento",
        variant: "destructive",
      });
      throw error;
    }
  };

  const downloadDocument = async (document: Document) => {
    try {
      if (!document.file_url) {
        throw new Error('URL do arquivo não encontrada');
      }

      // Extract file path from URL
      const urlParts = document.file_url.split('/');
      const filePath = urlParts.slice(-2).join('/'); // employee_id/filename

      const { data, error } = await supabase.storage
        .from('documents')
        .download(filePath);

      if (error) throw error;

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = document.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Sucesso",
        description: "Download iniciado",
      });
    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Erro",
        description: "Erro ao fazer download do documento",
        variant: "destructive",
      });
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
    uploadDocument,
    downloadDocument,
    createDocument: async (documentData: Omit<Document, 'id' | 'created_at' | 'updated_at'>) => {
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
    },
    updateDocument: async (id: string, documentData: Partial<Document>) => {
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
    },
    deleteDocument: async (id: string) => {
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
    },
    refetch: fetchDocuments,
  };
};
