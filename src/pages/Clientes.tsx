
import { Header } from "@/components/Header";
import { Plus, Filter, Eye, Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useClients } from "@/hooks/useClients";
import { useState, useMemo } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const Clientes = () => {
  const navigate = useNavigate();
  const { clients, loading, createClient, updateClient, deleteClient } = useClients();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    contact_person: ""
  });

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPeriod, setFilterPeriod] = useState<string>("all");
  const [filterHasEmail, setFilterHasEmail] = useState<string>("all");
  const [filterHasPhone, setFilterHasPhone] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", address: "", contact_person: "" });
    setEditingClient(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingClient) {
      await updateClient(editingClient.id, formData);
    } else {
      await createClient(formData);
    }
    
    setShowCreateDialog(false);
    resetForm();
  };

  const handleEdit = (client: any) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email || "",
      phone: client.phone || "",
      address: client.address || "",
      contact_person: client.contact_person || ""
    });
    setShowCreateDialog(true);
  };

  const handleDelete = async (id: string) => {
    await deleteClient(id);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  // Filter clients based on all active filters
  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      // Search filter (name, email, phone, contact person)
      const matchesSearch = searchTerm === "" || 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (client.phone && client.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (client.contact_person && client.contact_person.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Period filter
      let matchesPeriod = true;
      if (filterPeriod !== "all") {
        const clientDate = new Date(client.created_at);
        const now = new Date();
        const daysAgo = new Date();
        
        switch (filterPeriod) {
          case "30days":
            daysAgo.setDate(now.getDate() - 30);
            matchesPeriod = clientDate >= daysAgo;
            break;
          case "3months":
            daysAgo.setMonth(now.getMonth() - 3);
            matchesPeriod = clientDate >= daysAgo;
            break;
          case "6months":
            daysAgo.setMonth(now.getMonth() - 6);
            matchesPeriod = clientDate >= daysAgo;
            break;
          case "1year":
            daysAgo.setFullYear(now.getFullYear() - 1);
            matchesPeriod = clientDate >= daysAgo;
            break;
        }
      }
      
      // Email filter
      const matchesEmail = filterHasEmail === "all" || 
        (filterHasEmail === "yes" && client.email) ||
        (filterHasEmail === "no" && !client.email);
      
      // Phone filter
      const matchesPhone = filterHasPhone === "all" || 
        (filterHasPhone === "yes" && client.phone) ||
        (filterHasPhone === "no" && !client.phone);
      
      return matchesSearch && matchesPeriod && matchesEmail && matchesPhone;
    });
  }, [clients, searchTerm, filterPeriod, filterHasEmail, filterHasPhone]);

  const hasActiveFilters = filterPeriod !== "all" || filterHasEmail !== "all" || filterHasPhone !== "all";

  const clearFilters = () => {
    setFilterPeriod("all");
    setFilterHasEmail("all");
    setFilterHasPhone("all");
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Clientes" subtitle="Gerir todos os clientes" />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative w-80">
                <Input
                  type="text"
                  placeholder="Buscar por nome, email, telefone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              {searchTerm && (
                <span className="text-sm text-gray-500">
                  {filteredClients.length} resultado(s)
                </span>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <Popover open={showFilters} onOpenChange={setShowFilters}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline"
                    className="flex items-center relative"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Filtros
                    {hasActiveFilters && (
                      <span className="absolute -top-1 -right-1 h-3 w-3 bg-purple-600 rounded-full" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Filtros</h4>
                      {hasActiveFilters && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                          className="h-auto p-1 text-xs"
                        >
                          Limpar
                        </Button>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Período de Criação</label>
                      <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                        <SelectTrigger>
                          <SelectValue placeholder="Todo o período" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todo o período</SelectItem>
                          <SelectItem value="30days">Últimos 30 dias</SelectItem>
                          <SelectItem value="3months">Últimos 3 meses</SelectItem>
                          <SelectItem value="6months">Últimos 6 meses</SelectItem>
                          <SelectItem value="1year">Último ano</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Tem Email?</label>
                      <Select value={filterHasEmail} onValueChange={setFilterHasEmail}>
                        <SelectTrigger>
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          <SelectItem value="yes">Com email</SelectItem>
                          <SelectItem value="no">Sem email</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Tem Telefone?</label>
                      <Select value={filterHasPhone} onValueChange={setFilterHasPhone}>
                        <SelectTrigger>
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          <SelectItem value="yes">Com telefone</SelectItem>
                          <SelectItem value="no">Sem telefone</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button onClick={() => resetForm()}>
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Cliente
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingClient ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Nome</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Telefone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="contact_person">Pessoa de Contacto</Label>
                        <Input
                          id="contact_person"
                          value={formData.contact_person}
                          onChange={(e) => setFormData(prev => ({ ...prev, contact_person: e.target.value }))}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="address">Endereço</Label>
                        <Input
                          id="address"
                          value={formData.address}
                          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit">
                        {editingClient ? 'Atualizar' : 'Criar'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pessoa de Contacto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Criação</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      Carregando...
                    </td>
                  </tr>
                ) : filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      {searchTerm || hasActiveFilters 
                        ? "Nenhum cliente encontrado com os filtros aplicados" 
                        : "Nenhum cliente encontrado"}
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-medium text-gray-900">{client.name}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {client.email || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {client.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {client.contact_person || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(client.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/clientes/${client.id}`)}
                            className="text-gray-400 hover:text-blue-600 transition-colors p-1"
                            title="Visualizar"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/clientes/${client.id}/edit`)}
                            className="text-gray-400 hover:text-green-600 transition-colors p-1"
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                title="Excluir"
                              >
                                <Trash2 className="h-4 w-4" />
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
                                <AlertDialogAction onClick={() => handleDelete(client.id)}>
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              {searchTerm || hasActiveFilters ? (
                <>
                  Mostrando {filteredClients.length} de {clients.length} clientes
                </>
              ) : (
                <>
                  Total de {clients.length} clientes
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Clientes;
