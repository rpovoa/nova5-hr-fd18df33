-- Remove avatar_url column from employees table
ALTER TABLE public.employees DROP COLUMN IF EXISTS avatar_url;