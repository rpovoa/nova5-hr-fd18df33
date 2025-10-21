import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Absence, useAbsences } from "@/hooks/useAbsences";
import { useUserRole } from "@/hooks/useUserRole";
import { Calendar, User, Clock } from "lucide-react";

interface AbsenceViewModalProps {
  absence: Absence | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

const AbsenceViewModal = ({ absence, isOpen, onClose, onUpdate }: AbsenceViewModalProps) => {
  const { approveAbsence, rejectAbsence } = useAbsences();
  const { isAdmin } = useUserRole();
  const [adminComments, setAdminComments] = useState("");
  const [loading, setLoading] = useState(false);

  if (!absence) return null;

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

  const calculateDays = () => {
    const start = new Date(absence.start_date);
    const end = new Date(absence.end_date);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
    return diffDays;
  };

  const handleApprove = async () => {
    setLoading(true);
    try {
      await approveAbsence(absence.id, adminComments);
      onUpdate?.();
      onClose();
    } catch (error) {
      console.error('Error approving absence:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await rejectAbsence(absence.id, adminComments);
      onUpdate?.();
      onClose();
    } catch (error) {
      console.error('Error rejecting absence:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Detalhes da Ausência</span>
            <Badge className={getStatusColor(absence.status)}>
              {getStatusLabel(absence.status)}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Employee Info */}
          {absence.employee && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="h-4 w-4" />
              <span>{absence.employee.name}</span>
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">Tipo</Label>
              <p className="mt-1">{getTypeLabel(absence.type)}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">Duração</Label>
              <p className="mt-1">{calculateDays()} dias</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">Data de Início</Label>
              <div className="flex items-center space-x-2 mt-1">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span>{formatDate(absence.start_date)}</span>
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">Data de Fim</Label>
              <div className="flex items-center space-x-2 mt-1">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span>{formatDate(absence.end_date)}</span>
              </div>
            </div>
          </div>

          {/* Reason */}
          {absence.reason && (
            <div>
              <Label className="text-sm font-medium text-gray-700">Motivo</Label>
              <p className="mt-1 p-3 bg-gray-50 rounded-md">{absence.reason}</p>
            </div>
          )}

          {/* Admin Comments */}
          {absence.admin_comments && (
            <div>
              <Label className="text-sm font-medium text-gray-700">Comentários do Administrador</Label>
              <p className="mt-1 p-3 bg-blue-50 rounded-md">{absence.admin_comments}</p>
            </div>
          )}

          {/* Created Date */}
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Criado em {formatDate(absence.created_at)}</span>
          </div>

          {/* Admin Actions */}
          {isAdmin && absence.status === 'submitted' && (
            <div className="space-y-4 border-t pt-4">
              <div>
                <Label htmlFor="adminComments">Comentários (opcional)</Label>
                <Textarea
                  id="adminComments"
                  value={adminComments}
                  onChange={(e) => setAdminComments(e.target.value)}
                  placeholder="Adicione comentários sobre a decisão..."
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  variant="destructive"
                  onClick={handleReject}
                  disabled={loading}
                >
                  {loading ? "Processando..." : "Rejeitar"}
                </Button>
                <Button
                  onClick={handleApprove}
                  disabled={loading}
                >
                  {loading ? "Processando..." : "Aprovar"}
                </Button>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AbsenceViewModal;