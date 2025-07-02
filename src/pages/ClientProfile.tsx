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
    const fetchClient = async () => {
      if (id) {
        const { data } = await getClient(id);
        setClient(data);
      }
      setLoading(false);
    };

    fetchClient();
  }, [id]);

  const handleDelete = async () => {
    if (id) {
      await deleteClient(id);
      navigate("/clientes");
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  if (loading) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Carregando..." />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500">Carregando informações do cliente...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header title="Cliente não encontrado" />
        <div className="p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500">Cliente não encontrado</p>
            <Button
              onClick={() => navigate("/clientes")}
              className="mt-4"
            >
              Voltar para Clientes
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50">
      <Header title={client.name} subtitle="Perfil do Cliente" />
      
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate("/clientes")}
            className="flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Clientes
          </Button>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/clientes/${id}/edit`)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza de que deseja excluir o cliente {client.name}? Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div><strong>Nome:</strong> {client.name}</div>
              <div><strong>Email:</strong> {client.email || '-'}</div>
              <div><strong>Telefone:</strong> {client.phone || '-'}</div>
              <div><strong>Endereço:</strong> {client.address || '-'}</div>
              <div><strong>Pessoa de Contacto:</strong> {client.contact_person || '-'}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações da Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div><strong>Registo da Empresa:</strong> {client.company_registration || '-'}</div>
              <div><strong>Número Fiscal:</strong> {client.tax_number || '-'}</div>
              <div><strong>Website:</strong> {client.website ? <a href={client.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{client.website}</a> : '-'}</div>
              <div><strong>Data de Criação:</strong> {formatDate(client.created_at)}</div>
            </CardContent>
          </Card>
        </div>

        {client.notes && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Notas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{client.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ClientProfile;