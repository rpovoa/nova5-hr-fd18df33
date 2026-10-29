
import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { refreshVerifiedSession } from '@/utils/passwordChange';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  needsPasswordChange: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false);

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        // Check if user needs to change password
        const forcePasswordChange = session?.user?.user_metadata?.force_password_change;
        setNeedsPasswordChange(!!forcePasswordChange);
        
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { setLoading(false); return; }
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) { setLoading(false); return; }
      setSession({ ...session, user });
      setUser(user);
      
      // Check if user needs to change password
      const forcePasswordChange = user.user_metadata?.force_password_change;
      setNeedsPasswordChange(!!forcePasswordChange);
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      
      if (error) {
        console.error('Login error details:', {
          message: error.message,
          status: error.status,
          code: error.code || 'no-code'
        });
      }
      
      return { error };
    } catch (err) {
      console.error('Unexpected error during sign in:', err);
      return { error: err };
    }
  };

  const signOut = async () => {
    console.log('Signing out');
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const refreshUser = async () => {
    const session = await refreshVerifiedSession(supabase.auth);
    setSession(session);
    setUser(session.user);
    
    const forcePasswordChange = session.user.user_metadata?.force_password_change;
    setNeedsPasswordChange(!!forcePasswordChange);
    
    return session.user;
  };

  const value = {
    user,
    session,
    loading,
    needsPasswordChange,
    signIn,
    signOut,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
