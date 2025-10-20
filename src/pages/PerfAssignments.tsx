import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { usePerformance } from "@/hooks/usePerformance";
import { useEmployees } from "@/hooks/useEmployees";
import { Badge } from "@/components/ui/badge";
import { Plus, Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import { Input } from "@/components/ui/input";

const PerfAssignments = () => {
  const { useCycles, useAssignments, createAssignments } = usePerformance();
  const { data: cycles } = useCycles();
  const { employees } = useEmployees();
  
  const [selectedCycle, setSelectedCycle] = useState("");
  const { data: assignments, isLoading } = useAssignments(selectedCycle);
  
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    cycle_id: '',
    evaluated_ids: [] as string[],
    include_self: true,
    include_manager: false,
    evaluator_id: '',
    due_at: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      cycle_id: formData.cycle_id,
      evaluated_ids: formData.evaluated_ids,
      include_self: formData.include_self,
      include_manager: formData.include_manager,
      evaluator_id: formData.include_manager ? formData.evaluator_id : null,
      due_at: formData.due_at ? new Date(formData.due_at).toISOString() : null,
    };
    
    await createAssignments.mutateAsync(payload);
    setOpen(false);
    setFormData({
      cycle_id: '',
      evaluated_ids: [],
      include_self: true,
      include_manager: false,
      evaluator_id: '',
      due_at: '',
    });
  };

  const activeCycles = cycles?.filter((c: any) => c.status === 'active' || c.status === 'draft') || [];

  if (isLoading && selectedCycle) {
    return <div className="p-8">A carregar...</div>;
  }

  return (
    <RoleProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Atribuições de Avaliação</h1>
              <p className="text-muted-foreground mt-2">
                Atribuir avaliações a colaboradores
              </p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Atribuição
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Criar Atribuições de Avaliação</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="cycle">Ciclo</Label>
                    <Select
                      value={formData.cycle_id}
                      onValueChange={(value) => setFormData({ ...formData, cycle_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar ciclo" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeCycles.map((c: any) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Colaboradores a Avaliar</Label>
                    <div className="border rounded-md p-4 space-y-2 max-h-48 overflow-y-auto">
                      {employees?.map((emp: any) => (
                        <div key={emp.id} className="flex items-center space-x-2">
                          <Checkbox
                            checked={formData.evaluated_ids.includes(emp.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData({
                                  ...formData,
                                  evaluated_ids: [...formData.evaluated_ids, emp.id],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  evaluated_ids: formData.evaluated_ids.filter((id) => id !== emp.id),
                                });
                              }
                            }}
                          />
                          <label className="text-sm">{emp.name}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={formData.include_self}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, include_self: checked as boolean })
                      }
                    />
                    <Label>Incluir autoavaliação</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={formData.include_manager}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, include_manager: checked as boolean })
                      }
                    />
                    <Label>Incluir avaliador designado</Label>
                  </div>

                  {formData.include_manager && (
                    <div>
                      <Label htmlFor="evaluator">Avaliador</Label>
                      <Select
                        value={formData.evaluator_id}
                        onValueChange={(value) => setFormData({ ...formData, evaluator_id: value })}
                        required={formData.include_manager}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar avaliador" />
                        </SelectTrigger>
                        <SelectContent>
                          {employees?.map((emp: any) => (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="due_at">Data Limite (opcional)</Label>
                    <Input
                      id="due_at"
                      type="date"
                      value={formData.due_at}
                      onChange={(e) => setFormData({ ...formData, due_at: e.target.value })}
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={createAssignments.isPending}>
                    Criar Atribuições
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="mb-6">
            <Label htmlFor="filter-cycle">Filtrar por Ciclo</Label>
            <Select value={selectedCycle} onValueChange={setSelectedCycle}>
              <SelectTrigger className="max-w-md">
                <SelectValue placeholder="Selecionar ciclo" />
              </SelectTrigger>
              <SelectContent>
                {cycles?.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedCycle && assignments && (
            <div className="space-y-4">
              {assignments.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>Nenhuma atribuição encontrada para este ciclo.</p>
                  </CardContent>
                </Card>
              ) : (
                assignments.map((assignment: any) => (
                  <Card key={assignment.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">
                            {assignment.kind === 'self' ? 'Autoavaliação' : 'Avaliação Designada'}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            Avaliado: {assignment.evaluated?.name || 'N/A'}
                          </p>
                          {assignment.kind === 'designated' && (
                            <p className="text-sm text-muted-foreground">
                              Avaliador: {assignment.evaluator?.name || 'N/A'}
                            </p>
                          )}
                          {assignment.due_at && (
                            <p className="text-sm text-muted-foreground">
                              Data Limite: {new Date(assignment.due_at).toLocaleDateString('pt-PT')}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant={assignment.status === 'submitted' ? 'default' : 'outline'}
                        >
                          {assignment.status === 'pending' ? 'Pendente' : 'Submetida'}
                        </Badge>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </RoleProtectedRoute>
  );
};

export default PerfAssignments;
