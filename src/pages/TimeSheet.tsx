
import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { TimesheetForm } from "@/components/TimesheetForm";
import { TimesheetViewModal } from "@/components/TimesheetViewModal";
import { useTimesheets } from "@/hooks/useTimesheets";
import { useUserRole } from "@/hooks/useUserRole";
import { useEmployees } from "@/hooks/useEmployees";
import { format, startOfMonth, endOfMonth, isSameMonth, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MoreHorizontal, Plus, Eye, Edit, Check, X, Trash2, AlertCircle } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

const TimeSheet = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState(null);
  const [viewingTimesheet, setViewingTimesheet] = useState(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  
  const { timesheets, loading, createTimesheet, updateTimesheet, submitTimesheet, approveTimesheet, rejectTimesheet, deleteTimesheet } = useTimesheets();
  const { employees } = useEmployees();
  const { isAdmin } = useUserRole();

  // Get available months from timesheets
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    timesheets.forEach(ts => {
      const monthKey = format(new Date(ts.month), 'yyyy-MM');
      months.add(monthKey);
    });
    return Array.from(months).sort().reverse();
  }, [timesheets]);

  // Filter timesheets by selected month
  const filteredTimesheets = useMemo(() => {
    if (selectedMonth === 'all') return timesheets;
    return timesheets.filter(ts => {
      const tsMonth = format(new Date(ts.month), 'yyyy-MM');
      return tsMonth === selectedMonth;
    });
  }, [timesheets, selectedMonth]);

  // Find employees missing timesheets for selected month
  const missingTimesheets = useMemo(() => {
    if (!isAdmin || selectedMonth === 'all') return [];
    
    const selectedDate = parseISO(selectedMonth + '-01');
    const employeesWithTimesheets = new Set(
      timesheets
        .filter(ts => isSameMonth(new Date(ts.month), selectedDate))
        .map(ts => ts.employee_id)
    );
    
    return employees.filter(emp => !employeesWithTimesheets.has(emp.id));
  }, [employees, timesheets, selectedMonth, isAdmin]);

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
      
      <div className="p-6 space-y-6">
        {/* Missing Timesheets Alert */}
        {isAdmin && selectedMonth !== 'all' && missingTimesheets.length > 0 && (
          <Alert className="border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-900">
              <strong>{missingTimesheets.length} colaborador(es) não preencheram timesheet para {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: ptBR })}:</strong>
              <div className="mt-2 flex flex-wrap gap-2">
                {missingTimesheets.map(emp => (
                  <Badge key={emp.id} variant="outline" className="border-orange-300 text-orange-900">
                    {emp.name}
                  </Badge>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="bg-card rounded-lg border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h3 className="text-lg font-semibold">Timesheets</h3>
              <div className="flex items-center gap-4">
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filtrar por mês" />
                  </SelectTrigger>
                  <SelectContent className="bg-white z-50">
                    <SelectItem value="all">Todos os meses</SelectItem>
                    {availableMonths.map(month => (
                      <SelectItem key={month} value={month}>
                        {format(parseISO(month + '-01'), 'MMMM yyyy', { locale: ptBR })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleCreateTimesheet}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Timesheet
                </Button>
              </div>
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
                  filteredTimesheets.map((timesheet) => (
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
