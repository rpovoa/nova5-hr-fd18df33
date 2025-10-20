import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { usePerformance } from "@/hooks/usePerformance";
import { Badge } from "@/components/ui/badge";
import { FileText, Users, ClipboardList } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";

const PerfEvaluations = () => {
  const navigate = useNavigate();
  const { isAdmin } = useUserRole();
  const { useTemplates, useAssignments } = usePerformance();
  const { data: templates, isLoading: loadingTemplates } = useTemplates();
  const { data: assignments, isLoading: loadingAssignments } = useAssignments();

  if (loadingTemplates || loadingAssignments) {
    return <div className="p-8">A carregar...</div>;
  }

  const publishedTemplates = templates?.filter((t: any) => t.status === 'published') || [];
  const myPendingAssignments = assignments?.filter((a: any) => a.status === 'pending') || [];

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">Avaliações de Desempenho</h1>
          <p className="text-muted-foreground mt-2">
            Sistema de avaliação por cliente
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          {isAdmin && (
            <>
              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/perf/templates')}>
                <CardHeader>
                  <FileText className="h-8 w-8 mb-2 text-primary" />
                  <CardTitle>Templates</CardTitle>
                  <CardDescription>Criar e gerir templates de avaliação</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{templates?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">{publishedTemplates.length} publicados</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/perf/assignments')}>
                <CardHeader>
                  <Users className="h-8 w-8 mb-2 text-primary" />
                  <CardTitle>Atribuições</CardTitle>
                  <CardDescription>Atribuir avaliações a colaboradores</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{assignments?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Total de atribuições</p>
                </CardContent>
              </Card>
            </>
          )}

          {!isAdmin && (
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/perf/my-reviews')}>
              <CardHeader>
                <ClipboardList className="h-8 w-8 mb-2 text-primary" />
                <CardTitle>Minhas Avaliações</CardTitle>
                <CardDescription>Preencher avaliações pendentes</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{myPendingAssignments.length}</p>
                <p className="text-sm text-muted-foreground">Pendentes</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Templates Publicados */}
        {isAdmin && publishedTemplates.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Templates Publicados</CardTitle>
              <CardDescription>Templates ativos disponíveis para atribuição</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {publishedTemplates.slice(0, 5).map((template: any) => (
                  <div key={template.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-semibold">{template.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Cliente: {template.clients?.name || 'N/A'}
                      </p>
                    </div>
                    <Badge>Publicado</Badge>
                  </div>
                ))}
              </div>
              {publishedTemplates.length > 5 && (
                <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/perf/templates')}>
                  Ver todos os templates
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Minhas Avaliações Pendentes */}
        {!isAdmin && myPendingAssignments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Minhas Avaliações Pendentes</CardTitle>
              <CardDescription>Avaliações que precisa preencher</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myPendingAssignments.slice(0, 5).map((assignment: any) => (
                  <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-semibold">{assignment.perf_templates?.name || 'Avaliação'}</h3>
                      {assignment.due_at && (
                        <p className="text-sm text-muted-foreground">
                          Data Limite: {new Date(assignment.due_at).toLocaleDateString('pt-PT')}
                        </p>
                      )}
                    </div>
                    <Button onClick={() => navigate(`/perf/review/${assignment.id}`)}>
                      Preencher
                    </Button>
                  </div>
                ))}
              </div>
              {myPendingAssignments.length > 5 && (
                <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/perf/my-reviews')}>
                  Ver todas as avaliações
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PerfEvaluations;
