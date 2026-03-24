
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEmployees } from "@/hooks/useEmployees";
import { useUserRole } from "@/hooks/useUserRole";
import { Upload, File } from "lucide-react";

interface DocumentUploadFormProps { isOpen: boolean; onClose: () => void; onSubmit: (file: File, data: any) => Promise<void>; }

export const DocumentUploadForm = ({ isOpen, onClose, onSubmit }: DocumentUploadFormProps) => {
  const [formData, setFormData] = useState({ name: "", type: "", employee_id: "" });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { employees } = useEmployees();
  const { isAdmin } = useUserRole();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setSelectedFile(file); if (!formData.name) { setFormData(prev => ({ ...prev, name: file.name.replace(/\.[^/.]+$/, "") })); } }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !formData.name || !formData.type) return;
    setLoading(true);
    try { await onSubmit(selectedFile, { ...formData, employee_id: formData.employee_id || null }); handleClose(); }
    catch (error) { console.error('Error submitting document:', error); }
    finally { setLoading(false); }
  };

  const handleClose = () => { onClose(); setFormData({ name: "", type: "", employee_id: "" }); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>File</Label>
            <div className="flex items-center gap-2 w-full">
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 flex-shrink-0">
                <Upload className="h-4 w-4" /><span>Select File</span>
              </Button>
              {selectedFile && <div className="flex items-center gap-2 text-sm text-gray-600 flex-1 min-w-0"><File className="h-4 w-4 flex-shrink-0" /><span className="truncate" title={selectedFile.name}>{selectedFile.name}</span></div>}
            </div>
            <input ref={fileInputRef} type="file" onChange={handleFileSelect} className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx,.xls" required />
          </div>
          <div className="space-y-2"><Label htmlFor="name">Document Name</Label><Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="E.g. Invoice_January" required /></div>
          <div className="space-y-2">
            <Label htmlFor="type">Document Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })} required>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent className="bg-white z-50">
                <SelectItem value="Fatura">Invoice</SelectItem><SelectItem value="Contrato">Contract</SelectItem><SelectItem value="Relatório">Report</SelectItem><SelectItem value="Certificado">Certificate</SelectItem><SelectItem value="Mapa de km">Mileage Map</SelectItem><SelectItem value="Outros">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {isAdmin && (
            <div className="space-y-2">
              <Label htmlFor="employee">Employee (Optional)</Label>
              <Select value={formData.employee_id} onValueChange={(value) => setFormData({ ...formData, employee_id: value })}>
                <SelectTrigger><SelectValue placeholder="Select an employee" /></SelectTrigger>
                <SelectContent className="bg-white z-50 max-h-[200px]">
                  <SelectItem value="none">No employee</SelectItem>
                  {employees.map((employee) => <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
            <Button type="submit" disabled={loading || !selectedFile}>{loading ? "Uploading..." : "Upload"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
