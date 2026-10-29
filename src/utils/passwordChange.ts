import type { Session, User } from '@supabase/supabase-js';

interface AuthRefreshClient {
  refreshSession: () => Promise<{ data: { session: Session | null }; error: unknown }>;
  getUser: () => Promise<{ data: { user: User | null }; error: unknown }>;
}

// Refresh persisted tokens, then verify metadata against Auth rather than cached JWT data.
export const refreshVerifiedSession = async (auth: AuthRefreshClient): Promise<Session> => {
  const { data, error } = await auth.refreshSession();
  if (error) throw error;
  if (!data.session) throw new Error('Your session has expired. Please sign in again.');

  const { data: verified, error: userError } = await auth.getUser();
  if (userError) throw userError;
  if (!verified.user) throw new Error('Your session has expired. Please sign in again.');

  return { ...data.session, user: verified.user };
};

export const completeTemporaryPasswordChange = async (
  changePassword: () => Promise<{ data: { success?: boolean } | null; error: unknown }>,
  refreshUser: () => Promise<User>,
): Promise<void> => {
  const { data, error } = await changePassword();
  if (error) {
    // Edge Function errors carry the actual explanation in the response body.
    if (typeof error === 'object' && error !== null && 'context' in error && error.context instanceof Response) {
      const body = await error.context.clone().json().catch(() => null);
      if (typeof body?.error === 'string') throw new Error(body.error);
    }
    throw error;
  }
  if (data?.success !== true) {
    throw new Error('Could not confirm the password change. Please try again.');
  }

  const user = await refreshUser();
  if (user.user_metadata?.force_password_change) {
    throw new Error('Your password was updated, but the temporary-password requirement was not removed. Please contact an administrator.');
  }
};