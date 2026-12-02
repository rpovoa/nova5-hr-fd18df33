import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAbsences, AbsenceData } from "@/hooks/useAbsences";
import { useEmployees } from "@/hooks/useEmployees";
import { useUserRole } from "@/hooks/useUserRole";
import { getAbsenceDateValidationError } from "@/utils/absenceDates";

interface AbsenceFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
}

const AbsenceForm = ({ onSubmit, onCancel }: AbsenceFormProps) => {
  const { createAbsence } = useAbsences();
  const { employees } = useEmployees();
  const { isAdmin } = useUserRole();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<AbsenceData & { employee_id?: string }>({
    type: 'vacation', start_date: '', end_date: '', reason: '', employee_id: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dateValidationError = getAbsenceDateValidationError(formData.start_date, formData.end_date);
    if (dateValidationError) {
      alert(dateValidationError);
      return;
    }
    setLoading(true);
    try {
      await createAbsence(formData);
      setFormData({ type: 'vacation', start_date: '', end_date: '', reason: '', employee_id: '' });
      onSubmit?.();
    } catch (error) {
      console.error('Error creating absence:', error);
    } finally {
      setLoading(false);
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

  return (
    <Card>
      <CardHeader><CardTitle>New Absence</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdmin && (
            <div>
              <Label htmlFor="employee_id">Employee *</Label>
              <Select value={formData.employee_id} onValueChange={(value) => setFormData({ ...formData, employee_id: value })} required>
                <SelectTrigger><SelectValue placeholder="Select an employee" /></SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>{employee.name} {employee.surname}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <Label htmlFor="type">Absence Type *</Label>
            <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })} required>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="vacation">{getTypeLabel('vacation')}</SelectItem>
                <SelectItem value="sick_leave">{getTypeLabel('sick_leave')}</SelectItem>
                <SelectItem value="personal">{getTypeLabel('personal')}</SelectItem>
                <SelectItem value="maternity">{getTypeLabel('maternity')}</SelectItem>
                <SelectItem value="paternity">{getTypeLabel('paternity')}</SelectItem>
                <SelectItem value="other">{getTypeLabel('other')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date *</Label>
              <Input id="start_date" type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} required />
            </div>
            <div>
              <Label htmlFor="end_date">End Date *</Label>
              <Input id="end_date" type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} required />
            </div>
          </div>
          <div>
            <Label htmlFor="reason">Reason</Label>
            <Textarea id="reason" value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} placeholder="Reason for absence (optional)" rows={3} />
          </div>
          <div className="flex justify-end space-x-2">
            {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Create Absence"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AbsenceForm;
