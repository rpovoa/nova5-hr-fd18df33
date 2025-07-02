import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { useEmployees } from "@/hooks/useEmployees";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEmployee, deleteEmployee } = useEmployees();
  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployee = async () => {
      if (id) {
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
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate("/colaboradores")}
            className="flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Colaboradores
          </Button>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/colaboradores/${id}/edit`)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Button>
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
      </div>
    </div>
  );
};

export default EmployeeProfile;