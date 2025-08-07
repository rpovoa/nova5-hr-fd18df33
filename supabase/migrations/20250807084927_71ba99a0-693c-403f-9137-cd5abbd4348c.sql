-- Add status and temporary password fields to employees table
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS registration_status text DEFAULT 'não confirmado' CHECK (registration_status IN ('não confirmado', 'confirmado')),
ADD COLUMN IF NOT EXISTS temporary_password text;

-- Create index for better performance on status queries
CREATE INDEX IF NOT EXISTS idx_employees_registration_status ON public.employees(registration_status);