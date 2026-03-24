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

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'submitted': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'submitted': return 'Pending Approval';
      case 'draft': return 'Draft';
      default: return status;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'vacation': return 'Vacation';
      case 'sick_leave': return 'Sick Leave';
      case 'personal': return 'Personal';
      case 'maternity': return 'Maternity';
      case 'paternity': return 'Paternity';
      case 'other': return 'Other';
      default: return type;
    }
  };

  const calculateDays = () => {
    const start = new Date(absence.start_date);
    const end = new Date(absence.end_date);
    return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleApprove = async () => {
    setLoading(true);
    try { await approveAbsence(absence.id, adminComments); onUpdate?.(); onClose(); }
    catch (error) { console.error('Error approving absence:', error); }
    finally { setLoading(false); }
  };

  const handleReject = async () => {
    setLoading(true);
    try { await rejectAbsence(absence.id, adminComments); onUpdate?.(); onClose(); }
    catch (error) { console.error('Error rejecting absence:', error); }
    finally { setLoading(false); }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Absence Details</span>
            <Badge className={getStatusColor(absence.status)}>{getStatusLabel(absence.status)}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {absence.employee && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="h-4 w-4" /><span>{absence.employee.name}</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label className="text-sm font-medium text-gray-700">Type</Label><p className="mt-1">{getTypeLabel(absence.type)}</p></div>
            <div><Label className="text-sm font-medium text-gray-700">Duration</Label><p className="mt-1">{calculateDays()} days</p></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">Start Date</Label>
              <div className="flex items-center space-x-2 mt-1"><Calendar className="h-4 w-4 text-gray-500" /><span>{formatDate(absence.start_date)}</span></div>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">End Date</Label>
              <div className="flex items-center space-x-2 mt-1"><Calendar className="h-4 w-4 text-gray-500" /><span>{formatDate(absence.end_date)}</span></div>
            </div>
          </div>
          {absence.reason && (
            <div><Label className="text-sm font-medium text-gray-700">Reason</Label><p className="mt-1 p-3 bg-gray-50 rounded-md">{absence.reason}</p></div>
          )}
          {absence.admin_comments && (
            <div><Label className="text-sm font-medium text-gray-700">Admin Comments</Label><p className="mt-1 p-3 bg-blue-50 rounded-md">{absence.admin_comments}</p></div>
          )}
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" /><span>Created on {formatDate(absence.created_at)}</span>
          </div>
          {isAdmin && absence.status === 'submitted' && (
            <div className="space-y-4 border-t pt-4">
              <div>
                <Label htmlFor="adminComments">Comments (optional)</Label>
                <Textarea id="adminComments" value={adminComments} onChange={(e) => setAdminComments(e.target.value)} placeholder="Add comments about the decision..." rows={3} />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="destructive" onClick={handleReject} disabled={loading}>{loading ? "Processing..." : "Reject"}</Button>
                <Button onClick={handleApprove} disabled={loading}>{loading ? "Processing..." : "Approve"}</Button>
              </div>
            </div>
          )}
          <div className="flex justify-end"><Button variant="outline" onClick={onClose}>Close</Button></div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AbsenceViewModal;
