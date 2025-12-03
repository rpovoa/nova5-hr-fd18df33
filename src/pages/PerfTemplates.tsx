import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePerformance } from "@/hooks/usePerformance";
import { useClients } from "@/hooks/useClients";
import { Plus, Trash2, PlusCircle, Check } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import { Badge } from "@/components/ui/badge";

interface Question {
  id: string;
  text: string;
  weight: number;
  required: boolean;
}

interface Section {
  id: string;
  title: string;
  weight: number;
  questions: Question[];
}

const PerfTemplates = () => {
  const { useTemplates, createTemplate, publishTemplate } = usePerformance();
  const { data: templates, isLoading } = useTemplates();
  const { clients } = useClients();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    client_id: '',
    scale: { min: 1, max: 5 },
    sections: [] as Section[],
  });
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTemplates = (templates || []).filter((template: any) => {
    if (statusFilter !== 'all' && template.status !== statusFilter) return false;

    const search = searchTerm.trim().toLowerCase();
    if (!search) return true;

    const name = (template.name || '').toLowerCase();
    const clientName = (template.clients?.name || '').toLowerCase();

    return name.includes(search) || clientName.includes(search);
  });

  const addSection = () => {
    const newSection: Section = {
      id: `section-${Date.now()}`,
      title: '',
      weight: 0,
      questions: [],
    };
    setFormData({ ...formData, sections: [...formData.sections, newSection] });
  };

  const removeSection = (sectionId: string) => {
    setFormData({
      ...formData,
      sections: formData.sections.filter((s) => s.id !== sectionId),
    });
  };

  const updateSection = (sectionId: string, updates: Partial<Section>) => {
    setFormData({
      ...formData,
      sections: formData.sections.map((s) =>
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    });
  };

  const addQuestion = (sectionId: string) => {
    const newQuestion: Question = {
      id: `question-${Date.now()}`,
      text: '',
      weight: 1,
      required: true,
    };
    setFormData({
      ...formData,
      sections: formData.sections.map((s) =>
        s.id === sectionId
          ? { ...s, questions: [...s.questions, newQuestion] }
          : s
      ),
    });
  };

  const removeQuestion = (sectionId: string, questionId: string) => {
    setFormData({
      ...formData,
      sections: formData.sections.map((s) =>
        s.id === sectionId
          ? { ...s, questions: s.questions.filter((q) => q.id !== questionId) }
          : s
      ),
    });
  };

  const updateQuestion = (
    sectionId: string,
    questionId: string,
    updates: Partial<Question>
  ) => {
    setFormData({
      ...formData,
      sections: formData.sections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              questions: s.questions.map((q) =>
                q.id === questionId ? { ...q, ...updates } : q
              ),
            }
          : s
      ),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTemplate.mutateAsync(formData);
    setOpen(false);
    setFormData({ name: '', client_id: '', scale: { min: 1, max: 5 }, sections: [] });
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
              <h1 className="text-4xl font-bold text-foreground">Templates de Avaliação</h1>
              <p className="text-muted-foreground mt-2">
                Gerir templates com secções e perguntas
              </p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Template
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Criar Template de Avaliação</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="name">Nome do Template</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Avaliação Anual 2025"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="client">Cliente</Label>
                    <Select
                      value={formData.client_id}
                      onValueChange={(value) => setFormData({ ...formData, client_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients?.map((client: any) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="scale-min">Escala Mínima</Label>
                      <Input
                        id="scale-min"
                        type="number"
                        value={formData.scale.min}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            scale: { ...formData.scale, min: parseInt(e.target.value) },
                          })
                        }
                        min={1}
                        max={5}
                      />
                    </div>
                    <div>
                      <Label htmlFor="scale-max">Escala Máxima</Label>
                      <Input
                        id="scale-max"
                        type="number"
                        value={formData.scale.max}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            scale: { ...formData.scale, max: parseInt(e.target.value) },
                          })
                        }
                        min={1}
                        max={10}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <Label>Secções</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addSection}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Adicionar Secção
                      </Button>
                    </div>

                    {formData.sections.map((section, sIdx) => (
                      <Card key={section.id} className="mb-4">
                        <CardHeader>
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1 space-y-2">
                              <Input
                                placeholder="Título da secção"
                                value={section.title}
                                onChange={(e) =>
                                  updateSection(section.id, { title: e.target.value })
                                }
                                required
                              />
                              <div className="flex items-center gap-2">
                                <Label htmlFor={`weight-${section.id}`} className="text-sm">
                                  Peso (%):
                                </Label>
                                <Input
                                  id={`weight-${section.id}`}
                                  type="number"
                                  value={section.weight}
                                  onChange={(e) =>
                                    updateSection(section.id, {
                                      weight: parseInt(e.target.value) || 0,
                                    })
                                  }
                                  min={0}
                                  max={100}
                                  className="w-20"
                                  required
                                />
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeSection(section.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <Label className="text-sm">Perguntas</Label>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => addQuestion(section.id)}
                              >
                                <Plus className="mr-2 h-3 w-3" />
                                Adicionar Pergunta
                              </Button>
                            </div>

                            {section.questions.map((question) => (
                              <div
                                key={question.id}
                                className="flex gap-2 items-start border rounded p-3"
                              >
                                <div className="flex-1 space-y-2">
                                  <Textarea
                                    placeholder="Texto da pergunta"
                                    value={question.text}
                                    onChange={(e) =>
                                      updateQuestion(section.id, question.id, {
                                        text: e.target.value,
                                      })
                                    }
                                    required
                                    rows={2}
                                  />
                                  <div className="flex items-center gap-2">
                                    <Label htmlFor={`q-weight-${question.id}`} className="text-xs">
                                      Peso:
                                    </Label>
                                    <Input
                                      id={`q-weight-${question.id}`}
                                      type="number"
                                      value={question.weight}
                                      onChange={(e) =>
                                        updateQuestion(section.id, question.id, {
                                          weight: parseFloat(e.target.value) || 1,
                                        })
                                      }
                                      min={0}
                                      step={0.1}
                                      className="w-20"
                                    />
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeQuestion(section.id, question.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Button type="submit" className="w-full" disabled={createTemplate.isPending}>
                    Criar Template
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('all')}
              >
                Todos
              </Button>
              <Button
                type="button"
                variant={statusFilter === 'draft' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('draft')}
              >
                Rascunhos
              </Button>
              <Button
                type="button"
                variant={statusFilter === 'published' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('published')}
              >
                Publicados
              </Button>
            </div>
            <div className="w-full md:w-64">
              <Input
                placeholder="Procurar por nome ou cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4">
            {filteredTemplates.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  Nenhum template encontrado com os filtros atuais.
                </CardContent>
              </Card>
            ) : (
              filteredTemplates.map((template: any) => (
                <Card key={template.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-3">
                          {template.name}
                          <Badge variant="outline">
                            Escala {template.scale.min}-{template.scale.max}
                          </Badge>
                          <Badge variant={template.status === 'published' ? 'default' : 'secondary'}>
                            {template.status === 'published' ? 'Publicado' : 'Rascunho'}
                          </Badge>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Cliente: {template.clients?.name || 'N/A'}
                        </p>
                      </div>
                      {template.status === 'draft' && (
                        <Button
                          size="sm"
                          onClick={() => publishTemplate.mutate(template.id)}
                          disabled={publishTemplate.isPending}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Publicar
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">
                          Secções ({template.sections?.length || 0})
                        </p>
                        {template.sections?.map((section: any, idx: number) => (
                          <div key={idx} className="ml-4 mb-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{section.title}</span>
                              <Badge variant="secondary">{section.weight}%</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground ml-4">
                              {section.questions?.length || 0} pergunta(s)
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </RoleProtectedRoute>
  );
};

export default PerfTemplates;
