import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Check, X, User, Calendar, Clock, FileText, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Timesheet } from "@/hooks/useTimesheets";
import { useUserRole } from "@/hooks/useUserRole";

interface TimesheetViewModalProps {
  timesheet: Timesheet | null;
  open: boolean;
  onClose: () => void;
  onApprove: (id: string, comments?: string) => Promise<any>;
  onReject: (id: string, comments?: string) => Promise<any>;
}

export const TimesheetViewModal = ({ 
  timesheet, 
  open, 
  onClose, 
  onApprove, 
  onReject 
}: TimesheetViewModalProps) => {
  const [comments, setComments] = useState("");
  const [loading, setLoading] = useState(false);
  const { isAdmin } = useUserRole();

  if (!timesheet) return null;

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

  const formatTimeEntry = (key: string, value: string) => {
    if (!value || value === "") return null;
    
    let dateLabel = key;
    if (timesheet.period_type === 'day') {
      try {
        const date = new Date(key);
        dateLabel = format(date, 'dd/MM/yyyy - EEEE', { locale: ptBR });
      } catch {
        // Fallback to original key if date parsing fails
        dateLabel = key;
      }
    }
    
    return { dateLabel, value: parseFloat(value) };
  };

  const getUnitType = () => {
    return (timesheet.timesheet_data as any)?.unit_type || 'hours';
  };

  const getUnitLabel = () => {
    return getUnitType() === 'hours' ? 'horas' : 'dias';
  };

  const getHoursPerDay = () => {
    return (timesheet.timesheet_data as any)?.hours_per_day || 8;
  };

  const calculateDaysWorked = () => {
    const unitType = getUnitType();
    const hoursPerDay = getHoursPerDay();

    if (unitType === 'hours') {
      return timesheet.total_hours / hoursPerDay;
    }

    return timesheet.total_hours;
  };

  const calculateHoursWorked = () => {
    const unitType = getUnitType();
    const hoursPerDay = getHoursPerDay();

    if (unitType === 'hours') {
      return timesheet.total_hours;
    }

    return timesheet.total_hours * hoursPerDay;
  };

  const timeEntries = Object.entries(timesheet.timesheet_data || {})
    .filter(([key]) => key !== 'unit_type' && key !== 'hours_per_day')
    .map(([key, value]) => formatTimeEntry(key, String(value)))
    .filter(entry => entry !== null && entry.value > 0);

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onApprove(timesheet.id, comments);
      setComments("");
      onClose();
    } catch (error) {
      console.error('Error approving timesheet:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await onReject(timesheet.id, comments);
      setComments("");
      onClose();
    } catch (error) {
      console.error('Error rejecting timesheet:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Visualizar Timesheet
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Alerta de Rejeição */}
          {timesheet.status === 'rejected' && (
            <Alert className="border-red-200 bg-red-50">
              <X className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                Esta timesheet foi rejeitada. Você pode editá-la e reenviá-la para nova aprovação.
                {timesheet.admin_comments && (
                  <div className="mt-2 p-2 bg-white rounded border border-red-100">
                    <strong>Motivo da rejeição:</strong> {timesheet.admin_comments}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Informações Gerais */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4" />
                Informações Gerais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Funcionário</Label>
                  <p className="text-sm font-medium">{timesheet.employee?.name || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Mês</Label>
                  <p className="text-sm font-medium">
                    {format(new Date(timesheet.month), 'MMMM yyyy', { locale: ptBR })}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Tipo</Label>
                  <p className="text-sm font-medium">{getPeriodTypeLabel(timesheet.period_type)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                  <Badge className={getStatusColor(timesheet.status)}>
                    {getStatusLabel(timesheet.status)}
                  </Badge>
                </div>
              </div>
              
              <Separator className="my-4" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Total de {getUnitType() === 'hours' ? 'Horas' : 'Dias'}
                  </Label>
                  <p className="text-lg font-bold text-primary">
                    {timesheet.total_hours}
                    {getUnitType() === 'hours' ? 'h' : 'd'}
                  </p>
                </div>
                {getUnitType() === 'hours' && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Dias Trabalhados (calculado)
                    </Label>
                    <p className="text-lg font-bold text-primary">
                      {calculateDaysWorked().toFixed(2)}d
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Data de Criação</Label>
                  <p className="text-sm font-medium">
                    {format(new Date(timesheet.created_at), 'dd/MM/yyyy HH:mm')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detalhes das Horas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Detalhes {getUnitType() === 'hours' ? 'das Horas' : 'dos Dias'} Trabalhados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {timeEntries.length > 0 ? (
                  timeEntries.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center py-2 px-3 bg-muted/50 rounded">
                      <span className="text-sm">{entry.dateLabel}</span>
                      <span className="text-sm font-medium">
                        {entry.value}{getUnitType() === 'hours' ? 'h' : 'd'}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhuma entrada de horas registrada</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Observações */}
          {timesheet.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Observações do Funcionário
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{timesheet.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* Comentários do Admin */}
          {timesheet.admin_comments && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Comentários do Administrador
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{timesheet.admin_comments}</p>
              </CardContent>
            </Card>
          )}

          {/* Ações do Admin */}
          {isAdmin && timesheet.status === 'submitted' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Ações do Administrador</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="admin-comments">Comentários (opcional)</Label>
                  <Textarea
                    id="admin-comments"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Adicione comentários sobre a aprovação ou rejeição..."
                    rows={3}
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleApprove}
                    disabled={loading}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Aprovar
                  </Button>
                  <Button 
                    onClick={handleReject}
                    disabled={loading}
                    variant="destructive"
                    className="flex-1"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Rejeitar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};