-- Add foreign key constraint between absences and employees
ALTER TABLE public.absences 
ADD CONSTRAINT fk_absences_employee_id 
FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;