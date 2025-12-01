
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEmployees } from "@/hooks/useEmployees";
import { Document } from "@/hooks/useDocuments";

interface DocumentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  document?: Document | null;
  title: string;
}

export const DocumentForm = ({ isOpen, onClose, onSubmit, document, title }: DocumentFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    employee_id: "",
  });
  const [loading, setLoading] = useState(false);
  const { employees } = useEmployees();

  useEffect(() => {
    if (document) {
      setFormData({
        name: document.name || "",
        type: document.type || "",
        employee_id: document.employee_id || "",
      });
    } else {
      setFormData({
        name: "",
        type: "",
        employee_id: "",
      });
    }
  }, [document, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.type) return;

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        employee_id: formData.employee_id || null,
      });
      onClose();
      setFormData({ name: "", type: "", employee_id: "" });
    } catch (error) {
      console.error('Error submitting document:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Documento</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Fatura_Janeiro"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Documento</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50">
                <SelectItem value="Fatura">Fatura</SelectItem>
                <SelectItem value="Contrato">Contrato</SelectItem>
                <SelectItem value="Relatório">Relatório</SelectItem>
                <SelectItem value="Certificado">Certificado</SelectItem>
                <SelectItem value="Mapa de km">Mapa de km</SelectItem>
                <SelectItem value="Outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="employee">Colaborador (Opcional)</Label>
            <Select
              value={formData.employee_id}
              onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um colaborador" />
              </SelectTrigger>
              <SelectContent className="bg-white z-50 max-h-[200px]">
                <SelectItem value="none">Nenhum colaborador</SelectItem>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={employee.id}>
                    {employee.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
