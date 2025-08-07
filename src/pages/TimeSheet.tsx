
import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { TimesheetForm } from "@/components/TimesheetForm";
import { TimesheetViewModal } from "@/components/TimesheetViewModal";
import { useTimesheets } from "@/hooks/useTimesheets";
import { useUserRole } from "@/hooks/useUserRole";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MoreHorizontal, Plus, Eye, Edit, Check, X, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

const TimeSheet = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState(null);
  const [viewingTimesheet, setViewingTimesheet] = useState(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  
  const { timesheets, loading, createTimesheet, updateTimesheet, submitTimesheet, approveTimesheet, rejectTimesheet, deleteTimesheet } = useTimesheets();
  const { isAdmin } = useUserRole();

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
        return 'Para Aprovação';
      case 'draft':
        return 'Rascunho';
      default:
        return status;
    }
  };

  const getPeriodTypeLabel = (type: string) => {
    switch (type) {
      case 'day':
        return 'Diário';
      case 'week':
        return 'Semanal';
      case 'month':
        return 'Mensal';
      default:
        return type;
    }
  };

  const handleCreateTimesheet = () => {
    setEditingTimesheet(null);
    setFormMode('create');
    setIsFormOpen(true);
  };

  const handleEditTimesheet = (timesheet: any) => {
    setEditingTimesheet(timesheet);
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleViewTimesheet = (timesheet: any) => {
    setViewingTimesheet(timesheet);
    setIsViewModalOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    if (formMode === 'create') {
      await createTimesheet(data);
    } else if (editingTimesheet) {
      await updateTimesheet(editingTimesheet.id, data);
    }
  };

  const canEditTimesheet = (timesheet: any) => {
    if (isAdmin) return true;
    return timesheet.status === 'draft' || timesheet.status === 'rejected';
  };

  return (
    <div className="flex-1 bg-background">
      <Header title="Timesheets" />
      
      <div className="p-6">
        <div className="bg-card rounded-lg border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Timesheets</h3>
              <Button onClick={handleCreateTimesheet}>
                <Plus className="w-4 h-4 mr-2" />
                Nova Timesheet
              </Button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mês</TableHead>
                  <TableHead>Tipo</TableHead>
                  {isAdmin && <TableHead>Colaborador</TableHead>}
                  <TableHead>Total Horas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data Criação</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 7 : 6} className="text-center py-8">
                      Carregando timesheets...
                    </TableCell>
                  </TableRow>
                ) : timesheets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 7 : 6} className="text-center py-8">
                      Nenhuma timesheet encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  timesheets.map((timesheet) => (
                    <TableRow key={timesheet.id}>
                      <TableCell>
                        {format(new Date(timesheet.month), 'MMMM yyyy', { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        {getPeriodTypeLabel(timesheet.period_type)}
                      </TableCell>
                      {isAdmin && (
                        <TableCell>
                          {timesheet.employee?.name || 'N/A'}
                        </TableCell>
                      )}
                      <TableCell>
                        {timesheet.total_hours}h
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(timesheet.status)}>
                          {getStatusLabel(timesheet.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(timesheet.created_at), 'dd/MM/yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewTimesheet(timesheet)}>
                              <Eye className="w-4 h-4 mr-2" />
                              Visualizar
                            </DropdownMenuItem>
                            
                            {canEditTimesheet(timesheet) && (
                              <DropdownMenuItem onClick={() => handleEditTimesheet(timesheet)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                            )}
                            
                            {timesheet.status === 'draft' && !isAdmin && (
                              <DropdownMenuItem onClick={() => submitTimesheet(timesheet.id)}>
                                <Check className="w-4 h-4 mr-2" />
                                Enviar para Aprovação
                              </DropdownMenuItem>
                            )}
                            
                            {isAdmin && timesheet.status === 'submitted' && (
                              <>
                                <DropdownMenuItem onClick={() => approveTimesheet(timesheet.id)}>
                                  <Check className="w-4 h-4 mr-2" />
                                  Aprovar Rapidamente
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => rejectTimesheet(timesheet.id)}>
                                  <X className="w-4 h-4 mr-2" />
                                  Rejeitar Rapidamente
                                </DropdownMenuItem>
                              </>
                            )}
                            
                            {isAdmin && (
                              <DropdownMenuItem 
                                onClick={() => deleteTimesheet(timesheet.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Deletar
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <TimesheetForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        timesheet={editingTimesheet}
        mode={formMode}
      />

      <TimesheetViewModal
        timesheet={viewingTimesheet}
        open={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingTimesheet(null);
        }}
        onApprove={approveTimesheet}
        onReject={rejectTimesheet}
      />
    </div>
  );
};

export default TimeSheet;
