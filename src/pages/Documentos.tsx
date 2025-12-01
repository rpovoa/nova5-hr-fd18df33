
import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DocumentForm } from "@/components/DocumentForm";
import { DocumentUploadForm } from "@/components/DocumentUploadForm";
import { useDocuments, Document } from "@/hooks/useDocuments";
import { useUserRole } from "@/hooks/useUserRole";
import { Download, Edit, Trash2, Plus, Upload, Search, Filter, X } from "lucide-react";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const Documentos = () => {
  const { documents, loading, createDocument, updateDocument, deleteDocument, uploadDocument, downloadDocument } = useDocuments();
  const { isAdmin } = useUserRole();
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isUploadFormOpen, setIsUploadFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterEmployee, setFilterEmployee] = useState<string>("all");
  const [filterPeriod, setFilterPeriod] = useState<string>("all");
  const [filterFileStatus, setFilterFileStatus] = useState<string>("all");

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
    return doc.type;
  };

  // Get unique document types
  const uniqueTypes = useMemo(() => {
    const types = documents.map(doc => doc.type).filter(Boolean);
    return Array.from(new Set(types)).sort();
  }, [documents]);

  // Get unique employee names
  const uniqueEmployees = useMemo(() => {
    const employees = documents
      .map(doc => doc.employee?.name)
      .filter(Boolean);
    return Array.from(new Set(employees)).sort();
  }, [documents]);

  // Filter documents
  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      // Search term filter
      if (searchTerm && !doc.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      // Type filter
      if (filterType !== "all" && doc.type !== filterType) {
        return false;
      }

      // Employee filter
      if (filterEmployee !== "all") {
        if (filterEmployee === "none" && doc.employee?.name) {
          return false;
        }
        if (filterEmployee !== "none" && doc.employee?.name !== filterEmployee) {
          return false;
        }
      }

      // Period filter
      if (filterPeriod !== "all") {
        const docDate = new Date(doc.created_at);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - docDate.getTime()) / (1000 * 60 * 60 * 24));

        switch (filterPeriod) {
          case "30":
            if (diffDays > 30) return false;
            break;
          case "90":
            if (diffDays > 90) return false;
            break;
          case "180":
            if (diffDays > 180) return false;
            break;
          case "365":
            if (diffDays > 365) return false;
            break;
        }
      }

      // File status filter
      if (filterFileStatus !== "all") {
        if (filterFileStatus === "with" && !doc.file_url) {
          return false;
        }
        if (filterFileStatus === "without" && doc.file_url) {
          return false;
        }
      }

      return true;
    });
  }, [documents, searchTerm, filterType, filterEmployee, filterPeriod, filterFileStatus]);

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (filterType !== "all") count++;
    if (filterEmployee !== "all") count++;
    if (filterPeriod !== "all") count++;
    if (filterFileStatus !== "all") count++;
    return count;
  }, [searchTerm, filterType, filterEmployee, filterPeriod, filterFileStatus]);

  const clearFilters = () => {
    setSearchTerm("");
    setFilterType("all");
    setFilterEmployee("all");
    setFilterPeriod("all");
    setFilterFileStatus("all");
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Documentos" />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200 space-y-4">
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

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar por nome..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="relative">
                    <Filter className="h-4 w-4 mr-2" />
                    Filtros
                    {activeFiltersCount > 0 && (
                      <Badge className="ml-2 px-1.5 min-w-[1.25rem] h-5">{activeFiltersCount}</Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm">Filtros</h4>
                      {activeFiltersCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                          className="h-8 text-xs"
                        >
                          Limpar todos
                        </Button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Tipo de Documento</label>
                        <Select value={filterType} onValueChange={setFilterType}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos os tipos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todos os tipos</SelectItem>
                            {uniqueTypes.map(type => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Colaborador</label>
                        <Select value={filterEmployee} onValueChange={setFilterEmployee}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos os colaboradores" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todos os colaboradores</SelectItem>
                            <SelectItem value="none">Sem colaborador</SelectItem>
                            {uniqueEmployees.map(employee => (
                              <SelectItem key={employee} value={employee!}>
                                {employee}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Período de Criação</label>
                        <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos os períodos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todos os períodos</SelectItem>
                            <SelectItem value="30">Últimos 30 dias</SelectItem>
                            <SelectItem value="90">Últimos 3 meses</SelectItem>
                            <SelectItem value="180">Últimos 6 meses</SelectItem>
                            <SelectItem value="365">Último ano</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Status do Arquivo</label>
                        <Select value={filterFileStatus} onValueChange={setFilterFileStatus}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            <SelectItem value="with">Com arquivo</SelectItem>
                            <SelectItem value="without">Sem arquivo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearFilters}
                  title="Limpar filtros"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Active filters display */}
            {activeFiltersCount > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{filteredDocuments.length} documento(s) encontrado(s)</span>
              </div>
            )}
          </div>
          
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-6 text-center text-gray-500">Carregando...</div>
            ) : filteredDocuments.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                {documents.length === 0 
                  ? "Nenhum documento encontrado" 
                  : "Nenhum documento corresponde aos filtros aplicados"}
              </div>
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
                  {filteredDocuments.map((doc) => (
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
