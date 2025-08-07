
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { ForcePasswordChange } from "@/components/ForcePasswordChange";
import { supabase } from "@/integrations/supabase/client";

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

  const handlePasswordChanged = async () => {
    console.log('Password changed, refreshing user...');
    await refreshUser();
    
    // Check after refresh if password change is still needed
    const { data: { session } } = await supabase.auth.getSession();
    const stillNeedsChange = session?.user?.user_metadata?.force_password_change;
    
    if (!stillNeedsChange) {
      console.log('Password change completed, user can proceed');
      // The useEffect will handle the redirection based on updated needsPasswordChange state
    }
  };

  // If user needs to change password, show the force password change component
  if (needsPasswordChange) {
    return <ForcePasswordChange onPasswordChanged={handlePasswordChanged} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
