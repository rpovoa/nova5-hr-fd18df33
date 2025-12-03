import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Briefcase, FileWarning, ClockAlert } from "lucide-react";
import { Header } from "@/components/Header";
import { MetricCard } from "@/components/MetricCard";
import { useEmployees } from "@/hooks/useEmployees";
import { useClients } from "@/hooks/useClients";
import { useAbsences } from "@/hooks/useAbsences";
import { useTimesheets } from "@/hooks/useTimesheets";

const AdminDashboard = () => {
  const { employees, loading: loadingEmployees } = useEmployees();
  const { clients, loading: loadingClients } = useClients();
  const { absences, loading: loadingAbsences } = useAbsences();
  const { timesheets, loading: loadingTimesheets } = useTimesheets();
  const navigate = useNavigate();

  const totalEmployees = employees.length;
  const totalClients = clients.length;
  const pendingAbsences = absences.filter((a) => a.status === "submitted").length;
  const pendingTimesheets = timesheets.filter((t) => t.status === "submitted").length;

  const isLoading =
    loadingEmployees || loadingClients || loadingAbsences || loadingTimesheets;

  useEffect(() => {
    document.title = "Dashboard Administrador | FIVE";
  }, []);

  return (
    <div className="flex-1 bg-gray-50">
      <Header
        title="Dashboard do administrador"
        subtitle="Visão geral dos principais indicadores da plataforma"
      />
      <main className="p-6 space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Visão geral do administrador
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Acompanhe rapidamente os principais indicadores da plataforma:
            colaboradores, clientes, ausências e timesheets.
          </p>
        </header>

        <section
          aria-label="Indicadores principais"
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
        >
          <button
            type="button"
            onClick={() => navigate("/colaboradores")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="Ver colaboradores"
          >
            <MetricCard
              title="Colaboradores"
              value={isLoading ? "..." : totalEmployees.toString()}
              trend="Total de colaboradores registados"
              color="blue"
              icon={Users}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/clientes")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="Ver clientes"
          >
            <MetricCard
              title="Clientes"
              value={isLoading ? "..." : totalClients.toString()}
              trend="Total de clientes activos"
              color="green"
              icon={Briefcase}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/ausencias")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="Ver ausências pendentes"
          >
            <MetricCard
              title="Ausências pendentes"
              value={isLoading ? "..." : pendingAbsences.toString()}
              trend="Pedidos de ausência a aguardar decisão"
              color="yellow"
              icon={FileWarning}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/timesheet")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="Ver timesheets pendentes"
          >
            <MetricCard
              title="Timesheets pendentes"
              value={isLoading ? "..." : pendingTimesheets.toString()}
              trend="Timesheets submetidas a aguardar aprovação"
              color="red"
              icon={ClockAlert}
            />
          </button>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
