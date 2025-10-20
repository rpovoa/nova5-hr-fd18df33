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
  const { useTemplates, useAssignments, createAssignments } = usePerformance();
  const { data: templates } = useTemplates();
  const { employees } = useEmployees();
  
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const { data: assignments, isLoading } = useAssignments(selectedTemplate);
  
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    template_id: '',
    employee_ids: [] as string[],
    due_at: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      template_id: formData.template_id,
      employee_ids: formData.employee_ids,
      due_at: formData.due_at ? new Date(formData.due_at).toISOString() : null,
    };
    
    await createAssignments.mutateAsync(payload);
    setOpen(false);
    setFormData({
      template_id: '',
      employee_ids: [],
      due_at: '',
    });
  };

  const publishedTemplates = templates?.filter((t: any) => t.status === 'published') || [];

  if (isLoading && selectedTemplate) {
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
                    <Label htmlFor="template">Template</Label>
                    <Select
                      value={formData.template_id}
                      onValueChange={(value) => setFormData({ ...formData, template_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar template publicado" />
                      </SelectTrigger>
                      <SelectContent>
                        {publishedTemplates.map((t: any) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name} - {t.clients?.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Funcionários</Label>
                    <div className="border rounded-md p-4 space-y-2 max-h-48 overflow-y-auto">
                      {employees?.map((emp: any) => (
                        <div key={emp.id} className="flex items-center space-x-2">
                          <Checkbox
                            checked={formData.employee_ids.includes(emp.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData({
                                  ...formData,
                                  employee_ids: [...formData.employee_ids, emp.id],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  employee_ids: formData.employee_ids.filter((id) => id !== emp.id),
                                });
                              }
                            }}
                          />
                          <label className="text-sm">{emp.name}</label>
                        </div>
                      ))}
                    </div>
                  </div>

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
            <Label htmlFor="filter-template">Filtrar por Template</Label>
            <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
              <SelectTrigger className="max-w-md">
                <SelectValue placeholder="Selecionar template" />
              </SelectTrigger>
              <SelectContent>
                {publishedTemplates.map((t: any) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedTemplate && assignments && (
            <div className="space-y-4">
              {assignments.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>Nenhuma atribuição encontrada para este template.</p>
                  </CardContent>
                </Card>
              ) : (
                assignments.map((assignment: any) => (
                  <Card key={assignment.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">
                            Avaliação
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            Funcionário: {assignment.employee?.name || 'N/A'}
                          </p>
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
