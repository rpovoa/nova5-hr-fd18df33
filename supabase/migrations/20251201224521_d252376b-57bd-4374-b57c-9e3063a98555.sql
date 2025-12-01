-- Add username field to employees table
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS username text UNIQUE;

-- Add index for faster username lookups
CREATE INDEX IF NOT EXISTS idx_employees_username ON public.employees(username);

-- Add comment
COMMENT ON COLUMN public.employees.username IS 'Unique username/code for employee login access';