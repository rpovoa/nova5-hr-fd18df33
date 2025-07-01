
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

interface EmployeeFormData {
  name: string;
  surname: string;
  mobilePhone: string;
  email: string;
  birthDay: string;
  gender: string;
  maritalStatus: string;
  nationality: string;
  employeeAdress: {
    street: string;
    streetNumber: string;
    city: string;
    country: string;
    zipCode: string;
  };
  employeeProfessionalInformation: {
    role: string;
    startDate: string;
    rate: number;
    contractType: string;
  };
}

const CreateEmployee = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState<EmployeeFormData>({
    name: "",
    surname: "",
    mobilePhone: "",
    email: "",
    birthDay: "",
    gender: "",
    maritalStatus: "",
    nationality: "",
    employeeAdress: {
      street: "",
      streetNumber: "",
      city: "",
      country: "",
      zipCode: ""
    },
    employeeProfessionalInformation: {
      role: "",
      startDate: "",
      rate: 0,
      contractType: ""
    }
  });

  const handleInputChange = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => {
        if (parent === 'employeeAdress') {
          return {
            ...prev,
            employeeAdress: {
              ...prev.employeeAdress,
              [child]: value
            }
          };
        } else if (parent === 'employeeProfessionalInformation') {
          return {
            ...prev,
            employeeProfessionalInformation: {
              ...prev.employeeProfessionalInformation,
              [child]: field === 'employeeProfessionalInformation.rate' ? Number(value) : value
            }
          };
        }
        return prev;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    console.log('Tentando criar colaborador com dados:', formData);

    try {
      console.log('Enviando pedido para API...');
      
      const response = await fetch('http://localhost:5001/api/Employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      console.log('Resposta da API recebida:', response);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erro na resposta da API:', response.status, errorText);
        throw new Error(`Erro ${response.status}: ${errorText || 'Erro ao criar colaborador'}`);
      }

      const result = await response.json();
      console.log('Colaborador criado com sucesso:', result);

      toast({
        title: "Sucesso!",
        description: "Colaborador criado com sucesso.",
      });

      navigate('/colaboradores');
    } catch (error) {
      console.error('Erro ao criar colaborador:', error);
      
      let errorMessage = "Erro ao criar colaborador. Tente novamente.";
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        errorMessage = "Não foi possível conectar à API. Verifique se o servidor está a correr em http://localhost:5001";
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-gray-50">
      <Header title="Novo Colaborador" subtitle="Adicione um novo colaborador" />
      
      <div className="p-6">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/colaboradores')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Colaboradores
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informações Pessoais */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Nome *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="surname">Sobrenome *</Label>
                <Input
                  id="surname"
                  value={formData.surname}
                  onChange={(e) => handleInputChange('surname', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="mobilePhone">Telemóvel</Label>
                <Input
                  id="mobilePhone"
                  value={formData.mobilePhone}
                  onChange={(e) => handleInputChange('mobilePhone', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="birthDay">Data de Nascimento</Label>
                <Input
                  id="birthDay"
                  type="date"
                  value={formData.birthDay}
                  onChange={(e) => handleInputChange('birthDay', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="gender">Género</Label>
                <Select onValueChange={(value) => handleInputChange('gender', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o género" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masculino">Masculino</SelectItem>
                    <SelectItem value="Feminino">Feminino</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="maritalStatus">Estado Civil</Label>
                <Select onValueChange={(value) => handleInputChange('maritalStatus', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o estado civil" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Solteiro">Solteiro</SelectItem>
                    <SelectItem value="Casado">Casado</SelectItem>
                    <SelectItem value="Divorciado">Divorciado</SelectItem>
                    <SelectItem value="Viúvo">Viúvo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="nationality">Nacionalidade</Label>
                <Input
                  id="nationality"
                  value={formData.nationality}
                  onChange={(e) => handleInputChange('nationality', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Endereço */}
          <Card>
            <CardHeader>
              <CardTitle>Endereço</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="street">Rua</Label>
                <Input
                  id="street"
                  value={formData.employeeAdress.street}
                  onChange={(e) => handleInputChange('employeeAdress.street', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="streetNumber">Número</Label>
                <Input
                  id="streetNumber"
                  value={formData.employeeAdress.streetNumber}
                  onChange={(e) => handleInputChange('employeeAdress.streetNumber', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  value={formData.employeeAdress.city}
                  onChange={(e) => handleInputChange('employeeAdress.city', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="country">País</Label>
                <Input
                  id="country"
                  value={formData.employeeAdress.country}
                  onChange={(e) => handleInputChange('employeeAdress.country', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="zipCode">Código Postal</Label>
                <Input
                  id="zipCode"
                  value={formData.employeeAdress.zipCode}
                  onChange={(e) => handleInputChange('employeeAdress.zipCode', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Informações Profissionais */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Profissionais</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="role">Cargo *</Label>
                <Input
                  id="role"
                  value={formData.employeeProfessionalInformation.role}
                  onChange={(e) => handleInputChange('employeeProfessionalInformation.role', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="startDate">Data de Início</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.employeeProfessionalInformation.startDate}
                  onChange={(e) => handleInputChange('employeeProfessionalInformation.startDate', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="rate">Taxa/Salário</Label>
                <Input
                  id="rate"
                  type="number"
                  step="0.01"
                  value={formData.employeeProfessionalInformation.rate}
                  onChange={(e) => handleInputChange('employeeProfessionalInformation.rate', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="contractType">Tipo de Contrato</Label>
                <Select onValueChange={(value) => handleInputChange('employeeProfessionalInformation.contractType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de contrato" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="B2B">B2B</SelectItem>
                    <SelectItem value="Empresa">Empresa</SelectItem>
                    <SelectItem value="Contrato">Contrato</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/colaboradores')}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Criando...' : 'Criar Colaborador'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEmployee;
