-- Create enum for timesheet period types
CREATE TYPE public.timesheet_period AS ENUM ('day', 'week', 'month');

-- Create enum for timesheet status
CREATE TYPE public.timesheet_status AS ENUM ('draft', 'submitted', 'approved', 'rejected');

-- Create timesheets table
CREATE TABLE public.timesheets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL,
  month DATE NOT NULL, -- First day of the month this timesheet is for
  period_type timesheet_period NOT NULL DEFAULT 'day',
  status timesheet_status NOT NULL DEFAULT 'draft',
  timesheet_data JSONB NOT NULL DEFAULT '{}',
  total_hours DECIMAL(5,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(employee_id, month) -- One timesheet per employee per month
);

-- Enable RLS
ALTER TABLE public.timesheets ENABLE ROW LEVEL SECURITY;

-- Create policies for timesheets
CREATE POLICY "Admins can view all timesheets"
ON public.timesheets
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Collaborators can view their own timesheets"
ON public.timesheets
FOR SELECT
USING (has_role(auth.uid(), 'collaborator'::app_role) AND employee_id = get_user_employee_id(auth.uid()));

CREATE POLICY "Admins can create timesheets"
ON public.timesheets
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Collaborators can create their own timesheets"
ON public.timesheets
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'collaborator'::app_role) AND employee_id = get_user_employee_id(auth.uid()));

CREATE POLICY "Admins can update all timesheets"
ON public.timesheets
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Collaborators can update their own timesheets when draft or rejected"
ON public.timesheets
FOR UPDATE
USING (has_role(auth.uid(), 'collaborator'::app_role) AND employee_id = get_user_employee_id(auth.uid()) AND status IN ('draft', 'rejected'));

CREATE POLICY "Admins can delete timesheets"
ON public.timesheets
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_timesheets_updated_at
BEFORE UPDATE ON public.timesheets
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better performance
CREATE INDEX idx_timesheets_employee_month ON public.timesheets(employee_id, month);
CREATE INDEX idx_timesheets_status ON public.timesheets(status);