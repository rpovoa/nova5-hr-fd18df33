
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, FileText, Clock, Calendar, Download } from "lucide-react";
import { ResetCredentialsDialog } from "@/components/ResetCredentialsDialog";
import { useEmployees } from "@/hooks/useEmployees";
import { useDocuments } from "@/hooks/useDocuments";
import { useUserRole } from "@/hooks/useUserRole";
import { useTimesheets } from "@/hooks/useTimesheets";
import { useAbsences } from "@/hooks/useAbsences";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getStatusColor, getStatusLabel, getAbsenceTypeLabel, formatDate, calculateDays } from "@/utils/statusHelpers";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEmployee, deleteEmployee } = useEmployees();
  const { documents, loading: documentsLoading, downloadDocument } = useDocuments();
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
              onClick={() => navigate("/colaboradores")}
              className="mt-4"
            >
              Voltar para Colaboradores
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
        <div className="mb-6 flex justify-end">
          <div className="flex space-x-2">
            {isAdmin && (
              <ResetCredentialsDialog
                employeeId={id!}
                employeeName={`${employee.name} ${employee.surname || ''}`}
                currentUsername={employee.username}
              />
            )}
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
            <CardContent className="text-center space-y-3">
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mb-4">
                  <span className="text-3xl font-bold text-white">
                    {employee.name.charAt(0)}{employee.surname ? employee.surname.charAt(0) : ''}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">{employee.name} {employee.surname}</h3>
                <p className="text-gray-600">{employee.role}</p>
                <Badge className="mt-2">
                  {employee.contract_type}
                </Badge>
              </div>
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
              <div><strong>Agregado Familiar:</strong> {employee.dependents !== undefined ? `${employee.dependents} dependente(s)` : '-'}</div>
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
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Documentos ({employeeDocuments.length})
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/documentos")}
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Ver todos →
              </Button>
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
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-gray-500">
                        {formatDate(document.created_at)}
                      </span>
                      {document.file_url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadDocument(document)}
                          className="text-purple-600 hover:text-purple-700"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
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
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Clock className="mr-2 h-5 w-5" />
                Timesheets ({employeeTimesheets.length})
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/timesheet")}
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Ver todos →
              </Button>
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
                          {timesheet.total_hours}{timesheet.timesheet_data?.unit_type === 'days' ? 'd' : 'h'} • {timesheet.period_type}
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
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Ausências ({employeeAbsences.length})
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/ausencias")}
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Ver todos →
              </Button>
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
