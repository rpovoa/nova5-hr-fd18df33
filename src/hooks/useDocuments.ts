import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { createNotification } from '@/utils/notificationHelpers';
import { getUserFriendlyError } from '@/utils/errorMessages';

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
      
      if (!isAdmin && employeeId) {
        query = query.eq('employee_id', employeeId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      
      if (data) {
        setDocuments(data);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast({
        title: "Error loading documents",
        description: getUserFriendlyError(error, "Could not load the documents list."),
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
    }
  ) => {
    try {
      const finalEmployeeId = !isAdmin && employeeId ? employeeId : (documentData.employee_id || null);
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = finalEmployeeId ? `${finalEmployeeId}/${fileName}` : fileName;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      const docRecord = {
        name: documentData.name,
        type: documentData.type,
        employee_id: finalEmployeeId,
        file_url: urlData.publicUrl,
        file_size: file.size,
        mime_type: file.type,
      };

      const { data: docData, error: docError } = await supabase
        .from('documents')
        .insert([docRecord])
        .select()
        .single();

      if (docError) throw docError;

      if (!isAdmin && employeeId) {
        const { data: employeeData } = await supabase
          .from('employees')
          .select('name')
          .eq('id', employeeId)
          .single();

        if (employeeData) {
          await createNotification({
            type: 'document',
            employeeId: employeeId,
            employeeName: employeeData.name,
            action: 'upload',
            link: '/documentos'
          });
        }
      }

      toast({
        title: "Document uploaded",
        description: "The document has been uploaded successfully.",
      });

      fetchDocuments();
      return docData;
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Error uploading document",
        description: getUserFriendlyError(error, "Could not upload the document. Please check the file and try again."),
        variant: "destructive",
      });
      throw error;
    }
  };

  const downloadDocument = async (document: Document) => {
    try {
      if (!document.file_url) {
        throw new Error('The file is not available for download.');
      }

      const urlParts = document.file_url.split('/');
      const filePath = urlParts.slice(-2).join('/');

      const { data, error } = await supabase.storage
        .from('documents')
        .download(filePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = document.name;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Download started",
        description: "The file is being downloaded.",
      });
    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Download error",
        description: getUserFriendlyError(error, "Could not download the document."),
        variant: "destructive",
      });
    }
  };

  const createDocument = async (documentData: Omit<Document, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      let processedData = {
        ...documentData,
        employee_id: documentData.employee_id === "none" ? null : documentData.employee_id
      };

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
        title: "Document created",
        description: "The document has been created successfully.",
      });

      fetchDocuments();
      return data;
    } catch (error) {
      console.error('Error creating document:', error);
      toast({
        title: "Error creating document",
        description: getUserFriendlyError(error, "Could not create the document."),
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateDocument = async (id: string, documentData: Partial<Document>) => {
    try {
      let processedData = {
        ...documentData,
        employee_id: documentData.employee_id === "none" ? null : documentData.employee_id
      };

      if (!isAdmin && employeeId) {
        processedData.employee_id = employeeId;
      }

      const { error } = await supabase
        .from('documents')
        .update(processedData)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Document updated",
        description: "The document has been updated successfully.",
      });

      fetchDocuments();
    } catch (error) {
      console.error('Error updating document:', error);
      toast({
        title: "Error updating document",
        description: getUserFriendlyError(error, "Could not update the document."),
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
        title: "Document deleted",
        description: "The document has been deleted successfully.",
      });

      fetchDocuments();
    } catch (error) {
      console.error('Error deleting document:', error);
      toast({
        title: "Error deleting document",
        description: getUserFriendlyError(error, "Could not delete the document."),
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
    createDocument,
    updateDocument,
    deleteDocument,
    refetch: fetchDocuments,
  };
};
