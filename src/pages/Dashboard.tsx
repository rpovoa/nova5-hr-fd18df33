
import { Header } from "@/components/Header";
import { MetricCard } from "@/components/MetricCard";
import { Eye, Edit, Trash2, Download } from "lucide-react";

const Dashboard = () => {
  const employees = [
    {
      id: 1,
      name: "Filipa Macedo",
      role: "Outsystems Developer",
      project: "Fidelidade",
      createdAt: "12.05.2023",
      status: "Contrato",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b29c?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    },
    {
      id: 2,
      name: "Ana Ferreira",
      role: ".NET Developer",
      project: "Fidelidade",
      createdAt: "12.05.2023",
      status: "Empresa",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    },
    {
      id: 3,
      name: "Lucas Araujo",
      role: "Outsystems Developer",
      project: "Fidelidade",
      createdAt: "10.08.2023",
      status: "Empresa",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    },
    {
      id: 4,
      name: "Jessica Dinis",
      role: "Project Manager",
      project: "Ageas",
      createdAt: "10.10.2020",
      status: "Contrato",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    }
  ];

  const documents = [
    { name: "Fatura_Abril", type: "Fatura", employee: "João Moura", time: "09:27 AM" },
    { name: "Contrato", type: "Contrato", employee: "Filipa Macedo", time: "10:15 AM" },
    { name: "Fatura Abril", type: "Fatura", employee: "Julio Abreu", time: "10:24 AM" },
    { name: "Fatura", type: "Fatura", employee: "Ana David", time: "09:10 AM" }
  ];

  const timesheets = [
    { name: "Fatura_Abril", month: "Abril", employee: "João Moura", time: "09:27 AM", status: "Aprovado" },
    { name: "Contrato", month: "Abril", employee: "Filipa Macedo", time: "10:15 AM", status: "Por aprovar" },
    { name: "Fatura Abril", month: "Abril", employee: "Julio Abreu", time: "10:24 AM", status: "Rejeitado" },
    { name: "Fatura", month: "Abril", employee: "Ana David", time: "09:10 AM", status: "Aprovado" }
  ];

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Olá Rodrigo 👋" subtitle="Bom dia" />
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Colaboradores ativos"
            value="560"
            change="+2%"
            changeType="increase"
            subtitle="Update: July 14, 2023"
          />
          <MetricCard
            title="Clientes ativos"
            value="1050"
            change="+5%"
            changeType="increase"
            subtitle="Update: July 24, 2023"
          />
          <MetricCard
            title="TimeSheets"
            value="250"
            change="+1%"
            changeType="increase"
            subtitle="Update: July 13, 2023"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Colaboradores</h3>
              <button className="text-sm text-purple-600 hover:text-purple-700">Ver todos</button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {employees.map((employee) => (
                  <div key={employee.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={employee.avatar}
                        alt={employee.name}
                        className="h-10 w-10 rounded-full"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{employee.name}</p>
                        <p className="text-sm text-gray-500">{employee.role}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-900">{employee.project}</p>
                      <p className="text-sm text-gray-500">{employee.createdAt}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      employee.status === 'Contrato' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {employee.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Documentos</h3>
                <button className="text-sm text-purple-600 hover:text-purple-700">Ver todos</button>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between py-2">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 rounded">
                          📄
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{doc.name}</p>
                          <p className="text-sm text-gray-500">{doc.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">{doc.employee}</p>
                        <p className="text-sm text-gray-500">{doc.time}</p>
                      </div>
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Timesheets</h3>
                <button className="text-sm text-purple-600 hover:text-purple-700">Ver todos</button>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {timesheets.map((timesheet, index) => (
                    <div key={index} className="flex items-center justify-between py-2">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded">
                          📊
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{timesheet.name}</p>
                          <p className="text-sm text-gray-500">{timesheet.month}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">{timesheet.employee}</p>
                        <p className="text-sm text-gray-500">{timesheet.time}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        timesheet.status === 'Aprovado' 
                          ? 'bg-green-100 text-green-800' 
                          : timesheet.status === 'Rejeitado'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {timesheet.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
