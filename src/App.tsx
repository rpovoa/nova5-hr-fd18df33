
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import Login from "@/pages/Login";
import SetupSuperAdmin from "@/pages/SetupSuperAdmin";
import Colaboradores from "@/pages/Colaboradores";
import CreateEmployee from "@/pages/CreateEmployee";
import EmployeeProfile from "@/pages/EmployeeProfile";
import Clientes from "@/pages/Clientes";
import CreateClient from "@/pages/CreateClient";
import ClientProfile from "@/pages/ClientProfile";
import EditClient from "@/pages/EditClient";
import Documentos from "@/pages/Documentos";
import TimeSheet from "@/pages/TimeSheet";
import Ausencias from "@/pages/Ausencias";
import EditEmployee from "@/pages/EditEmployee";
import Configuracoes from "@/pages/Configuracoes";
import Performance from "@/pages/PerfEvaluations";
import PerfTemplates from "@/pages/PerfTemplates";
import PerfAssignments from "@/pages/PerfAssignments";
import MyReviews from "@/pages/MyReviews";
import ReviewForm from "@/pages/ReviewForm";
import NotFound from "./pages/NotFound";
import PlatformUsers from "@/pages/PlatformUsers";
import AdminDashboard from "@/pages/AdminDashboard";

const queryClient = new QueryClient();

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const publicPaths = ["/login", "/setup-super-admin"];
  const isPublicPage = publicPaths.includes(location.pathname);

  console.log('AppLayout - isPublicPage:', isPublicPage, 'pathname:', location.pathname);

  if (isPublicPage) {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </ProtectedRoute>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppLayout>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/setup-super-admin" element={<SetupSuperAdmin />} />

              {/* Landing and collaborator redirect logic handled inside Colaboradores page */}
              <Route path="/" element={<Colaboradores />} />
              <Route path="/colaboradores" element={<Colaboradores />} />

              {/* Admin-only: gestão de colaboradores */}
              <Route
                path="/colaboradores/new"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <CreateEmployee />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/colaboradores/:id/edit"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <EditEmployee />
                  </RoleProtectedRoute>
                }
              />

              {/* Perfil do colaborador: admin vê todos, colaborador só vê o seu (controlado na página) */}
              <Route path="/colaboradores/:id" element={<EmployeeProfile />} />

              {/* Admin-only: gestão de clientes */}
              <Route
                path="/clientes"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <Clientes />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/clientes/new"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <CreateClient />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/clientes/:id"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <ClientProfile />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/clientes/:id/edit"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <EditClient />
                  </RoleProtectedRoute>
                }
              />

              {/* Admin-only: utilizadores de plataforma */}
              <Route
                path="/utilizadores"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <PlatformUsers />
                  </RoleProtectedRoute>
                }
              />

              {/* Admin-only: dashboard */}
              <Route
                path="/admin"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </RoleProtectedRoute>
                }
              />

              {/* Partilhado: cada página já aplica RLS para restringir dados (documents, timesheets, ausências) */}
              <Route path="/documentos" element={<Documentos />} />
              <Route path="/timesheet" element={<TimeSheet />} />
              <Route path="/ausencias" element={<Ausencias />} />

              {/* Desempenho: visão geral e reviews para colaboradores; gestão avançada só admin */}
              <Route path="/perf" element={<Performance />} />
              <Route
                path="/perf/templates"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <PerfTemplates />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/perf/assignments"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <PerfAssignments />
                  </RoleProtectedRoute>
                }
              />
              <Route path="/perf/my-reviews" element={<MyReviews />} />
              <Route path="/perf/review/:assignmentId" element={<ReviewForm />} />

              {/* Admin-only: configurações da plataforma */}
              <Route
                path="/configuracoes"
                element={
                  <RoleProtectedRoute requiredRole="admin">
                    <Configuracoes />
                  </RoleProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
