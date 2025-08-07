-- Create enum for absence types
CREATE TYPE public.absence_type AS ENUM ('vacation', 'sick_leave', 'personal', 'maternity', 'paternity', 'other');

-- Create enum for absence status
CREATE TYPE public.absence_status AS ENUM ('draft', 'submitted', 'approved', 'rejected');

-- Create absences table
CREATE TABLE public.absences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL,
  type absence_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status absence_status NOT NULL DEFAULT 'draft',
  reason TEXT,
  admin_comments TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.absences ENABLE ROW LEVEL SECURITY;

-- Create policies for absences
-- Admins can do everything
CREATE POLICY "Admins can view all absences" 
ON public.absences 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can create absences" 
ON public.absences 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update all absences" 
ON public.absences 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete absences" 
ON public.absences 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Collaborators can manage their own absences
CREATE POLICY "Collaborators can view their own absences" 
ON public.absences 
FOR SELECT 
USING (has_role(auth.uid(), 'collaborator'::app_role) AND employee_id = get_user_employee_id(auth.uid()));

CREATE POLICY "Collaborators can create their own absences" 
ON public.absences 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'collaborator'::app_role) AND employee_id = get_user_employee_id(auth.uid()));

CREATE POLICY "Collaborators can update their own absences when draft or rejected" 
ON public.absences 
FOR UPDATE 
USING (has_role(auth.uid(), 'collaborator'::app_role) AND employee_id = get_user_employee_id(auth.uid()) AND status IN ('draft', 'rejected'));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_absences_updated_at
BEFORE UPDATE ON public.absences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();