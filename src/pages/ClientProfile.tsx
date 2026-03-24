import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { useClients } from "@/hooks/useClients";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const ClientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getClient, deleteClient } = useClients();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClient = async () => { if (id) { const { data } = await getClient(id); setClient(data); } setLoading(false); };
    fetchClient();
  }, [id]);

  const handleDelete = async () => { if (id) { await deleteClient(id); navigate("/clientes"); } };

  const formatDate = (dateString: string | undefined) => { if (!dateString) return '-'; return new Date(dateString).toLocaleDateString('en-US'); };

  if (loading) {
    return (<div className="flex-1 bg-gray-50"><Header title="Loading..." /><div className="p-6"><div className="bg-white rounded-lg border border-gray-200 p-12 text-center"><p className="text-gray-500">Loading client information...</p></div></div></div>);
  }

  if (!client) {
    return (<div className="flex-1 bg-gray-50"><Header title="Client not found" /><div className="p-6"><div className="bg-white rounded-lg border border-gray-200 p-12 text-center"><p className="text-gray-500">Client not found</p><Button onClick={() => navigate("/clientes")} className="mt-4">Back to Clients</Button></div></div></div>);
  }

  return (
    <div className="flex-1 bg-gray-50">
      <Header title={client.name} subtitle="Client Profile" />
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/clientes")} className="flex items-center"><ArrowLeft className="mr-2 h-4 w-4" />Back to Clients</Button>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => navigate(`/clientes/${id}/edit`)}><Edit className="mr-2 h-4 w-4" />Edit</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
                  <AlertDialogDescription>Are you sure you want to delete client {client.name}? This action cannot be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div><strong>Name:</strong> {client.name}</div>
              <div><strong>Email:</strong> {client.email || '-'}</div>
              <div><strong>Phone:</strong> {client.phone || '-'}</div>
              <div><strong>Address:</strong> {client.address || '-'}</div>
              <div><strong>Contact Person:</strong> {client.contact_person || '-'}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Company Information</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div><strong>Company Registration:</strong> {client.company_registration || '-'}</div>
              <div><strong>Tax Number:</strong> {client.tax_number || '-'}</div>
              <div><strong>Website:</strong> {client.website ? <a href={client.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{client.website}</a> : '-'}</div>
              <div><strong>Created:</strong> {formatDate(client.created_at)}</div>
            </CardContent>
          </Card>
        </div>

        {client.notes && (
          <Card className="mt-6"><CardHeader><CardTitle>Notes</CardTitle></CardHeader><CardContent><p className="text-gray-700">{client.notes}</p></CardContent></Card>
        )}
      </div>
    </div>
  );
};

export default ClientProfile;
