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
    document.title = "Admin Dashboard | FIVE";
  }, []);

  return (
    <div className="flex-1 bg-gray-50">
      <Header
        title="Admin Dashboard"
        subtitle="Overview of key platform indicators"
      />
      <main className="p-6 space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Admin Overview
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Quickly track the key platform indicators:
            employees, clients, absences and timesheets.
          </p>
        </header>

        <section
          aria-label="Key indicators"
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
        >
          <button
            type="button"
            onClick={() => navigate("/colaboradores")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="View employees"
          >
            <MetricCard
              title="Employees"
              value={isLoading ? "..." : totalEmployees.toString()}
              trend="Total registered employees"
              color="blue"
              icon={Users}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/clientes")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="View clients"
          >
            <MetricCard
              title="Clients"
              value={isLoading ? "..." : totalClients.toString()}
              trend="Total active clients"
              color="green"
              icon={Briefcase}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/ausencias")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="View pending absences"
          >
            <MetricCard
              title="Pending Absences"
              value={isLoading ? "..." : pendingAbsences.toString()}
              trend="Absence requests awaiting decision"
              color="yellow"
              icon={FileWarning}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/timesheet")}
            className="block w-full text-left bg-transparent border-0 p-0 m-0"
            aria-label="View pending timesheets"
          >
            <MetricCard
              title="Pending Timesheets"
              value={isLoading ? "..." : pendingTimesheets.toString()}
              trend="Timesheets submitted awaiting approval"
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
