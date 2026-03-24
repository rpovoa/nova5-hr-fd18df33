
import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { TimesheetForm } from "@/components/TimesheetForm";
import { TimesheetViewModal } from "@/components/TimesheetViewModal";
import { useTimesheets } from "@/hooks/useTimesheets";
import { useUserRole } from "@/hooks/useUserRole";
import { useEmployees } from "@/hooks/useEmployees";
import { format, startOfMonth, isSameMonth, parseISO, subMonths } from "date-fns";
import { enUS } from "date-fns/locale";
import { MoreHorizontal, Plus, Eye, Edit, Check, X, Trash2, Calendar, User, CalendarDays, Users, CheckSquare, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

const TimeSheet = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState(null);
  const [viewingTimesheet, setViewingTimesheet] = useState(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [openMonths, setOpenMonths] = useState<string[]>([]);
  const [openEmployees, setOpenEmployees] = useState<string[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'by-month' | 'by-employee'>('by-month');
  const [selectedTimesheets, setSelectedTimesheets] = useState<Set<string>>(new Set());
  
  const { timesheets, loading, createTimesheet, updateTimesheet, submitTimesheet, approveTimesheet, rejectTimesheet, deleteTimesheet } = useTimesheets();
  const { employees } = useEmployees();
  const { isAdmin } = useUserRole();
  const { toast } = useToast();

  const monthsToShow = useMemo(() => { const months: Date[] = []; for (let i = 0; i < 6; i++) { months.push(subMonths(new Date(), i)); } return months; }, []);

  const filteredEmployees = useMemo(() => {
    if (selectedEmployee === 'all') return employees;
    return employees.filter(emp => emp.id === selectedEmployee);
  }, [employees, selectedEmployee]);

  const monthlyData = useMemo(() => {
    return monthsToShow.map(monthDate => {
      const monthKey = format(monthDate, 'yyyy-MM');
      const employeeStatuses = filteredEmployees.map(employee => {
        const timesheet = timesheets.find(ts => ts.employee_id === employee.id && isSameMonth(new Date(ts.month), monthDate));
        return { employee, timesheet, status: timesheet ? timesheet.status : 'not_submitted' };
      });
      return { monthDate, monthKey, employeeStatuses };
    });
  }, [monthsToShow, filteredEmployees, timesheets]);

  const toggleMonth = (monthKey: string) => { setOpenMonths(prev => prev.includes(monthKey) ? prev.filter(m => m !== monthKey) : [...prev, monthKey]); };
  const toggleEmployee = (employeeId: string) => { setOpenEmployees(prev => prev.includes(employeeId) ? prev.filter(e => e !== employeeId) : [...prev, employeeId]); };

  const employeeData = useMemo(() => {
    return filteredEmployees.map(employee => {
      const employeeTimesheets = timesheets.filter(ts => ts.employee_id === employee.id).sort((a, b) => new Date(b.month).getTime() - new Date(a.month).getTime());
      return { employee, timesheets: employeeTimesheets, pendingCount: employeeTimesheets.filter(ts => ts.status === 'submitted').length, approvedCount: employeeTimesheets.filter(ts => ts.status === 'approved').length };
    });
  }, [filteredEmployees, timesheets]);

  const toggleTimesheetSelection = (timesheetId: string) => { setSelectedTimesheets(prev => { const newSet = new Set(prev); if (newSet.has(timesheetId)) newSet.delete(timesheetId); else newSet.add(timesheetId); return newSet; }); };

  const handleBulkApprove = async () => { await Promise.all(Array.from(selectedTimesheets).map(id => approveTimesheet(id))); setSelectedTimesheets(new Set()); };
  const handleBulkReject = async () => { await Promise.all(Array.from(selectedTimesheets).map(id => rejectTimesheet(id))); setSelectedTimesheets(new Set()); };

  const handleExportToExcel = () => {
    try {
      const timesheetsToExport = selectedEmployee === 'all' ? timesheets : timesheets.filter(ts => ts.employee_id === selectedEmployee);
      if (timesheetsToExport.length === 0) { toast({ title: "No timesheets to export", description: "No timesheets available with the selected filters.", variant: "destructive" }); return; }

      const headers = ['Employee', 'Email', 'Month', 'Period Type', 'Unit', 'Total', 'Status', 'Created', 'Notes', 'Admin Comments'];
      const rows = timesheetsToExport.map(ts => {
        const employee = employees.find(e => e.id === ts.employee_id);
        const unitType = ts.timesheet_data?.unit_type || 'hours';
        return [employee?.name || 'N/A', employee?.email || 'N/A', format(new Date(ts.month), 'MMMM yyyy', { locale: enUS }), getPeriodTypeLabel(ts.period_type), unitType === 'hours' ? 'Hours' : 'Days', `${ts.total_hours}`, getStatusLabel(ts.status), format(new Date(ts.created_at), 'MM/dd/yyyy HH:mm'), ts.notes || '', ts.admin_comments || ''];
      });

      const csvContent = [headers.join(','), ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.setAttribute('href', URL.createObjectURL(blob));
      link.setAttribute('download', selectedEmployee === 'all' ? `timesheets_all_${format(new Date(), 'yyyy-MM-dd')}.csv` : `timesheets_${employees.find(e => e.id === selectedEmployee)?.name}_${format(new Date(), 'yyyy-MM-dd')}.csv`);
      link.style.visibility = 'hidden'; document.body.appendChild(link); link.click(); document.body.removeChild(link);
      toast({ title: "Export complete", description: `${timesheetsToExport.length} timesheet(s) exported successfully.` });
    } catch (error) { console.error('Error exporting timesheets:', error); toast({ title: "Export error", description: "An error occurred while exporting timesheets.", variant: "destructive" }); }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'rejected': return 'bg-red-100 text-red-800 hover:bg-red-100';
      case 'submitted': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
      case 'draft': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      case 'not_submitted': return 'bg-orange-100 text-orange-800 hover:bg-orange-100';
      default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) { case 'approved': return 'Approved'; case 'rejected': return 'Rejected'; case 'submitted': return 'Pending Approval'; case 'draft': return 'Draft'; case 'not_submitted': return 'Not Submitted'; default: return status; }
  };

  const getPeriodTypeLabel = (type: string) => {
    switch (type) { case 'day': return 'Daily'; case 'week': return 'Weekly'; case 'month': return 'Monthly'; default: return type; }
  };

  const getTimesheetUnit = (timesheet: any) => (timesheet.timesheet_data?.unit_type || 'hours') === 'hours' ? 'h' : 'd';

  const handleCreateTimesheet = () => { setEditingTimesheet(null); setFormMode('create'); setIsFormOpen(true); };
  const handleEditTimesheet = (timesheet: any) => { setEditingTimesheet(timesheet); setFormMode('edit'); setIsFormOpen(true); };
  const handleViewTimesheet = (timesheet: any) => { setViewingTimesheet(timesheet); setIsViewModalOpen(true); };
  const handleFormSubmit = async (data: any) => { if (formMode === 'create') await createTimesheet(data); else if (editingTimesheet) await updateTimesheet(editingTimesheet.id, data); };
  const canEditTimesheet = (timesheet: any) => isAdmin ? true : timesheet.status === 'draft' || timesheet.status === 'rejected';

  const renderAdminView = () => (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h3 className="text-2xl font-bold">Timesheet Management</h3>
        <div className="flex items-center gap-3 flex-wrap">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'by-month' | 'by-employee')}>
            <TabsList>
              <TabsTrigger value="by-month" className="gap-2"><CalendarDays className="w-4 h-4" />By Month</TabsTrigger>
              <TabsTrigger value="by-employee" className="gap-2"><Users className="w-4 h-4" />By Employee</TabsTrigger>
            </TabsList>
          </Tabs>
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="w-[220px]"><SelectValue placeholder="Filter by employee" /></SelectTrigger>
            <SelectContent className="bg-white z-50">
              <SelectItem value="all">All employees</SelectItem>
              {employees.map(emp => <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExportToExcel} className="gap-2"><Download className="w-4 h-4" />Export Excel</Button>
          {selectedTimesheets.size > 0 && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700">{selectedTimesheets.size} selected</Badge>
              <Button size="sm" variant="default" onClick={handleBulkApprove}><Check className="w-4 h-4 mr-1" />Approve</Button>
              <Button size="sm" variant="destructive" onClick={handleBulkReject}><X className="w-4 h-4 mr-1" />Reject</Button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <Card><CardContent className="p-8 text-center">Loading timesheets...</CardContent></Card>
      ) : viewMode === 'by-month' ? (
        <div className="space-y-3">
          {monthlyData.map(({ monthDate, monthKey, employeeStatuses }) => {
            const isOpen = openMonths.includes(monthKey);
            const notSubmittedCount = employeeStatuses.filter(es => es.status === 'not_submitted').length;
            const submittedCount = employeeStatuses.filter(es => es.status === 'submitted').length;
            const approvedCount = employeeStatuses.filter(es => es.status === 'approved').length;

            return (
              <Collapsible key={monthKey} open={isOpen} onOpenChange={() => toggleMonth(monthKey)}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardHeader className="hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Calendar className="w-5 h-5 text-primary" />
                          <CardTitle className="text-xl capitalize">{format(monthDate, 'MMMM yyyy', { locale: enUS })}</CardTitle>
                        </div>
                        <div className="flex items-center gap-3">
                          {notSubmittedCount > 0 && <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">{notSubmittedCount} not submitted</Badge>}
                          {submittedCount > 0 && <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{submittedCount} pending approval</Badge>}
                          {approvedCount > 0 && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{approvedCount} approved</Badge>}
                        </div>
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        {employeeStatuses.map(({ employee, timesheet, status }) => (
                          <div key={employee.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-3 flex-1">
                              {timesheet && timesheet.status === 'submitted' && <Checkbox checked={selectedTimesheets.has(timesheet.id)} onCheckedChange={() => toggleTimesheetSelection(timesheet.id)} />}
                              <User className="w-4 h-4 text-muted-foreground" /><span className="font-medium">{employee.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              {timesheet && <span className="text-sm text-muted-foreground">{timesheet.total_hours}{getTimesheetUnit(timesheet)}</span>}
                              <Badge className={getStatusColor(status)}>{getStatusLabel(status)}</Badge>
                              {timesheet ? (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleViewTimesheet(timesheet)}><Eye className="w-4 h-4 mr-2" />View</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleEditTimesheet(timesheet)}><Edit className="w-4 h-4 mr-2" />Edit</DropdownMenuItem>
                                    {timesheet.status === 'submitted' && (<><DropdownMenuItem onClick={() => approveTimesheet(timesheet.id)}><Check className="w-4 h-4 mr-2" />Approve</DropdownMenuItem><DropdownMenuItem onClick={() => rejectTimesheet(timesheet.id)}><X className="w-4 h-4 mr-2" />Reject</DropdownMenuItem></>)}
                                    <DropdownMenuItem onClick={() => deleteTimesheet(timesheet.id)} className="text-destructive"><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              ) : <Button variant="ghost" size="sm" disabled><MoreHorizontal className="w-4 h-4" /></Button>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {employeeData.map(({ employee, timesheets: empTimesheets, pendingCount, approvedCount }) => {
            const isOpen = openEmployees.includes(employee.id);
            return (
              <Collapsible key={employee.id} open={isOpen} onOpenChange={() => toggleEmployee(employee.id)}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardHeader className="hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3"><User className="w-5 h-5 text-primary" /><CardTitle className="text-xl">{employee.name}</CardTitle></div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">{empTimesheets.length} timesheets</Badge>
                          {pendingCount > 0 && <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{pendingCount} pending</Badge>}
                          {approvedCount > 0 && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{approvedCount} approved</Badge>}
                        </div>
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        {empTimesheets.length > 0 ? empTimesheets.map((timesheet) => (
                          <div key={timesheet.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-3 flex-1">
                              {timesheet.status === 'submitted' && <Checkbox checked={selectedTimesheets.has(timesheet.id)} onCheckedChange={() => toggleTimesheetSelection(timesheet.id)} />}
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">{format(new Date(timesheet.month), 'MMMM yyyy', { locale: enUS })}</span>
                              <span className="text-sm text-muted-foreground">({getPeriodTypeLabel(timesheet.period_type)})</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm text-muted-foreground">{timesheet.total_hours}{getTimesheetUnit(timesheet)}</span>
                              <Badge className={getStatusColor(timesheet.status)}>{getStatusLabel(timesheet.status)}</Badge>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleViewTimesheet(timesheet)}><Eye className="w-4 h-4 mr-2" />View</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleEditTimesheet(timesheet)}><Edit className="w-4 h-4 mr-2" />Edit</DropdownMenuItem>
                                  {timesheet.status === 'submitted' && (<><DropdownMenuItem onClick={() => approveTimesheet(timesheet.id)}><Check className="w-4 h-4 mr-2" />Approve</DropdownMenuItem><DropdownMenuItem onClick={() => rejectTimesheet(timesheet.id)}><X className="w-4 h-4 mr-2" />Reject</DropdownMenuItem></>)}
                                  <DropdownMenuItem onClick={() => deleteTimesheet(timesheet.id)} className="text-destructive"><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        )) : <p className="text-center py-4 text-muted-foreground">No timesheets found</p>}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderCollaboratorView = () => (
    <div className="p-6">
      <div className="bg-card rounded-lg border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">My Timesheets</h3>
            <Button onClick={handleCreateTimesheet}><Plus className="w-4 h-4 mr-2" />New Timesheet</Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead><TableHead>Type</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead><TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8">Loading timesheets...</TableCell></TableRow>
              ) : timesheets.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8">No timesheets found</TableCell></TableRow>
              ) : timesheets.map((timesheet) => (
                <TableRow key={timesheet.id}>
                  <TableCell>{format(new Date(timesheet.month), 'MMMM yyyy', { locale: enUS })}</TableCell>
                  <TableCell>{getPeriodTypeLabel(timesheet.period_type)}</TableCell>
                  <TableCell>{timesheet.total_hours}{getTimesheetUnit(timesheet)}</TableCell>
                  <TableCell><Badge className={getStatusColor(timesheet.status)}>{getStatusLabel(timesheet.status)}</Badge></TableCell>
                  <TableCell>{format(new Date(timesheet.created_at), 'MM/dd/yyyy HH:mm')}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewTimesheet(timesheet)}><Eye className="w-4 h-4 mr-2" />View</DropdownMenuItem>
                        {canEditTimesheet(timesheet) && <DropdownMenuItem onClick={() => handleEditTimesheet(timesheet)}><Edit className="w-4 h-4 mr-2" />Edit</DropdownMenuItem>}
                        {(timesheet.status === 'draft' || timesheet.status === 'rejected') && (
                          <DropdownMenuItem onClick={() => submitTimesheet(timesheet.id)}><Check className="w-4 h-4 mr-2" />{timesheet.status === 'rejected' ? 'Resubmit for Approval' : 'Submit for Approval'}</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 bg-background">
      <Header title="Timesheets" />
      {isAdmin ? renderAdminView() : renderCollaboratorView()}
      <TimesheetForm open={isFormOpen} onClose={() => setIsFormOpen(false)} onSubmit={handleFormSubmit} timesheet={editingTimesheet} mode={formMode} />
      <TimesheetViewModal timesheet={viewingTimesheet} open={isViewModalOpen} onClose={() => { setIsViewModalOpen(false); setViewingTimesheet(null); }} onApprove={approveTimesheet} onReject={rejectTimesheet} />
    </div>
  );
};

export default TimeSheet;
