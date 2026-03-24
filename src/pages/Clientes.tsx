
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
    return new Date(dateString).toLocaleDateString('en-US');
  };

  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const matchesSearch = searchTerm === "" || 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (client.phone && client.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (client.contact_person && client.contact_person.toLowerCase().includes(searchTerm.toLowerCase()));
      
      let matchesPeriod = true;
      if (filterPeriod !== "all") {
        const clientDate = new Date(client.created_at);
        const now = new Date();
        const daysAgo = new Date();
        switch (filterPeriod) {
          case "30days": daysAgo.setDate(now.getDate() - 30); matchesPeriod = clientDate >= daysAgo; break;
          case "3months": daysAgo.setMonth(now.getMonth() - 3); matchesPeriod = clientDate >= daysAgo; break;
          case "6months": daysAgo.setMonth(now.getMonth() - 6); matchesPeriod = clientDate >= daysAgo; break;
          case "1year": daysAgo.setFullYear(now.getFullYear() - 1); matchesPeriod = clientDate >= daysAgo; break;
        }
      }
      
      const matchesEmail = filterHasEmail === "all" || 
        (filterHasEmail === "yes" && client.email) ||
        (filterHasEmail === "no" && !client.email);
      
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
      <Header title="Clients" subtitle="Manage all clients" />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative w-80">
                <Input
                  type="text"
                  placeholder="Search by name, email, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              {searchTerm && (
                <span className="text-sm text-gray-500">
                  {filteredClients.length} result(s)
                </span>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <Popover open={showFilters} onOpenChange={setShowFilters}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="flex items-center relative">
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                    {hasActiveFilters && (
                      <span className="absolute -top-1 -right-1 h-3 w-3 bg-purple-600 rounded-full" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Filters</h4>
                      {hasActiveFilters && (
                        <Button variant="ghost" size="sm" onClick={clearFilters} className="h-auto p-1 text-xs">
                          Clear
                        </Button>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Creation Period</label>
                      <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                        <SelectTrigger><SelectValue placeholder="All periods" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All periods</SelectItem>
                          <SelectItem value="30days">Last 30 days</SelectItem>
                          <SelectItem value="3months">Last 3 months</SelectItem>
                          <SelectItem value="6months">Last 6 months</SelectItem>
                          <SelectItem value="1year">Last year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Has Email?</label>
                      <Select value={filterHasEmail} onValueChange={setFilterHasEmail}>
                        <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="yes">With email</SelectItem>
                          <SelectItem value="no">Without email</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Has Phone?</label>
                      <Select value={filterHasPhone} onValueChange={setFilterHasPhone}>
                        <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="yes">With phone</SelectItem>
                          <SelectItem value="no">Without phone</SelectItem>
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
                    New Client
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingClient ? 'Edit Client' : 'New Client'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} required />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input id="phone" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} />
                      </div>
                      <div>
                        <Label htmlFor="contact_person">Contact Person</Label>
                        <Input id="contact_person" value={formData.contact_person} onChange={(e) => setFormData(prev => ({ ...prev, contact_person: e.target.value }))} />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Input id="address" value={formData.address} onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))} />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
                      <Button type="submit">{editingClient ? 'Update' : 'Create'}</Button>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Person</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500">Loading...</td></tr>
                ) : filteredClients.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    {searchTerm || hasActiveFilters ? "No clients found with the applied filters" : "No clients found"}
                  </td></tr>
                ) : (
                  filteredClients.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap"><span className="font-medium text-gray-900">{client.name}</span></td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.email || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.phone || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.contact_person || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(client.created_at)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => navigate(`/clientes/${client.id}`)} className="text-gray-400 hover:text-blue-600 transition-colors p-1" title="View">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => navigate(`/clientes/${client.id}/edit`)} className="text-gray-400 hover:text-green-600 transition-colors p-1" title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-red-600 transition-colors p-1" title="Delete">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete client {client.name}? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(client.id)}>Delete</AlertDialogAction>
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
                <>Showing {filteredClients.length} of {clients.length} clients</>
              ) : (
                <>Total of {clients.length} clients</>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Clientes;
