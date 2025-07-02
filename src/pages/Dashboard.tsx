
import { Header } from "@/components/Header";
import { MetricCard } from "@/components/MetricCard";
import { Eye, Edit, Trash2, Download } from "lucide-react";
import { useEmployees } from "@/hooks/useEmployees";
import { useClients } from "@/hooks/useClients";
import { useDocuments } from "@/hooks/useDocuments";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const { employees, loading: employeesLoading } = useEmployees();
  const { clients, loading: clientsLoading } = useClients();
  const { documents, loading: documentsLoading } = useDocuments();

  // Get the first 4 employees for display
  const displayEmployees = employees.slice(0, 4);
  
  // Get the first 4 documents for display
  const displayDocuments = documents.slice(0, 4);

  const timesheets = [
    { name: "Fatura_Abril", month: "Abril", employee: "João Moura", time: "09:27 AM", status: "Aprovado" },
    { name: "Contrato", month: "Abril", employee: "Filipa Macedo", time: "10:15 AM", status: "Por aprovar" },
    { name: "Fatura Abril", month: "Abril", employee: "Julio Abreu", time: "10:24 AM", status: "Rejeitado" },
    { name: "Fatura", month: "Abril", employee: "Ana David", time: "09:10 AM", status: "Aprovado" }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Olá Rodrigo 👋" subtitle="Bom dia" />
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Colaboradores ativos"
            value={employeesLoading ? "..." : employees.length.toString()}
            change="+2%"
            changeType="increase"
            subtitle="Update: July 14, 2023"
          />
          <MetricCard
            title="Clientes ativos"
            value={clientsLoading ? "..." : clients.length.toString()}
            change="+5%"
            changeType="increase"
            subtitle="Update: July 24, 2023"
          />
          <MetricCard
            title="Documentos"
            value={documentsLoading ? "..." : documents.length.toString()}
            change="+1%"
            changeType="increase"
            subtitle="Update: July 13, 2023"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Colaboradores</h3>
              <button 
                onClick={() => navigate('/colaboradores')}
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Ver todos
              </button>
            </div>
            <div className="p-6">
              {employeesLoading ? (
                <div className="text-center text-gray-500">Carregando...</div>
              ) : displayEmployees.length === 0 ? (
                <div className="text-center text-gray-500">Nenhum colaborador encontrado</div>
              ) : (
                <div className="space-y-4">
                  {displayEmployees.map((employee) => (
                    <div key={employee.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img
                          src={employee.avatar_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                          alt={employee.name}
                          className="h-10 w-10 rounded-full"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{employee.name}</p>
                          <p className="text-sm text-gray-500">{employee.role}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">{employee.client || 'N/A'}</p>
                        <p className="text-sm text-gray-500">{formatDate(employee.created_at)}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        employee.contract_type === 'Contrato' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {employee.contract_type}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Documentos</h3>
                <button 
                  onClick={() => navigate('/documentos')}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  Ver todos
                </button>
              </div>
              <div className="p-6">
                {documentsLoading ? (
                  <div className="text-center text-gray-500">Carregando...</div>
                ) : displayDocuments.length === 0 ? (
                  <div className="text-center text-gray-500">Nenhum documento encontrado</div>
                ) : (
                  <div className="space-y-3">
                    {displayDocuments.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between py-2">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 rounded">
                            📄
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{doc.name}</p>
                            <p className="text-sm text-gray-500">{doc.type}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-900">{doc.employee?.name || 'N/A'}</p>
                          <p className="text-sm text-gray-500">{formatDateTime(doc.created_at)}</p>
                        </div>
                        <button className="p-1 text-gray-400 hover:text-gray-600">
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Timesheets</h3>
                <button className="text-sm text-purple-600 hover:text-purple-700">Ver todos</button>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {timesheets.map((timesheet, index) => (
                    <div key={index} className="flex items-center justify-between py-2">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded">
                          📊
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{timesheet.name}</p>
                          <p className="text-sm text-gray-500">{timesheet.month}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">{timesheet.employee}</p>
                        <p className="text-sm text-gray-500">{timesheet.time}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        timesheet.status === 'Aprovado' 
                          ? 'bg-green-100 text-green-800' 
                          : timesheet.status === 'Rejeitado'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {timesheet.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
