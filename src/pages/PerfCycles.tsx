import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePerformance } from "@/hooks/usePerformance";
import { Badge } from "@/components/ui/badge";
import { Play, Square, Plus } from "lucide-react";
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
import RoleProtectedRoute from "@/components/RoleProtectedRoute";

const PerfCycles = () => {
  const { useCycles, useTemplates, createCycle, publishCycle, closeCycle } = usePerformance();
  const { data: cycles, isLoading } = useCycles();
  const { data: templates } = useTemplates();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    period_start: '',
    period_end: '',
    template_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCycle.mutateAsync(formData);
    setOpen(false);
    setFormData({ name: '', period_start: '', period_end: '', template_id: '' });
  };

  if (isLoading) {
    return <div className="p-8">A carregar...</div>;
  }

  return (
    <RoleProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Ciclos de Avaliação</h1>
              <p className="text-muted-foreground mt-2">
                Gerir ciclos de avaliação de desempenho
              </p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Ciclo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Criar Ciclo de Avaliação</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nome do Ciclo</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="template">Template</Label>
                    <Select
                      value={formData.template_id}
                      onValueChange={(value) => setFormData({ ...formData, template_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar template" />
                      </SelectTrigger>
                      <SelectContent>
                        {templates?.map((t: any) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="start">Data Início</Label>
                      <Input
                        id="start"
                        type="date"
                        value={formData.period_start}
                        onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="end">Data Fim</Label>
                      <Input
                        id="end"
                        type="date"
                        value={formData.period_end}
                        onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full">
                    Criar Ciclo
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {cycles?.map((cycle: any) => (
              <Card key={cycle.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{cycle.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {new Date(cycle.period_start).toLocaleDateString('pt-PT')} -{' '}
                        {new Date(cycle.period_end).toLocaleDateString('pt-PT')}
                      </p>
                      {cycle.perf_templates && (
                        <p className="text-sm text-muted-foreground">
                          Template: {cycle.perf_templates.name}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 items-center">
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
                      {cycle.status === 'draft' && (
                        <Button
                          size="sm"
                          onClick={() => publishCycle.mutate(cycle.id)}
                          disabled={publishCycle.isPending}
                        >
                          <Play className="mr-2 h-4 w-4" />
                          Publicar
                        </Button>
                      )}
                      {cycle.status === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => closeCycle.mutate(cycle.id)}
                          disabled={closeCycle.isPending}
                        >
                          <Square className="mr-2 h-4 w-4" />
                          Encerrar
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={`/perf/assignments?cycleId=${cycle.id}`}>Ver Atribuições</a>
                    </Button>
                    {cycle.status === 'closed' && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={`/perf/reports?cycleId=${cycle.id}`}>Ver Relatório</a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </RoleProtectedRoute>
  );
};

export default PerfCycles;
