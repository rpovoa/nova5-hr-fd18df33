import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, eachWeekOfInterval, startOfWeek, endOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Timesheet, TimesheetData } from "@/hooks/useTimesheets";
import { useEmployees } from "@/hooks/useEmployees";
import { useUserRole } from "@/hooks/useUserRole";

interface TimesheetFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: TimesheetData) => Promise<void>;
  timesheet?: Timesheet;
  mode: 'create' | 'edit';
}

export const TimesheetForm = ({ open, onClose, onSubmit, timesheet, mode }: TimesheetFormProps) => {
  const [formData, setFormData] = useState({
    month: "",
    period_type: "day" as "day" | "week" | "month",
    unit_type: "hours" as "hours" | "days",
    hours_per_day: 8,
    notes: "",
    employee_id: "",
  });
  const [timesheetEntries, setTimesheetEntries] = useState<any>({});
  const [loading, setLoading] = useState(false);
  
  const { employees } = useEmployees();
  const { isAdmin } = useUserRole();

  useEffect(() => {
    if (timesheet && mode === 'edit') {
      setFormData({
        month: timesheet.month,
        period_type: timesheet.period_type,
        unit_type: (timesheet.timesheet_data as any)?.unit_type || "hours",
        hours_per_day: (timesheet.timesheet_data as any)?.hours_per_day || 8,
        notes: timesheet.notes || "",
        employee_id: timesheet.employee_id || "",
      });
      setTimesheetEntries(timesheet.timesheet_data || {});
    } else {
      // Default to current month for new timesheets
      const now = new Date();
      const monthString = format(startOfMonth(now), 'yyyy-MM-dd');
      setFormData({
        month: monthString,
        period_type: "day",
        unit_type: "hours",
        hours_per_day: 8,
        notes: "",
        employee_id: "",
      });
      setTimesheetEntries({});
    }
  }, [timesheet, mode, open]);

  const generateTimeEntries = () => {
    if (!formData.month) return [];

    const monthStart = startOfMonth(new Date(formData.month));
    const monthEnd = endOfMonth(monthStart);

    switch (formData.period_type) {
      case 'day':
        return eachDayOfInterval({ start: monthStart, end: monthEnd });
      case 'week':
        return eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });
      case 'month':
        return [monthStart];
      default:
        return [];
    }
  };

  const formatPeriodLabel = (date: Date) => {
    switch (formData.period_type) {
      case 'day':
        return format(date, 'dd/MM/yyyy - EEEE', { locale: ptBR });
      case 'week':
        const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
        return `Semana ${format(date, 'dd/MM')} - ${format(weekEnd, 'dd/MM')}`;
      case 'month':
        return format(date, 'MMMM yyyy', { locale: ptBR });
      default:
        return '';
    }
  };

  const getPeriodKey = (date: Date) => {
    switch (formData.period_type) {
      case 'day':
        return format(date, 'yyyy-MM-dd');
      case 'week':
        return `week-${format(date, 'yyyy-MM-dd')}`;
      case 'month':
        return format(date, 'yyyy-MM');
      default:
        return '';
    }
  };

  const calculateTotal = (): number => {
    let total = 0;
    for (const [key, value] of Object.entries(timesheetEntries)) {
      // Skip metadata fields
      if (key === 'unit_type' || key === 'hours_per_day') continue;
      
      const numericValue = parseFloat(String(value));
      if (!isNaN(numericValue)) {
        total += numericValue;
      }
    }
    return total;
  };

  const calculateDaysWorked = (): number => {
    if (formData.unit_type === 'days') {
      return calculateTotal();
    }
    return calculateTotal() / formData.hours_per_day;
  };

  const calculateHoursWorked = (): number => {
    if (formData.unit_type === 'hours') {
      return calculateTotal();
    }
    return calculateTotal() * formData.hours_per_day;
  };

  const getUnitLabel = () => {
    return formData.unit_type === 'hours' ? 'horas' : 'dias';
  };

  const getMaxValue = () => {
    if (formData.unit_type === 'days') {
      return formData.period_type === 'day' ? 1 : 31;
    }
    return formData.period_type === 'day' ? 24 : 744; // 24h per day or 31*24 for month
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const total = calculateTotal();
      
      await onSubmit({
        month: formData.month,
        period_type: formData.period_type,
        timesheet_data: { 
          ...timesheetEntries, 
          unit_type: formData.unit_type,
          hours_per_day: formData.hours_per_day
        },
        total_hours: total,
        notes: formData.notes,
        employee_id: formData.employee_id,
      });

      onClose();
      setFormData({ month: "", period_type: "day", unit_type: "hours", hours_per_day: 8, notes: "", employee_id: "" });
      setTimesheetEntries({});
    } catch (error) {
      console.error('Error submitting timesheet:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeEntries = generateTimeEntries();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Nova Timesheet' : 'Editar Timesheet'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="month">Mês</Label>
              <Input
                id="month"
                type="month"
                value={formData.month.substring(0, 7)}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  month: `${e.target.value}-01`
                })}
                required
                disabled={mode === 'edit'}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="period_type">Tipo de Período</Label>
              <Select
                value={formData.period_type}
                onValueChange={(value: "day" | "week" | "month") => {
                  setFormData({ 
                    ...formData, 
                    period_type: value,
                    // Force hours when selecting "day" period
                    unit_type: value === 'day' ? 'hours' : formData.unit_type
                  });
                  setTimesheetEntries({});
                }}
                disabled={mode === 'edit'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  <SelectItem value="day">Por Dia</SelectItem>
                  <SelectItem value="week">Por Semana</SelectItem>
                  <SelectItem value="month">Total do Mês</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.period_type !== 'day' && (
              <div className="space-y-2">
                <Label htmlFor="unit_type">Unidade</Label>
                <Select
                  value={formData.unit_type}
                  onValueChange={(value: "hours" | "days") => {
                    setFormData({ ...formData, unit_type: value });
                    setTimesheetEntries({});
                  }}
                  disabled={mode === 'edit'}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent className="bg-white z-50">
                    <SelectItem value="hours">Horas</SelectItem>
                    <SelectItem value="days">Dias</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="hours_per_day">Horas por Dia</Label>
              <Input
                id="hours_per_day"
                type="number"
                step="0.5"
                min="1"
                max="24"
                value={formData.hours_per_day}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  hours_per_day: parseFloat(e.target.value) || 8
                })}
                disabled={mode === 'edit'}
              />
            </div>

            {isAdmin && (
              <div className="space-y-2">
                <Label htmlFor="employee">Funcionário</Label>
                <Select
                  value={formData.employee_id}
                  onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
                  required={isAdmin}
                  disabled={mode === 'edit'}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o funcionário" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {formData.month && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {formData.unit_type === 'hours' ? 'Horas Trabalhadas' : 'Dias Trabalhados'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {timeEntries.map((date) => {
                    const key = getPeriodKey(date);
                    return (
                      <div key={key} className="flex items-center justify-between gap-4">
                        <Label className="flex-1">
                          {formatPeriodLabel(date)}
                        </Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            step={formData.unit_type === 'hours' ? '0.5' : '0.25'}
                            min="0"
                            max={getMaxValue()}
                            placeholder="0"
                            value={timesheetEntries[key] || ""}
                            onChange={(e) => setTimesheetEntries({
                              ...timesheetEntries,
                              [key]: e.target.value
                            })}
                            className="w-24"
                          />
                          <span className="text-sm text-muted-foreground w-12">
                            {getUnitLabel()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  
                  <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center justify-between font-semibold">
                      <span>Total:</span>
                      <span>{calculateTotal().toFixed(formData.unit_type === 'hours' ? 1 : 2)} {getUnitLabel()}</span>
                    </div>
                    
                    {formData.unit_type === 'hours' && (
                      <div className="flex items-center justify-between text-sm bg-blue-50 p-3 rounded-lg">
                        <span className="text-blue-900 font-medium">Dias Trabalhados (calculado):</span>
                        <span className="text-blue-900 font-bold">
                          {calculateDaysWorked().toFixed(2)} dias
                        </span>
                      </div>
                    )}
                    
                    {formData.unit_type === 'days' && (
                      <div className="flex items-center justify-between text-sm bg-blue-50 p-3 rounded-lg">
                        <span className="text-blue-900 font-medium">Total de Horas (calculado):</span>
                        <span className="text-blue-900 font-bold">
                          {calculateHoursWorked().toFixed(1)} horas
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Observações (Opcional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Adicione observações sobre a timesheet..."
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {mode === 'create' ? 'Criar Timesheet' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};