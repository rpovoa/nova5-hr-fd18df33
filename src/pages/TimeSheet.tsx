
import { Header } from "@/components/Header";

const TimeSheet = () => {
  const timesheets = [
    {
      name: "Fatura_Abril",
      month: "Abril",
      employee: "João Moura",
      createdAt: "09:27 AM",
      status: "Aprovado"
    },
    {
      name: "Contrato",
      month: "Abril",
      employee: "Filipa Macedo",
      createdAt: "10:15 AM",
      status: "Por aprovar"
    },
    {
      name: "Fatura Abril",
      month: "Abril",
      employee: "Julio Abreu",
      createdAt: "10:24 AM",
      status: "Rejeitado"
    },
    {
      name: "Fatura",
      month: "Abril",
      employee: "Ana David",
      createdAt: "09:10 AM",
      status: "Aprovado"
    },
    {
      name: "Fatura P&N",
      month: "Fevereiro",
      employee: "Jessica Dinis",
      createdAt: "09:15 AM",
      status: "Aprovado"
    },
    {
      name: "Fatura-Fid",
      month: "Fevereiro",
      employee: "Lucas Araujo",
      createdAt: "09:29 AM",
      status: "Por aprovar"
    },
    {
      name: "Fatura Rod",
      month: "Fevereiro",
      employee: "Rodolfo Leal",
      createdAt: "11:30 AM",
      status: "Aprovado"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Aprovado':
        return 'bg-green-100 text-green-800';
      case 'Rejeitado':
        return 'bg-red-100 text-red-800';
      case 'Por aprovar':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Timesheets" />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Todos os Timesheets</h3>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mês</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Colaborador</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Criação</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {timesheets.map((timesheet, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded mr-3">
                          📊
                        </div>
                        <span className="font-medium text-gray-900">{timesheet.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timesheet.month}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timesheet.employee}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timesheet.createdAt}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(timesheet.status)}`}>
                        {timesheet.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeSheet;
