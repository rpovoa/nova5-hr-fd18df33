
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, FileText, Clock, Calendar } from "lucide-react";
import { useEmployees } from "@/hooks/useEmployees";
import { useDocuments } from "@/hooks/useDocuments";
import { useUserRole } from "@/hooks/useUserRole";
import { useTimesheets } from "@/hooks/useTimesheets";
import { useAbsences } from "@/hooks/useAbsences";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEmployee, deleteEmployee } = useEmployees();
  const { documents, loading: documentsLoading } = useDocuments();
  const { isAdmin, employeeId } = useUserRole();
  const { timesheets: allTimesheets, loading: timesheetsLoading } = useTimesheets();
  const { absences: allAbsences, loading: absencesLoading } = useAbsences();
  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Redirect collaborator to their own profile if they're trying to access someone else's
  useEffect(() => {
    if (!isAdmin && employeeId && id && id !== employeeId) {
      navigate(`/colaboradores/${employeeId}`, { replace: true });
      return;
    }
    
    // If collaborator and no specific ID, redirect to their profile
    if (!isAdmin && employeeId && (!id || id === 'null')) {
      navigate(`/colaboradores/${employeeId}`, { replace: true });
      return;
    }
  }, [isAdmin, employeeId, id, navigate]);

  // Check if current user can edit this employee
  const canEdit = isAdmin || (employeeId && id === employeeId);
  const canDelete = isAdmin;

  // Filter documents, timesheets and absences for this employee
  const employeeDocuments = documents.filter(doc => doc.employee_id === id);
  const employeeTimesheets = allTimesheets.filter(timesheet => timesheet.employee_id === id);
  const employeeAbsences = allAbsences.filter(absence => absence.employee_id === id);


  useEffect(() => {
    const fetchEmployee = async () => {
      if (id && id !== 'null') {
        const { data } = await getEmployee(id);
        setEmployee(data);
      }
      setLoading(false);
    };

    fetchEmployee();
  }, [id]);

  const handleDelete = async () => {
    if (id) {
      await deleteEmployee(id);
      navigate("/colaboradores");
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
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

  const getAbsenceTypeLabel = (type: string) => {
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

  if (loading) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Carregando..." />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500">Carregando informações do colaborador...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Colaborador não encontrado" />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500">Colaborador não encontrado</p>
            <Button
              onClick={() => navigate(isAdmin ? "/colaboradores" : "/")}
              className="mt-4"
            >
              {isAdmin ? "Voltar para Colaboradores" : "Voltar ao Dashboard"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50">
      <Header title={`${employee.name} ${employee.surname || ''}`} subtitle="Perfil do Colaborador" />
      
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate(isAdmin ? "/colaboradores" : "/")}
            className="flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {isAdmin ? "Voltar para Colaboradores" : "Voltar ao Dashboard"}
          </Button>
          
          <div className="flex space-x-2">
            {canEdit && (
              <Button
                variant="outline"
                onClick={() => navigate(`/colaboradores/${id}/edit`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Button>
            )}
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Excluir
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza de que deseja excluir o colaborador {employee.name}? Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>
                      Excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <img
                src={employee.avatar_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                alt={employee.name}
                className="w-24 h-24 rounded-full mx-auto mb-4"
              />
              <h3 className="text-lg font-semibold">{employee.name} {employee.surname}</h3>
              <p className="text-gray-600">{employee.role}</p>
              <Badge className="mt-2">
                {employee.contract_type}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div><strong>Email:</strong> {employee.email}</div>
              <div><strong>Telemóvel:</strong> {employee.mobile_phone || '-'}</div>
              <div><strong>Data de Nascimento:</strong> {formatDate(employee.birth_day)}</div>
              <div><strong>Género:</strong> {employee.gender || '-'}</div>
              <div><strong>Estado Civil:</strong> {employee.marital_status || '-'}</div>
              <div><strong>Nacionalidade:</strong> {employee.nationality || '-'}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações Profissionais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div><strong>Cargo:</strong> {employee.role}</div>
              <div><strong>Cliente:</strong> {employee.client || '-'}</div>
              <div><strong>Data de Início:</strong> {formatDate(employee.start_date)}</div>
              <div><strong>Taxa/Salário:</strong> {employee.rate ? `€${employee.rate}` : '-'}</div>
              <div><strong>Tipo de Contrato:</strong> {employee.contract_type}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Endereço</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div><strong>Rua:</strong> {employee.street || '-'}</div>
              <div><strong>Número:</strong> {employee.street_number || '-'}</div>
              <div><strong>Cidade:</strong> {employee.city || '-'}</div>
              <div><strong>País:</strong> {employee.country || '-'}</div>
              <div><strong>Código Postal:</strong> {employee.zip_code || '-'}</div>
            </div>
          </CardContent>
        </Card>

        {/* Documents Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Documentos ({employeeDocuments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {documentsLoading ? (
              <p className="text-gray-500">Carregando documentos...</p>
            ) : employeeDocuments.length === 0 ? (
              <p className="text-gray-500">Nenhum documento encontrado</p>
            ) : (
              <div className="space-y-3">
                {employeeDocuments.map((document) => (
                  <div key={document.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="p-2 bg-blue-100 rounded mr-3">
                        <FileText className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{document.name}</p>
                        <p className="text-sm text-gray-500">{document.type}</p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(document.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timesheets Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5" />
              Timesheets ({employeeTimesheets.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {timesheetsLoading ? (
              <p className="text-gray-500">Carregando timesheets...</p>
            ) : employeeTimesheets.length === 0 ? (
              <p className="text-gray-500">Nenhum timesheet encontrado</p>
            ) : (
              <div className="space-y-3">
                {employeeTimesheets.map((timesheet) => (
                  <div key={timesheet.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="p-2 bg-green-100 rounded mr-3">
                        <Clock className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Timesheet {timesheet.month}</p>
                        <p className="text-sm text-gray-500">
                          {timesheet.total_hours}h • {timesheet.period_type}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={getStatusColor(timesheet.status)}>
                        {getStatusLabel(timesheet.status)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {formatDate(timesheet.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Absences Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              Ausências ({employeeAbsences.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {absencesLoading ? (
              <p className="text-gray-500">Carregando ausências...</p>
            ) : employeeAbsences.length === 0 ? (
              <p className="text-gray-500">Nenhuma ausência encontrada</p>
            ) : (
              <div className="space-y-3">
                {employeeAbsences.map((absence) => (
                  <div key={absence.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="p-2 bg-orange-100 rounded mr-3">
                        <Calendar className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium">{getAbsenceTypeLabel(absence.type)}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(absence.start_date)} - {formatDate(absence.end_date)} ({calculateDays(absence.start_date, absence.end_date)} dias)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={getStatusColor(absence.status)}>
                        {getStatusLabel(absence.status)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeProfile;
