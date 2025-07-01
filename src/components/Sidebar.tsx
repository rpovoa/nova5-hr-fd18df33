
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  FileText, 
  Clock, 
  UserX,
  Settings,
  Sun,
  Moon
} from "lucide-react";
import { cn } from "@/lib/utils";

const sidebarItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Colaboradores", href: "/colaboradores", icon: Users },
  { name: "Clientes", href: "/clientes", icon: UserCheck },
  { name: "Documentos", href: "/documentos", icon: FileText },
  { name: "TimeSheet", href: "/timesheet", icon: Clock },
  { name: "Ausências", href: "/ausencias", icon: UserX },
  { name: "Configurações", href: "/configuracoes", icon: Settings },
];

export const Sidebar = () => {
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900">FIVE</h1>
      </div>
      
      <nav className="flex-1 px-4">
        {sidebarItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center px-4 py-3 text-sm font-medium rounded-lg mb-1 transition-colors",
                isActive
                  ? "bg-purple-50 text-purple-700 border-r-2 border-purple-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={cn(
              "flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors",
              darkMode ? "bg-gray-800 text-white" : "bg-purple-100 text-purple-700"
            )}
          >
            {darkMode ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
            {darkMode ? "Dark" : "Light"}
          </button>
        </div>
      </div>
    </div>
  );
};
