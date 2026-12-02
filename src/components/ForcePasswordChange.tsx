import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Lock } from "lucide-react";
import { getUserFriendlyError } from "@/utils/errorMessages";
import { completeTemporaryPasswordChange } from "@/utils/passwordChange";
import type { User } from "@supabase/supabase-js";

interface ForcePasswordChangeProps { onPasswordChanged: () => Promise<User>; }

export const ForcePasswordChange = ({ onPasswordChanged }: ForcePasswordChangeProps) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const validatePassword = (password: string) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return { isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar, minLength: password.length >= minLength, hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast({ title: "Passwords do not match", description: "The passwords entered are not the same.", variant: "destructive" }); return; }
    const validation = validatePassword(newPassword);
    if (!validation.isValid) { toast({ title: "Weak password", description: "The password does not meet the security requirements listed below.", variant: "destructive" }); return; }

    setLoading(true);
    try {
      // Changing the password can revoke the temporary session. Keep the email
      // before the update so we can establish a fresh session with the new password.
      const { data: { session } } = await supabase.auth.getSession();
      const email = session?.user.email;
      if (!email) throw new Error('Your session has expired. Please sign in again.');

      await completeTemporaryPasswordChange(
        () => supabase.functions.invoke('change-password', { body: { new_password: newPassword } }),
        onPasswordChanged,
        async () => {
          const { error } = await supabase.auth.signInWithPassword({ email, password: newPassword });
          if (error) throw error;
        },
      );
      toast({ title: "Password changed", description: "Your password has been changed successfully!" });
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast({ title: "Error changing password", description: getUserFriendlyError(error, "Could not change the password. Please try again."), variant: "destructive" });
    } finally { setLoading(false); }
  };

  const validation = validatePassword(newPassword);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center"><Lock className="h-6 w-6 text-yellow-600" /></div>
          <CardTitle className="text-2xl">Change Password</CardTitle>
          <CardDescription>For security reasons, you must change your temporary password before continuing.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input id="newPassword" type={showPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter your new password" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input id="confirmPassword" type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your new password" required />
            </div>
            {newPassword && (
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">Password requirements:</Label>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center ${validation.minLength ? 'text-green-600' : 'text-red-600'}`}><span className="mr-2">{validation.minLength ? '✓' : '✗'}</span>Minimum 8 characters</div>
                  <div className={`flex items-center ${validation.hasUpperCase ? 'text-green-600' : 'text-red-600'}`}><span className="mr-2">{validation.hasUpperCase ? '✓' : '✗'}</span>At least one uppercase letter</div>
                  <div className={`flex items-center ${validation.hasLowerCase ? 'text-green-600' : 'text-red-600'}`}><span className="mr-2">{validation.hasLowerCase ? '✓' : '✗'}</span>At least one lowercase letter</div>
                  <div className={`flex items-center ${validation.hasNumbers ? 'text-green-600' : 'text-red-600'}`}><span className="mr-2">{validation.hasNumbers ? '✓' : '✗'}</span>At least one number</div>
                  <div className={`flex items-center ${validation.hasSpecialChar ? 'text-green-600' : 'text-red-600'}`}><span className="mr-2">{validation.hasSpecialChar ? '✓' : '✗'}</span>At least one special character</div>
                </div>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading || !validation.isValid || newPassword !== confirmPassword}>
              {loading ? "Changing..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
