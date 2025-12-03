import { Header } from '@/components/Header';
import { usePlatformUsers } from '@/hooks/usePlatformUsers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Key } from 'lucide-react';

const PlatformUsers = () => {
  const { users, loading } = usePlatformUsers();

  return (
    <div className="flex-1 bg-gray-50">
      <Header
        title="Utilizadores da Plataforma"
        subtitle="Admins e gestores que têm acesso à gestão da aplicação"
      />

      <div className="p-6">
        <Card className="border-gray-200">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Key className="h-5 w-5 text-purple-600" />
                Utilizadores com acesso administrativo
              </CardTitle>
            </div>
            {/* Futuramente podemos adicionar aqui um botão para criar novos utilizadores da plataforma */}
            <Button variant="outline" disabled>
              Gestão avançada em breve
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Código de acesso
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Criado em
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        A carregar utilizadores...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        Nenhum utilizador de plataforma encontrado.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-900 font-medium">
                          {user.name}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {user.email}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
                            {user.username}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(user.created_at).toLocaleDateString('pt-PT')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PlatformUsers;
