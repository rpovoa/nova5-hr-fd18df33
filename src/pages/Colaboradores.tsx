
import { Header } from "@/components/Header";
import { Plus, Filter, Eye, Edit, Trash2, Key, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEmployees } from "@/hooks/useEmployees";
import { useUserRole } from "@/hooks/useUserRole";
import { useClients } from "@/hooks/useClients";
import { useState, useEffect, useMemo } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TemporaryPasswordViewer } from "@/components/TemporaryPasswordViewer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const Colaboradores = () => {
  const navigate = useNavigate();
  const { employees, loading, deleteEmployee } = useEmployees();
  const { clients } = useClients();
  const { isAdmin, isCollaborator, employeeId } = useUserRole();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showTempPassword, setShowTempPassword] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClient, setFilterClient] = useState<string>("all");
  const [filterContractType, setFilterContractType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (isCollaborator && employeeId) {
      navigate(`/colaboradores/${employeeId}`, { replace: true });
    }
  }, [isCollaborator, employeeId, navigate]);

  const handleDelete = async (id: string) => {
    await deleteEmployee(id);
    setDeleteId(null);
  };

  const handleViewTempPassword = (employee: any) => {
    setSelectedEmployee(employee);
    setShowTempPassword(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US');
  };

  const getStatusBadge = (status: string) => {
    const isConfirmed = status === 'confirmado';
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
        isConfirmed 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {isConfirmed ? 'Confirmed' : 'Not Confirmed'}
      </span>
    );
  };

  const filteredEmployees = useMemo(() => {
    return employees.filter(employee => {
      const matchesSearch = searchTerm === "" || 
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (employee.surname && employee.surname.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesClient = filterClient === "all" || 
        (filterClient === "none" && !employee.client) ||
        employee.client === filterClient;
      
      const matchesContractType = filterContractType === "all" || 
        employee.contract_type === filterContractType;
      
      const matchesStatus = filterStatus === "all" || 
        (employee as any).registration_status === filterStatus;
      
      return matchesSearch && matchesClient && matchesContractType && matchesStatus;
    });
  }, [employees, searchTerm, filterClient, filterContractType, filterStatus]);

  const hasActiveFilters = filterClient !== "all" || filterContractType !== "all" || filterStatus !== "all";

  const clearFilters = () => {
    setFilterClient("all");
    setFilterContractType("all");
    setFilterStatus("all");
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header 
        title={isAdmin ? "Employees" : "My Profile"} 
        subtitle={isAdmin ? "All information" : "Personal information"}
      />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative w-80">
                <Input
                  type="text"
                  placeholder="Search by name, email or role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              {searchTerm && (
                <span className="text-sm text-gray-500">
                  {filteredEmployees.length} result(s)
                </span>
              )}
            </div>
            <div className="flex items-center space-x-3">
              {isAdmin && (
                <>
                  <Popover open={showFilters} onOpenChange={setShowFilters}>
                    <PopoverTrigger asChild>
                      <Button 
                        variant="outline"
                        className="flex items-center relative"
                      >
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
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={clearFilters}
                              className="h-auto p-1 text-xs"
                            >
                              Clear
                            </Button>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Client</label>
                          <Select value={filterClient} onValueChange={setFilterClient}>
                            <SelectTrigger>
                              <SelectValue placeholder="All clients" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All clients</SelectItem>
                              <SelectItem value="none">No client</SelectItem>
                              {clients.map((client) => (
                                <SelectItem key={client.id} value={client.name}>
                                  {client.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">Contract Type</label>
                          <Select value={filterContractType} onValueChange={setFilterContractType}>
                            <SelectTrigger>
                              <SelectValue placeholder="All types" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All types</SelectItem>
                              <SelectItem value="Empresa">Company</SelectItem>
                              <SelectItem value="Contrato">Contract</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">Status</label>
                          <Select value={filterStatus} onValueChange={setFilterStatus}>
                            <SelectTrigger>
                              <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All statuses</SelectItem>
                              <SelectItem value="confirmado">Confirmed</SelectItem>
                              <SelectItem value="não confirmado">Not Confirmed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                  <Button 
                    onClick={() => navigate('/colaboradores/new')}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Employee
                  </Button>
                </>
              )}
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contract Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      {searchTerm || hasActiveFilters 
                        ? "No employees found with the applied filters" 
                        : "No employees found"}
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mr-3">
                            <span className="text-sm font-semibold text-white">
                              {employee.name.charAt(0)}{employee.surname ? employee.surname.charAt(0) : ''}
                            </span>
                          </div>
                          <span className="font-medium text-gray-900">{`${employee.name} ${employee.surname || ''}`.trim()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.role}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.client || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge((employee as any).registration_status || 'confirmado')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          employee.contract_type === 'Contrato' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {employee.contract_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Link 
                            to={`/colaboradores/${employee.id}`}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link 
                            to={`/colaboradores/${employee.id}/edit`}
                            className="text-gray-400 hover:text-green-600 transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          {isAdmin && (employee as any).registration_status === 'não confirmado' && (employee as any).temporary_password && (
                            <button 
                              onClick={() => handleViewTempPassword(employee)}
                              className="text-gray-400 hover:text-orange-600 transition-colors"
                              title="View temporary password"
                            >
                              <Key className="h-4 w-4" />
                            </button>
                          )}
                          {isAdmin && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <button 
                                  className="text-gray-400 hover:text-red-600 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete employee {`${employee.name} ${employee.surname || ''}`.trim()}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(employee.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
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
                  Showing {filteredEmployees.length} of {employees.length} employees
                </>
              ) : (
                <>
                  Total of {employees.length} employees
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showTempPassword} onOpenChange={setShowTempPassword}>
        <DialogContent className="max-w-md p-0 border-0 bg-transparent shadow-none">
          <div className="flex flex-col items-center space-y-4">
            {selectedEmployee && (
              <TemporaryPasswordViewer
                temporaryPassword={selectedEmployee.temporary_password}
                collaboratorName={`${selectedEmployee.name} ${selectedEmployee.surname || ''}`.trim()}
                email={selectedEmployee.email}
              />
            )}
            <Button 
              onClick={() => setShowTempPassword(false)} 
              variant="outline" 
              className="w-full max-w-xs"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Colaboradores;
