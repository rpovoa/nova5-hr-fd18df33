import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUserRole } from "@/hooks/useUserRole";
import { usePerformance } from "@/hooks/usePerformance";
import { Link } from "react-router-dom";
import { ClipboardList, FileText, Target, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const Performance = () => {
  const { isAdmin } = useUserRole();
  const { useCycles, useAssignments } = usePerformance();
  const { data: cycles, isLoading: cyclesLoading } = useCycles();
  const { data: assignments, isLoading: assignmentsLoading } = useAssignments();

  const myAssignments = assignments?.filter((a: any) => a.status === 'pending') || [];
  const activeCycles = cycles?.filter((c: any) => c.status === 'active') || [];

  if (cyclesLoading || assignmentsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">A carregar...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">Avaliação de Desempenho</h1>
          <p className="text-muted-foreground mt-2">
            Gerir ciclos de avaliação e acompanhar o desempenho
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {!isAdmin && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Minhas Avaliações</CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{myAssignments.length}</div>
                <p className="text-xs text-muted-foreground">pendentes</p>
                <Link to="/perf/my-reviews">
                  <Button variant="link" className="p-0 h-auto mt-2">
                    Ver todas
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {isAdmin && (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Ciclos Ativos</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activeCycles.length}</div>
                  <Link to="/perf/cycles">
                    <Button variant="link" className="p-0 h-auto mt-2">
                      Gerir ciclos
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Templates</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{cycles?.length || 0}</div>
                  <Link to="/perf/templates">
                    <Button variant="link" className="p-0 h-auto mt-2">
                      Ver templates
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Atribuições</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <Link to="/perf/assignments">
                    <Button variant="link" className="p-0 h-auto mt-2">
                      Gerir atribuições
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Ciclos Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              {cycles?.slice(0, 5).map((cycle: any) => (
                <div
                  key={cycle.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium">{cycle.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(cycle.period_start).toLocaleDateString('pt-PT')} -{' '}
                      {new Date(cycle.period_end).toLocaleDateString('pt-PT')}
                    </p>
                  </div>
                  <Badge
                    variant={
                      cycle.status === 'active'
                        ? 'default'
                        : cycle.status === 'closed'
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {cycle.status}
                  </Badge>
                </div>
              ))}
              {(!cycles || cycles.length === 0) && (
                <p className="text-muted-foreground text-center py-8">
                  Nenhum ciclo criado ainda
                </p>
              )}
            </CardContent>
          </Card>

          {!isAdmin && (
            <Card>
              <CardHeader>
                <CardTitle>Minhas Avaliações Pendentes</CardTitle>
              </CardHeader>
              <CardContent>
                {myAssignments.slice(0, 5).map((assignment: any) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between py-3 border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium">{assignment.perf_cycles?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {assignment.kind === 'self' ? 'Autoavaliação' : 'Avaliação designada'}
                      </p>
                    </div>
                    <Link to={`/perf/review/${assignment.id}`}>
                      <Button size="sm">Preencher</Button>
                    </Link>
                  </div>
                ))}
                {myAssignments.length === 0 && (
                  <p className="text-muted-foreground text-center py-8">
                    Sem avaliações pendentes
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Performance;
