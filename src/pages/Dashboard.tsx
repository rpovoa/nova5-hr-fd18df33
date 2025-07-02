
import { useEffect } from "react";  
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { MetricCard } from "@/components/MetricCard";
import { useUserRole } from "@/hooks/useUserRole";
import { Users, FileText, Clock, UserX } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const { isAdmin, isCollaborator, employeeId, loading } = useUserRole();

  // Redirect collaborators to their profile
  useEffect(() => {
    if (!loading && isCollaborator && employeeId) {
      console.log('Redirecting collaborator to profile:', employeeId);
      navigate(`/colaboradores/${employeeId}`, { replace: true });
    }
  }, [isCollaborator, employeeId, loading, navigate]);

  // Show loading while checking role
  if (loading) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Carregando..." />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500">Carregando dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // If collaborator but no employee ID, show error
  if (isCollaborator && !employeeId) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Erro de Configuração" />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500 mb-4">
              Seu perfil de colaborador não foi encontrado. 
              Entre em contato com o administrador.
            </p>
            <p className="text-sm text-gray-400">
              User ID: {JSON.stringify({ userId: 'available' })}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Dashboard" subtitle="Visão geral da plataforma" />
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total de Colaboradores"
            value="12"
            icon={Users}
            trend="+2 este mês"
            color="blue"
          />
          <MetricCard
            title="Documentos"
            value="48"
            icon={FileText}
            trend="+8 este mês"
            color="green"
          />
          <MetricCard
            title="Timesheets Pendentes"
            value="3"
            icon={Clock}
            trend="Para aprovar"
            color="yellow"
          />
          <MetricCard
            title="Ausências"
            value="5"
            icon={UserX}
            trend="Este mês"
            color="red"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Atividade Recente</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">Novo colaborador adicionado</p>
                  <p className="text-sm text-gray-500">João Silva - Desenvolvedor</p>
                </div>
                <span className="text-xs text-gray-400">2h atrás</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">Timesheet aprovado</p>
                  <p className="text-sm text-gray-500">Maria Santos - Janeiro 2025</p>
                </div>
                <span className="text-xs text-gray-400">4h atrás</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">Documento enviado</p>
                  <p className="text-sm text-gray-500">Contrato - Pedro Costa</p>
                </div>
                <span className="text-xs text-gray-400">1d atrás</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Próximas Tarefas</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">Aprovar timesheets</p>
                  <p className="text-sm text-gray-500">3 pendentes</p>
                </div>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
                  Urgente
                </span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">Revisar documentos</p>
                  <p className="text-sm text-gray-500">5 novos documentos</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                  Normal
                </span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">Reunião com equipe</p>
                  <p className="text-sm text-gray-500">Amanhã às 14:00</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                  Agendado
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
