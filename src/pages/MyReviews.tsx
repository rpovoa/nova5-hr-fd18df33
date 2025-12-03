import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePerformance } from "@/hooks/usePerformance";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, Edit } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MyReviews = () => {
  const { useAssignments } = usePerformance();
  const { data: assignments, isLoading } = useAssignments();
  const navigate = useNavigate();

  const pendingAssignments = assignments?.filter((a: any) => a.status === 'pending') || [];
  const submittedAssignments = assignments?.filter((a: any) => a.status === 'submitted') || [];
  const today = new Date();

  if (isLoading) {
    return <div className="p-8">A carregar...</div>;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">As Minhas Avaliações</h1>
          <p className="text-muted-foreground mt-2">
            Preencher e submeter avaliações de desempenho
          </p>
        </div>

        <div className="space-y-8">
          {/* Pending Reviews */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-6 w-6" />
              Pendentes ({pendingAssignments.length})
            </h2>
            <div className="grid gap-4">
              {pendingAssignments.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    Não há avaliações pendentes.
                  </CardContent>
                </Card>
              ) : (
                pendingAssignments.map((assignment: any) => {
                  const isOverdue =
                    assignment.due_at && new Date(assignment.due_at) < today;

                  return (
                    <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              {assignment.perf_templates?.name || 'Avaliação'}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">
                              Avaliação de Desempenho
                            </p>
                            {assignment.due_at && (
                              <p
                                className={`text-sm mt-1 ${
                                  isOverdue
                                    ? 'text-destructive font-semibold'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                Data Limite:{' '}
                                {new Date(assignment.due_at).toLocaleDateString('pt-PT')}
                              </p>
                            )}
                          </div>
                          <Badge variant={isOverdue ? 'destructive' : 'outline'}>
                            {isOverdue ? 'Atrasada' : 'Pendente'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Button
                          onClick={() => navigate(`/perf/review/${assignment.id}`)}
                          className="w-full"
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Preencher Avaliação
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>

          {/* Submitted Reviews */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="h-6 w-6" />
              Submetidas ({submittedAssignments.length})
            </h2>
            <div className="grid gap-4">
              {submittedAssignments.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    Nenhuma avaliação submetida ainda.
                  </CardContent>
                </Card>
              ) : (
                submittedAssignments.map((assignment: any) => (
                  <Card key={assignment.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">
                            {assignment.perf_templates?.name || 'Avaliação'}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            Avaliação de Desempenho
                          </p>
                        </div>
                        <Badge>Submetida</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/perf/review/${assignment.id}`)}
                        className="w-full"
                      >
                        Ver Avaliação
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyReviews;
