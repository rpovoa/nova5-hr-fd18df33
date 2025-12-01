-- Remove rate column and add dependents field
ALTER TABLE public.employees DROP COLUMN IF EXISTS rate;

-- Add dependents (agregado familiar) column
ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS dependents integer DEFAULT 0;

-- Add comment to explain the column
COMMENT ON COLUMN public.employees.dependents IS 'Número de dependentes no agregado familiar';