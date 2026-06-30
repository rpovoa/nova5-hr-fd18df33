import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEmployees } from "@/hooks/useEmployees";
import { useClients } from "@/hooks/useClients";
import { ArrowLeft } from "lucide-react";

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEmployee, updateEmployee } = useEmployees();
  const { clients } = useClients();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "", surname: "", email: "", mobile_phone: "", birth_day: "", gender: "", marital_status: "", nationality: "", role: "", client: "", contract_type: "Empresa" as "Empresa" | "Contrato", start_date: "", dependents: 0, street: "", street_number: "", city: "", country: "", zip_code: ""
  });

  const toISODate = (val: any): string => {
    if (!val) return "";
    const s = String(val).trim();
    // Already ISO YYYY-MM-DD (possibly with time)
    const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
    // DD/MM/YYYY or DD-MM-YYYY
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (dmy) {
      let [, d, m, y] = dmy;
      if (y.length === 2) y = `20${y}`;
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
    return "";
  };

  useEffect(() => {
    const fetchEmployee = async () => {
      if (id) {
        const { data } = await getEmployee(id);
        if (data) {
          setFormData({ name: data.name || "", surname: data.surname || "", email: data.email || "", mobile_phone: data.mobile_phone || "", birth_day: toISODate(data.birth_day), gender: data.gender || "", marital_status: data.marital_status || "", nationality: data.nationality || "", role: data.role || "", client: data.client || "", contract_type: data.contract_type || "Empresa", start_date: toISODate(data.start_date), dependents: data.dependents || 0, street: data.street || "", street_number: data.street_number || "", city: data.city || "", country: data.country || "", zip_code: data.zip_code || "" });
        }
      }
      setInitialLoading(false);
    };
    fetchEmployee();
  }, [id]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setLoading(true);
    try {
      // Normalize empty strings to null (Postgres date columns reject "")
      const payload: any = { ...formData };
      ['birth_day', 'start_date'].forEach((k) => {
        const normalized = toISODate(payload[k]);
        payload[k] = normalized === '' ? null : normalized;
      });
      ['gender', 'marital_status', 'nationality', 'mobile_phone', 'surname', 'client', 'street', 'street_number', 'city', 'country', 'zip_code'].forEach((k) => {
        if (payload[k] === '') payload[k] = null;
      });
      payload.dependents = formData.dependents === null || formData.dependents === undefined || (formData.dependents as any) === ''
        ? null
        : Number(formData.dependents);

      const { error } = await updateEmployee(id, payload);
      if (!error) navigate(`/colaboradores/${id}`);
    } catch (error) { console.error("Error updating employee:", error); }
    finally { setLoading(false); }
  };

  if (initialLoading) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Loading..." />
        <div className="p-6"><div className="bg-white rounded-lg border border-gray-200 p-12 text-center"><p className="text-gray-500">Loading employee information...</p></div></div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Edit Employee" />
      <div className="p-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate(`/colaboradores/${id}`)} className="flex items-center">
            <ArrowLeft className="mr-2 h-4 w-4" />Back to Profile
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="name">Name *</Label><Input id="name" name="name" value={formData.name} onChange={handleInputChange} required /></div>
              <div><Label htmlFor="surname">Surname</Label><Input id="surname" name="surname" value={formData.surname} onChange={handleInputChange} /></div>
              <div><Label htmlFor="email">Email *</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} required /></div>
              <div><Label htmlFor="mobile_phone">Mobile</Label><Input id="mobile_phone" name="mobile_phone" value={formData.mobile_phone} onChange={handleInputChange} /></div>
              <div><Label htmlFor="birth_day">Date of Birth</Label><Input id="birth_day" name="birth_day" type="date" value={formData.birth_day} onChange={handleInputChange} /></div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select value={formData.gender} onValueChange={(value) => handleSelectChange('gender', value)}>
                  <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent><SelectItem value="Masculino">Male</SelectItem><SelectItem value="Feminino">Female</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="marital_status">Marital Status</Label>
                <Select value={formData.marital_status} onValueChange={(value) => handleSelectChange('marital_status', value)}>
                  <SelectTrigger><SelectValue placeholder="Select marital status" /></SelectTrigger>
                  <SelectContent><SelectItem value="Solteiro">Single</SelectItem><SelectItem value="Casado">Married</SelectItem><SelectItem value="Divorciado">Divorced</SelectItem><SelectItem value="Viúvo">Widowed</SelectItem></SelectContent>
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
                <Select value={formData.client || 'none'} onValueChange={(value) => handleSelectChange('client', value === 'none' ? '' : value)}>
                  <SelectTrigger><SelectValue placeholder="Select a client" /></SelectTrigger>
                  <SelectContent><SelectItem value="none">No client</SelectItem>{clients.map((client) => <SelectItem key={client.id} value={client.name}>{client.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label htmlFor="start_date">Start Date</Label><Input id="start_date" name="start_date" type="date" value={formData.start_date} onChange={handleInputChange} /></div>
              <div>
                <Label htmlFor="contract_type">Contract Type</Label>
                <Select value={formData.contract_type} onValueChange={(value) => handleSelectChange('contract_type', value)}>
                  <SelectTrigger><SelectValue placeholder="Select contract type" /></SelectTrigger>
                  <SelectContent><SelectItem value="Empresa">Company</SelectItem><SelectItem value="Contrato">Contract</SelectItem></SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => navigate(`/colaboradores/${id}`)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating..." : "Update Employee"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployee;
