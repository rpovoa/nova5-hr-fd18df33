
import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { DocumentForm } from "@/components/DocumentForm";
import { DocumentUploadForm } from "@/components/DocumentUploadForm";
import { useDocuments, Document } from "@/hooks/useDocuments";
import { useUserRole } from "@/hooks/useUserRole";
import { Download, Edit, Trash2, Plus, Upload } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Documentos = () => {
  const { documents, loading, createDocument, updateDocument, deleteDocument, uploadDocument, downloadDocument } = useDocuments();
  const { isAdmin } = useUserRole();
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isUploadFormOpen, setIsUploadFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(null);

  const handleCreateDocument = async (data: any) => {
    await createDocument(data);
  };

  const handleUploadDocument = async (file: File, data: any) => {
    await uploadDocument(file, data);
  };

  const handleUpdateDocument = async (data: any) => {
    if (selectedDocument) {
      await updateDocument(selectedDocument.id, data);
    }
  };

  const handleEditClick = (document: Document) => {
    setSelectedDocument(document);
    setIsEditFormOpen(true);
  };

  const handleDeleteClick = (document: Document) => {
    setDocumentToDelete(document);
  };

  const handleDownloadClick = async (document: Document) => {
    await downloadDocument(document);
  };

  const confirmDelete = async () => {
    if (documentToDelete) {
      await deleteDocument(documentToDelete.id);
      setDocumentToDelete(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDocumentTypeDisplay = (doc: Document) => {
    if (doc.type === "Fatura" && doc.invoice_month) {
      const monthNames = [
        "", "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
      ];
      return `${doc.type} - ${monthNames[parseInt(doc.invoice_month)]}`;
    }
    return doc.type;
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Documentos" />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Todos os Documentos</h3>
              <div className="flex space-x-2">
                <Button onClick={() => setIsUploadFormOpen(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Documento
                </Button>
                {isAdmin && (
                  <Button variant="outline" onClick={() => setIsCreateFormOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Registro
                  </Button>
                )}
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-6 text-center text-gray-500">Carregando...</div>
            ) : documents.length === 0 ? (
              <div className="p-6 text-center text-gray-500">Nenhum documento encontrado</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Colaborador</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tamanho</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Criação</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-2 bg-purple-100 rounded mr-3">
                            📄
                          </div>
                          <span className="font-medium text-gray-900">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getDocumentTypeDisplay(doc)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {doc.employee?.name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {doc.file_size ? `${Math.round(doc.file_size / 1024)} KB` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(doc.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {isAdmin && (
                            <button 
                              onClick={() => handleEditClick(doc)}
                              className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                          {doc.file_url && (
                            <button 
                              onClick={() => handleDownloadClick(doc)}
                              className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          )}
                          {(isAdmin || (!isAdmin && doc.employee_id)) && (
                            <button 
                              onClick={() => handleDeleteClick(doc)}
                              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <DocumentUploadForm
        isOpen={isUploadFormOpen}
        onClose={() => setIsUploadFormOpen(false)}
        onSubmit={handleUploadDocument}
      />

      {isAdmin && (
        <DocumentForm
          isOpen={isCreateFormOpen}
          onClose={() => setIsCreateFormOpen(false)}
          onSubmit={handleCreateDocument}
          title="Criar Novo Documento"
        />
      )}

      {isAdmin && (
        <DocumentForm
          isOpen={isEditFormOpen}
          onClose={() => {
            setIsEditFormOpen(false);
            setSelectedDocument(null);
          }}
          onSubmit={handleUpdateDocument}
          document={selectedDocument}
          title="Editar Documento"
        />
      )}

      <AlertDialog open={!!documentToDelete} onOpenChange={() => setDocumentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza de que deseja excluir o documento "{documentToDelete?.name}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Documentos;
