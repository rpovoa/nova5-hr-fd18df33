
import { Header } from "@/components/Header";
import { Download } from "lucide-react";

const Documentos = () => {
  const documents = [
    {
      name: "Fatura_Abril",
      type: "Fatura",
      employee: "João Moura",
      createdAt: "09:27 AM"
    },
    {
      name: "Contrato",
      type: "Contrato",
      employee: "Filipa Macedo",
      createdAt: "10:15 AM"
    },
    {
      name: "Fatura Abril",
      type: "Fatura",
      employee: "Julio Abreu",
      createdAt: "10:24 AM"
    },
    {
      name: "Fatura",
      type: "Fatura",
      employee: "Ana David",
      createdAt: "09:10 AM"
    },
    {
      name: "Fatura P&N",
      type: "Fatura",
      employee: "Jessica Dinis",
      createdAt: "09:15 AM"
    },
    {
      name: "Fatura-Fid",
      type: "Fatura",
      employee: "Lucas Araujo",
      createdAt: "09:29 AM"
    },
    {
      name: "Fatura Rod",
      type: "Fatura",
      employee: "Rodolfo Leal",
      createdAt: "11:30 AM"
    }
  ];

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Documentos" />
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Todos os Documentos</h3>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Colaborador</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Criação</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Download</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {documents.map((doc, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="p-2 bg-purple-100 rounded mr-3">
                          📄
                        </div>
                        <span className="font-medium text-gray-900">{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {doc.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {doc.employee}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {doc.createdAt}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded">
                        <Download className="h-4 w-4" />
                      </button>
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

export default Documentos;
