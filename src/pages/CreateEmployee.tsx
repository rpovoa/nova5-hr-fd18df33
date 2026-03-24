import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useEmployees } from "@/hooks/useEmployees";
import { useClients } from "@/hooks/useClients";
import { CollaboratorCredentials } from "@/components/CollaboratorCredentials";
import { ArrowLeft } from "lucide-react";

const CreateEmployee = () => {
  const navigate = useNavigate();
  const { createEmployee } = useEmployees();
  const [showCredentials, setShowCredentials] = useState(false);
  const [credentials, setCredentials] = useState<{ email: string; temporary_password: string; collaboratorName: string; username: string; } | null>(null);
  const { clients } = useClients();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "", surname: "", email: "", username: "", mobile_phone: "", birth_day: "", gender: "", marital_status: "", nationality: "", role: "", client: "", contract_type: "Empresa" as "Empresa" | "Contrato", start_date: "", dependents: 0, street: "", street_number: "", city: "", country: "", zip_code: ""
  });

  const generateUsername = (name: string) => {
    if (!name) return "";
    const cleanName = name.toLowerCase().trim().replace(/\s+/g, '');
    const randomNumber = Math.floor(1000 + Math.random() * 9000);
    return `${cleanName}-${randomNumber}`;
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData(prev => ({ ...prev, name, username: generateUsername(name) }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await createEmployee(formData);
      if (result.data && result.credentials) {
        setCredentials({ email: result.credentials.email, temporary_password: result.credentials.temporary_password, collaboratorName: `${formData.name} ${formData.surname || ''}`.trim(), username: result.credentials.username });
        setShowCredentials(true);
      }
    } catch (error) { console.error("Error creating employee:", error); }
    finally { setLoading(false); }
  };

  const handleCredentialsClose = () => { setShowCredentials(false); setCredentials(null); navigate("/colaboradores"); };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Create New Employee" />
      <div className="p-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate("/colaboradores")} className="flex items-center">
            <ArrowLeft className="mr-2 h-4 w-4" />Back to Employees
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="name">Name *</Label><Input id="name" name="name" value={formData.name} onChange={handleNameChange} required /></div>
              <div><Label htmlFor="surname">Surname</Label><Input id="surname" name="surname" value={formData.surname} onChange={handleInputChange} /></div>
              <div><Label htmlFor="email">Email *</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} required /></div>
              <div>
                <Label htmlFor="username">Access Code *</Label>
                <Input id="username" name="username" value={formData.username} onChange={handleInputChange} required placeholder="E.g. name-1234" />
                <p className="text-xs text-muted-foreground mt-1">This code will be used for app login</p>
              </div>
              <div><Label htmlFor="mobile_phone">Mobile</Label><Input id="mobile_phone" name="mobile_phone" value={formData.mobile_phone} onChange={handleInputChange} /></div>
              <div><Label htmlFor="birth_day">Date of Birth</Label><Input id="birth_day" name="birth_day" type="date" value={formData.birth_day} onChange={handleInputChange} /></div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select onValueChange={(value) => handleSelectChange('gender', value)}>
                  <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masculino">Male</SelectItem>
                    <SelectItem value="Feminino">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="marital_status">Marital Status</Label>
                <Select onValueChange={(value) => handleSelectChange('marital_status', value)}>
                  <SelectTrigger><SelectValue placeholder="Select marital status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Solteiro">Single</SelectItem>
                    <SelectItem value="Casado">Married</SelectItem>
                    <SelectItem value="Divorciado">Divorced</SelectItem>
                    <SelectItem value="Viúvo">Widowed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label htmlFor="nationality">Nationality</Label><Input id="nationality" name="nationality" value={formData.nationality} onChange={handleInputChange} /></div>
              <div><Label htmlFor="dependents">Dependents</Label><Input id="dependents" name="dependents" type="number" min="0" value={formData.dependents} onChange={handleInputChange} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Address</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="street">Street</Label><Input id="street" name="street" value={formData.street} onChange={handleInputChange} /></div>
              <div><Label htmlFor="street_number">Number</Label><Input id="street_number" name="street_number" value={formData.street_number} onChange={handleInputChange} /></div>
              <div><Label htmlFor="city">City</Label><Input id="city" name="city" value={formData.city} onChange={handleInputChange} /></div>
              <div><Label htmlFor="country">Country</Label><Input id="country" name="country" value={formData.country} onChange={handleInputChange} /></div>
              <div><Label htmlFor="zip_code">Zip Code</Label><Input id="zip_code" name="zip_code" value={formData.zip_code} onChange={handleInputChange} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Professional Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="role">Role *</Label><Input id="role" name="role" value={formData.role} onChange={handleInputChange} required /></div>
              <div>
                <Label htmlFor="client">Client</Label>
                <Select value={formData.client} onValueChange={(value) => handleSelectChange('client', value === 'none' ? '' : value)}>
                  <SelectTrigger><SelectValue placeholder="Select a client" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No client</SelectItem>
                    {clients.map((client) => <SelectItem key={client.id} value={client.name}>{client.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label htmlFor="start_date">Start Date</Label><Input id="start_date" name="start_date" type="date" value={formData.start_date} onChange={handleInputChange} /></div>
              <div>
                <Label htmlFor="contract_type">Contract Type</Label>
                <Select value={formData.contract_type} onValueChange={(value) => handleSelectChange('contract_type', value)}>
                  <SelectTrigger><SelectValue placeholder="Select contract type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Empresa">Company</SelectItem>
                    <SelectItem value="Contrato">Contract</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => navigate("/colaboradores")}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Employee"}</Button>
          </div>
        </form>
      </div>

      <Dialog open={showCredentials} onOpenChange={handleCredentialsClose}>
        <DialogContent className="max-w-md p-0 border-0 bg-transparent shadow-none">
          <div className="flex flex-col items-center space-y-4">
            {credentials && <CollaboratorCredentials email={credentials.email} temporaryPassword={credentials.temporary_password} collaboratorName={credentials.collaboratorName} username={credentials.username} />}
            <Button onClick={handleCredentialsClose} variant="outline" className="w-full max-w-xs">Close and Continue</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateEmployee;
