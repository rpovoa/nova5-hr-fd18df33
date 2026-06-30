
-- 1. Remove permissive WITH CHECK (true) INSERT policies. Service role bypasses RLS, so edge functions keep working.
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
DROP POLICY IF EXISTS "System can insert audit logs" ON public.perf_audit;

-- Restrict notifications inserts: only admins (client-side) — edge functions use service role and bypass RLS.
CREATE POLICY "Admins can create notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- perf_audit: no client-side inserts at all; edge functions use service role.
-- (No INSERT policy means no authenticated/anon role can insert.)

-- 2. Tighten user_roles INSERT: existing "Admins can insert roles" already enforces admin,
-- but recreate it scoped to the authenticated role explicitly and add an extra guard
-- preventing self-assignment of admin even if has_role somehow returned true.
DROP POLICY IF EXISTS "Admins can insert roles" ON public.user_roles;
CREATE POLICY "Admins can insert roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::app_role)
  AND user_id <> auth.uid()
);

-- 3. Allow platform_users to read their own record (admins already covered by ALL policy).
CREATE POLICY "Users can view their own platform record"
ON public.platform_users
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 4. Lock down SECURITY DEFINER helper functions so they can't be executed directly
-- by anon/authenticated. They are still callable from within RLS policy evaluation
-- (Postgres evaluates policy expressions with the policy owner's rights regardless
-- of EXECUTE grants when the function is SECURITY DEFINER).
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.get_user_employee_id(uuid) FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_user_employee_id(uuid) TO service_role;

-- Ensure proper grants remain on the affected tables.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
GRANT ALL ON public.perf_audit TO service_role;
GRANT SELECT ON public.perf_audit TO authenticated;
GRANT SELECT ON public.platform_users TO authenticated;
GRANT ALL ON public.platform_users TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
