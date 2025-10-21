
import { Header } from "@/components/Header";
import { Plus, Filter, Eye, Edit, Trash2, Key } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEmployees } from "@/hooks/useEmployees";
import { useUserRole } from "@/hooks/useUserRole";
import { useState, useEffect } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TemporaryPasswordViewer } from "@/components/TemporaryPasswordViewer";

const Colaboradores = () => {
  const navigate = useNavigate();
  const { employees, loading, deleteEmployee } = useEmployees();
  const { isAdmin, isCollaborator, employeeId } = useUserRole();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showTempPassword, setShowTempPassword] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  // Redirect collaborators to their own profile
  useEffect(() => {
    if (isCollaborator && employeeId) {
      navigate(`/colaboradores/${employeeId}`, { replace: true });
    }
  }, [isCollaborator, employeeId, navigate]);

  const handleDelete = async (id: string) => {
    await deleteEmployee(id);
    setDeleteId(null);
  };

  const handleViewTempPassword = (employee: any) => {
    setSelectedEmployee(employee);
    setShowTempPassword(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  const getStatusBadge = (status: string) => {
    const isConfirmed = status === 'confirmado';
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
        isConfirmed 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {isConfirmed ? 'Confirmado' : 'Não Confirmado'}
      </span>
    );
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header 
        title={isAdmin ? "Colaboradores" : "Meu Perfil"} 
        subtitle={isAdmin ? "Todas as informações" : "Informações pessoais"}
      />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar"
                  className="pl-4 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {isAdmin && (
                <>
                  <button className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Filter className="mr-2 h-4 w-4" />
                    Filtros
                  </button>
                  <button 
                    onClick={() => navigate('/colaboradores/new')}
                    className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add novo colaborador
                  </button>
                </>
              )}
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cargo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo de Contrato</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Carregando...
                    </td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Nenhum funcionário encontrado
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            src={employee.avatar_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                            alt={employee.name}
                            className="h-10 w-10 rounded-full mr-3"
                          />
                          <span className="font-medium text-gray-900">{employee.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.role}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.client || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge((employee as any).registration_status || 'confirmado')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          employee.contract_type === 'Contrato' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {employee.contract_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Link 
                            to={`/colaboradores/${employee.id}`}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link 
                            to={`/colaboradores/${employee.id}/edit`}
                            className="text-gray-400 hover:text-green-600 transition-colors"
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          {isAdmin && (employee as any).registration_status === 'não confirmado' && (employee as any).temporary_password && (
                            <button 
                              onClick={() => handleViewTempPassword(employee)}
                              className="text-gray-400 hover:text-orange-600 transition-colors"
                              title="Ver senha temporária"
                            >
                              <Key className="h-4 w-4" />
                            </button>
                          )}
                          {isAdmin && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <button 
                                  className="text-gray-400 hover:text-red-600 transition-colors"
                                  title="Excluir"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza de que deseja excluir o funcionário {employee.name}? Esta ação não pode ser desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(employee.id)}>
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              Total de {employees.length} funcionários
            </div>
          </div>
        </div>
      </div>

      {/* Temporary Password Dialog */}
      <Dialog open={showTempPassword} onOpenChange={setShowTempPassword}>
        <DialogContent className="max-w-md p-0 border-0 bg-transparent shadow-none">
          <div className="flex flex-col items-center space-y-4">
            {selectedEmployee && (
              <TemporaryPasswordViewer
                temporaryPassword={selectedEmployee.temporary_password}
                collaboratorName={`${selectedEmployee.name} ${selectedEmployee.surname || ''}`.trim()}
                email={selectedEmployee.email}
              />
            )}
            <Button 
              onClick={() => setShowTempPassword(false)} 
              variant="outline" 
              className="w-full max-w-xs"
            >
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Colaboradores;
