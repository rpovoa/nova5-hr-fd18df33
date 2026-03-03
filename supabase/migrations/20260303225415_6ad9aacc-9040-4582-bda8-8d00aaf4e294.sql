-- Remove anonymous SELECT policy from employees table
DROP POLICY IF EXISTS "Allow username lookup for login" ON public.employees;

-- Remove anonymous SELECT policy from platform_users table
DROP POLICY IF EXISTS "Allow username lookup for platform login" ON public.platform_users;