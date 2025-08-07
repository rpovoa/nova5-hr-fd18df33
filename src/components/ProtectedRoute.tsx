
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { ForcePasswordChange } from "@/components/ForcePasswordChange";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading, needsPasswordChange, refreshUser } = useAuth();

  console.log('ProtectedRoute - user:', user, 'loading:', loading, 'needsPasswordChange:', needsPasswordChange);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    console.log('No user, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // If user needs to change password, show the force password change component
  if (needsPasswordChange) {
    return <ForcePasswordChange onPasswordChanged={refreshUser} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
