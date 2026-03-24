import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useClients } from "@/hooks/useClients";
import { ArrowLeft } from "lucide-react";

const EditClient = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getClient, updateClient } = useClients();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", address: "", contact_person: "", company_registration: "", tax_number: "", website: "", notes: "" });

  useEffect(() => {
    const fetchClient = async () => {
      if (id) {
        const { data } = await getClient(id);
        if (data) setFormData({ name: data.name || "", email: data.email || "", phone: data.phone || "", address: data.address || "", contact_person: data.contact_person || "", company_registration: data.company_registration || "", tax_number: data.tax_number || "", website: data.website || "", notes: data.notes || "" });
      }
      setInitialLoading(false);
    };
    fetchClient();
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setLoading(true);
    try { const { error } = await updateClient(id, formData); if (!error) navigate(`/clientes/${id}`); }
    catch (error) { console.error("Error updating client:", error); }
    finally { setLoading(false); }
  };

  if (initialLoading) {
    return (<div className="flex-1 bg-gray-50"><Header title="Loading..." /><div className="p-6"><div className="bg-white rounded-lg border border-gray-200 p-12 text-center"><p className="text-gray-500">Loading client information...</p></div></div></div>);
  }

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Edit Client" />
      <div className="p-6">
        <div className="mb-6"><Button variant="ghost" onClick={() => navigate(`/clientes/${id}`)} className="flex items-center"><ArrowLeft className="mr-2 h-4 w-4" />Back to Profile</Button></div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="name">Name *</Label><Input id="name" name="name" value={formData.name} onChange={handleInputChange} required /></div>
              <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} /></div>
              <div><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" value={formData.phone} onChange={handleInputChange} /></div>
              <div><Label htmlFor="contact_person">Contact Person</Label><Input id="contact_person" name="contact_person" value={formData.contact_person} onChange={handleInputChange} /></div>
              <div className="md:col-span-2"><Label htmlFor="address">Address</Label><Input id="address" name="address" value={formData.address} onChange={handleInputChange} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Company Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="company_registration">Company Registration</Label><Input id="company_registration" name="company_registration" value={formData.company_registration} onChange={handleInputChange} /></div>
              <div><Label htmlFor="tax_number">Tax Number</Label><Input id="tax_number" name="tax_number" value={formData.tax_number} onChange={handleInputChange} /></div>
              <div className="md:col-span-2"><Label htmlFor="website">Website</Label><Input id="website" name="website" value={formData.website} onChange={handleInputChange} placeholder="https://..." /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardContent>
              <Label htmlFor="notes">Observations</Label>
              <Textarea id="notes" name="notes" value={formData.notes} onChange={handleInputChange} rows={4} placeholder="Notes about the client..." />
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => navigate(`/clientes/${id}`)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating..." : "Update Client"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditClient;
