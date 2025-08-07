-- Add foreign key constraint to timesheets table
ALTER TABLE public.timesheets 
ADD CONSTRAINT fk_timesheets_employee_id 
FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;