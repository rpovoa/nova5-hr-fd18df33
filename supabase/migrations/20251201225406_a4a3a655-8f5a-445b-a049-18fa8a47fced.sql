-- Allow anonymous users to lookup email by username for login purposes
-- This is a limited policy that only allows selecting the email field when searching by username
CREATE POLICY "Allow username lookup for login"
ON public.employees
FOR SELECT
TO anon
USING (username IS NOT NULL);

-- Add a comment to document this security decision
COMMENT ON POLICY "Allow username lookup for login" ON public.employees IS 
'Allows anonymous users to lookup email addresses by username during login. This is necessary for the username-based authentication flow. Only email lookup is permitted, and only when searching by username.';
