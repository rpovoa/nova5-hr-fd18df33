
import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, MoreHorizontal, Calendar, User, Eye } from "lucide-react";
import { useAbsences, Absence } from "@/hooks/useAbsences";
import { useUserRole } from "@/hooks/useUserRole";
import AbsenceForm from "@/components/AbsenceForm";
import AbsenceViewModal from "@/components/AbsenceViewModal";

const Ausencias = () => {
  const { absences, loading, deleteAbsence, refetch } = useAbsences();
  const { isAdmin } = useUserRole();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAbsence, setSelectedAbsence] = useState<Absence | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const handleFormSubmit = async () => {
    setIsFormOpen(false);
    await refetch();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Aprovado';
      case 'rejected':
        return 'Rejeitado';
      case 'submitted':
        return 'Por aprovar';
      case 'draft':
        return 'Rascunho';
      default:
        return status;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'vacation':
        return 'Férias';
      case 'sick_leave':
        return 'Baixa médica';
      case 'personal':
        return 'Pessoal';
      case 'maternity':
        return 'Maternidade';
      case 'paternity':
        return 'Paternidade';
      case 'other':
        return 'Outro';
      default:
        return type;
    }
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
    return diffDays;
  };

  const handleView = (absence: Absence) => {
    setSelectedAbsence(absence);
    setIsViewModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza de que deseja excluir esta ausência?')) {
      await deleteAbsence(id);
      await refetch();
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Ausências" />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500">Carregando ausências...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Ausências" subtitle="Gerir ausências dos colaboradores" />
      
      <div className="p-6">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-medium text-gray-900">Lista de Ausências</h2>
            <p className="text-sm text-gray-500">
              {absences.length} ausência{absences.length !== 1 ? 's' : ''} encontrada{absences.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Ausência
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Criar Nova Ausência</DialogTitle>
              </DialogHeader>
              <AbsenceForm 
                onSubmit={handleFormSubmit}
                onCancel={() => setIsFormOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {absences.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 mb-4">Nenhuma ausência encontrada</p>
              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Criar Primeira Ausência
                  </Button>
                </DialogTrigger>
              </Dialog>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {absences.map((absence) => (
              <Card key={absence.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-lg font-medium">{getTypeLabel(absence.type)}</h3>
                        <Badge className={getStatusColor(absence.status)}>
                          {getStatusLabel(absence.status)}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        {isAdmin && absence.employee && (
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>{absence.employee.name}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {formatDate(absence.start_date)} - {formatDate(absence.end_date)}
                          </span>
                        </div>
                        <span>{calculateDays(absence.start_date, absence.end_date)} dias</span>
                      </div>
                      
                      {absence.reason && (
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">{absence.reason}</p>
                      )}
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleView(absence)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Visualizar
                        </DropdownMenuItem>
                        {(isAdmin || absence.status === 'draft' || absence.status === 'rejected') && (
                          <DropdownMenuItem 
                            onClick={() => handleDelete(absence.id)}
                            className="text-red-600"
                          >
                            Excluir
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <AbsenceViewModal
        absence={selectedAbsence}
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedAbsence(null);
        }}
        onUpdate={refetch}
      />
    </div>
  );
};

export default Ausencias;
