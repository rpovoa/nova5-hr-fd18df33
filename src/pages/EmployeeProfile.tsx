
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Edit } from "lucide-react";

const EmployeeProfile = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("personal");

  // Mock employee data - in real app this would come from API
  const employee = {
    id: 1,
    name: "Filipa Ferreira",
    role: "Outsystems developer - Fidelidade",
    email: "filipa.ferreira@five.com",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b29c?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    personalInfo: {
      firstName: "Brooklyn",
      lastName: "Simmons",
      phone: "(351) 555-0122",
      email: "filipa.ferreira@five.com",
      dateOfBirth: "July 14, 1995",
      maritalStatus: "Married",
      gender: "Mulher",
      nationality: "Portuguesa",
      address: "Rua 5 de Junho 3 1C",
      city: "Lisboa",
      country: "Portugal",
      postalCode: "1900-198"
    }
  };

  const tabs = [
    { id: "personal", label: "Informações pessoais", icon: "👤" },
    { id: "professional", label: "Informações profissionais", icon: "💼" },
    { id: "documents", label: "Documentos", icon: "📄" },
    { id: "timesheet", label: "Timesheet", icon: "⏰" },
    { id: "absences", label: "Ausências", icon: "🏖️" }
  ];

  return (
    <div className="flex-1 bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center space-x-4">
          <Link to="/colaboradores" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Filipa</h1>
            <nav className="flex items-center space-x-2 text-sm text-gray-500">
              <span>Colaboradores</span>
              <span>/</span>
              <span>Filipa</span>
            </nav>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <img
                  src={employee.avatar}
                  alt={employee.name}
                  className="h-16 w-16 rounded-full"
                />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{employee.name}</h2>
                  <p className="text-gray-600">{employee.role}</p>
                  <p className="text-gray-500">{employee.email}</p>
                </div>
              </div>
              <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                <Edit className="mr-2 h-4 w-4" />
                Editar perfil
              </button>
            </div>
          </div>
          
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
          
          <div className="p-6">
            {activeTab === "personal" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Nome</label>
                  <p className="text-gray-900">{employee.personalInfo.firstName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Apelido</label>
                  <p className="text-gray-900">{employee.personalInfo.lastName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Telemovel</label>
                  <p className="text-gray-900">{employee.personalInfo.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                  <p className="text-gray-900">{employee.personalInfo.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
                  <p className="text-gray-900">{employee.personalInfo.dateOfBirth}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Marital Status</label>
                  <p className="text-gray-900">{employee.personalInfo.maritalStatus}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Gênero</label>
                  <p className="text-gray-900">{employee.personalInfo.gender}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Nacionalidade</label>
                  <p className="text-gray-900">{employee.personalInfo.nationality}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Morada</label>
                  <p className="text-gray-900">{employee.personalInfo.address}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Cidade</label>
                  <p className="text-gray-900">{employee.personalInfo.city}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">País</label>
                  <p className="text-gray-900">{employee.personalInfo.country}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Código Postal</label>
                  <p className="text-gray-900">{employee.personalInfo.postalCode}</p>
                </div>
              </div>
            )}
            
            {activeTab === "professional" && (
              <div className="text-center py-12">
                <p className="text-gray-500">Informações profissionais em desenvolvimento</p>
              </div>
            )}
            
            {activeTab === "documents" && (
              <div className="text-center py-12">
                <p className="text-gray-500">Documentos em desenvolvimento</p>
              </div>
            )}
            
            {activeTab === "timesheet" && (
              <div className="text-center py-12">
                <p className="text-gray-500">Timesheet em desenvolvimento</p>
              </div>
            )}
            
            {activeTab === "absences" && (
              <div className="text-center py-12">
                <p className="text-gray-500">Ausências em desenvolvimento</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;
