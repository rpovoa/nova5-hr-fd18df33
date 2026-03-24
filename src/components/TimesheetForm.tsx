import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, eachWeekOfInterval, startOfWeek, endOfWeek } from "date-fns";
import { enUS } from "date-fns/locale";
import { Timesheet, TimesheetData } from "@/hooks/useTimesheets";
import { useEmployees } from "@/hooks/useEmployees";
import { useUserRole } from "@/hooks/useUserRole";

interface TimesheetFormProps { open: boolean; onClose: () => void; onSubmit: (data: TimesheetData) => Promise<void>; timesheet?: Timesheet; mode: 'create' | 'edit'; }

export const TimesheetForm = ({ open, onClose, onSubmit, timesheet, mode }: TimesheetFormProps) => {
  const [formData, setFormData] = useState({ month: "", period_type: "day" as "day" | "week" | "month", unit_type: "hours" as "hours" | "days", hours_per_day: 8, notes: "", employee_id: "" });
  const [timesheetEntries, setTimesheetEntries] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const { employees } = useEmployees();
  const { isAdmin } = useUserRole();

  useEffect(() => {
    if (timesheet && mode === 'edit') {
      setFormData({ month: timesheet.month, period_type: timesheet.period_type, unit_type: (timesheet.timesheet_data as any)?.unit_type || "hours", hours_per_day: (timesheet.timesheet_data as any)?.hours_per_day || 8, notes: timesheet.notes || "", employee_id: timesheet.employee_id || "" });
      setTimesheetEntries(timesheet.timesheet_data || {});
    } else {
      const now = new Date();
      setFormData({ month: format(startOfMonth(now), 'yyyy-MM-dd'), period_type: "day", unit_type: "hours", hours_per_day: 8, notes: "", employee_id: "" });
      setTimesheetEntries({});
    }
  }, [timesheet, mode, open]);

  const generateTimeEntries = () => {
    if (!formData.month) return [];
    const monthStart = startOfMonth(new Date(formData.month));
    const monthEnd = endOfMonth(monthStart);
    switch (formData.period_type) {
      case 'day': return eachDayOfInterval({ start: monthStart, end: monthEnd });
      case 'week': return eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });
      case 'month': return [monthStart];
      default: return [];
    }
  };

  const formatPeriodLabel = (date: Date) => {
    switch (formData.period_type) {
      case 'day': return format(date, 'MM/dd/yyyy - EEEE', { locale: enUS });
      case 'week': const weekEnd = endOfWeek(date, { weekStartsOn: 1 }); return `Week ${format(date, 'MM/dd')} - ${format(weekEnd, 'MM/dd')}`;
      case 'month': return format(date, 'MMMM yyyy', { locale: enUS });
      default: return '';
    }
  };

  const getPeriodKey = (date: Date) => {
    switch (formData.period_type) {
      case 'day': return format(date, 'yyyy-MM-dd');
      case 'week': return `week-${format(date, 'yyyy-MM-dd')}`;
      case 'month': return format(date, 'yyyy-MM');
      default: return '';
    }
  };

  const calculateTotal = (): number => { let total = 0; for (const [key, value] of Object.entries(timesheetEntries)) { if (key === 'unit_type' || key === 'hours_per_day') continue; const n = parseFloat(String(value)); if (!isNaN(n)) total += n; } return total; };
  const calculateDaysWorked = (): number => formData.unit_type === 'days' ? calculateTotal() : calculateTotal() / formData.hours_per_day;
  const calculateHoursWorked = (): number => formData.unit_type === 'hours' ? calculateTotal() : calculateTotal() * formData.hours_per_day;
  const getUnitLabel = () => formData.unit_type === 'hours' ? 'hours' : 'days';
  const getMaxValue = () => formData.unit_type === 'days' ? (formData.period_type === 'day' ? 1 : 31) : (formData.period_type === 'day' ? 24 : 744);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ month: formData.month, period_type: formData.period_type, timesheet_data: { ...timesheetEntries, unit_type: formData.unit_type, hours_per_day: formData.hours_per_day }, total_hours: calculateTotal(), notes: formData.notes, employee_id: formData.employee_id });
      onClose();
      setFormData({ month: "", period_type: "day", unit_type: "hours", hours_per_day: 8, notes: "", employee_id: "" });
      setTimesheetEntries({});
    } catch (error) { console.error('Error submitting timesheet:', error); }
    finally { setLoading(false); }
  };

  const timeEntries = generateTimeEntries();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{mode === 'create' ? 'New Timesheet' : 'Edit Timesheet'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2"><Label htmlFor="month">Month</Label><Input id="month" type="month" value={formData.month.substring(0, 7)} onChange={(e) => setFormData({ ...formData, month: `${e.target.value}-01` })} required disabled={mode === 'edit'} /></div>
            <div className="space-y-2">
              <Label htmlFor="period_type">Period Type</Label>
              <Select value={formData.period_type} onValueChange={(value: "day" | "week" | "month") => { setFormData({ ...formData, period_type: value, unit_type: value === 'day' ? 'hours' : formData.unit_type }); setTimesheetEntries({}); }} disabled={mode === 'edit'}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent className="bg-white z-50"><SelectItem value="day">By Day</SelectItem><SelectItem value="week">By Week</SelectItem><SelectItem value="month">Monthly Total</SelectItem></SelectContent>
              </Select>
            </div>
            {formData.period_type !== 'day' && (
              <div className="space-y-2">
                <Label htmlFor="unit_type">Unit</Label>
                <Select value={formData.unit_type} onValueChange={(value: "hours" | "days") => { setFormData({ ...formData, unit_type: value }); setTimesheetEntries({}); }} disabled={mode === 'edit'}>
                  <SelectTrigger><SelectValue placeholder="Select unit" /></SelectTrigger>
                  <SelectContent className="bg-white z-50"><SelectItem value="hours">Hours</SelectItem><SelectItem value="days">Days</SelectItem></SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2"><Label htmlFor="hours_per_day">Hours per Day</Label><Input id="hours_per_day" type="number" step="0.5" min="1" max="24" value={formData.hours_per_day} onChange={(e) => setFormData({ ...formData, hours_per_day: parseFloat(e.target.value) || 8 })} disabled={mode === 'edit'} /></div>
            {isAdmin && (
              <div className="space-y-2">
                <Label htmlFor="employee">Employee</Label>
                <Select value={formData.employee_id} onValueChange={(value) => setFormData({ ...formData, employee_id: value })} required={isAdmin} disabled={mode === 'edit'}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((employee) => <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
          </div>

          {formData.month && (
            <Card>
              <CardHeader><CardTitle>{formData.unit_type === 'hours' ? 'Hours Worked' : 'Days Worked'}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {timeEntries.map((date) => { const key = getPeriodKey(date); return (
                    <div key={key} className="flex items-center justify-between gap-4">
                      <Label className="flex-1">{formatPeriodLabel(date)}</Label>
                      <div className="flex items-center space-x-2">
                        <Input type="number" step={formData.unit_type === 'hours' ? '0.5' : '0.25'} min="0" max={getMaxValue()} placeholder="0" value={timesheetEntries[key] || ""} onChange={(e) => setTimesheetEntries({ ...timesheetEntries, [key]: e.target.value })} className="w-24" />
                        <span className="text-sm text-muted-foreground w-12">{getUnitLabel()}</span>
                      </div>
                    </div>
                  ); })}
                  <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center justify-between font-semibold"><span>Total:</span><span>{calculateTotal().toFixed(formData.unit_type === 'hours' ? 1 : 2)} {getUnitLabel()}</span></div>
                    {formData.unit_type === 'hours' && <div className="flex items-center justify-between text-sm bg-blue-50 p-3 rounded-lg"><span className="text-blue-900 font-medium">Days Worked (calculated):</span><span className="text-blue-900 font-bold">{calculateDaysWorked().toFixed(2)} days</span></div>}
                    {formData.unit_type === 'days' && <div className="flex items-center justify-between text-sm bg-blue-50 p-3 rounded-lg"><span className="text-blue-900 font-medium">Total Hours (calculated):</span><span className="text-blue-900 font-bold">{calculateHoursWorked().toFixed(1)} hours</span></div>}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-2"><Label htmlFor="notes">Notes (Optional)</Label><Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Add notes about the timesheet..." rows={3} /></div>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{mode === 'create' ? 'Create Timesheet' : 'Save Changes'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
