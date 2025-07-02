
-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'collaborator');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid UUID)
RETURNS app_role
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.user_roles WHERE user_id = user_uuid LIMIT 1;
$$;

-- Create function to check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(user_uuid UUID, required_role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = user_uuid AND role = required_role
  );
$$;

-- Create function to get user's employee_id
CREATE OR REPLACE FUNCTION public.get_user_employee_id(user_uuid UUID)
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT employee_id FROM public.user_roles WHERE user_id = user_uuid LIMIT 1;
$$;

-- RLS policies for user_roles table
CREATE POLICY "Users can view their own role" ON public.user_roles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles" ON public.user_roles
FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles" ON public.user_roles
FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update roles" ON public.user_roles
FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles" ON public.user_roles
FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Update employees table RLS policies
DROP POLICY IF EXISTS "Anyone can view employees" ON public.employees;
DROP POLICY IF EXISTS "Anyone can create employees" ON public.employees;
DROP POLICY IF EXISTS "Anyone can update employees" ON public.employees;
DROP POLICY IF EXISTS "Anyone can delete employees" ON public.employees;

CREATE POLICY "Admins can view all employees" ON public.employees
FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Collaborators can view their own employee record" ON public.employees
FOR SELECT USING (
  public.has_role(auth.uid(), 'collaborator') AND 
  id = public.get_user_employee_id(auth.uid())
);

CREATE POLICY "Admins can create employees" ON public.employees
FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all employees" ON public.employees
FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Collaborators can update their own employee record" ON public.employees
FOR UPDATE USING (
  public.has_role(auth.uid(), 'collaborator') AND 
  id = public.get_user_employee_id(auth.uid())
);

CREATE POLICY "Admins can delete employees" ON public.employees
FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Update documents table RLS policies
DROP POLICY IF EXISTS "Anyone can view documents" ON public.documents;
DROP POLICY IF EXISTS "Anyone can create documents" ON public.documents;
DROP POLICY IF EXISTS "Anyone can update documents" ON public.documents;
DROP POLICY IF EXISTS "Anyone can delete documents" ON public.documents;

CREATE POLICY "Admins can view all documents" ON public.documents
FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Collaborators can view their own documents" ON public.documents
FOR SELECT USING (
  public.has_role(auth.uid(), 'collaborator') AND 
  employee_id = public.get_user_employee_id(auth.uid())
);

CREATE POLICY "Admins can create documents" ON public.documents
FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Collaborators can create their own documents" ON public.documents
FOR INSERT WITH CHECK (
  public.has_role(auth.uid(), 'collaborator') AND 
  employee_id = public.get_user_employee_id(auth.uid())
);

CREATE POLICY "Admins can update documents" ON public.documents
FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Collaborators can update their own documents" ON public.documents
FOR UPDATE USING (
  public.has_role(auth.uid(), 'collaborator') AND 
  employee_id = public.get_user_employee_id(auth.uid())
);

CREATE POLICY "Admins can delete documents" ON public.documents
FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Collaborators can delete their own documents" ON public.documents
FOR DELETE USING (
  public.has_role(auth.uid(), 'collaborator') AND 
  employee_id = public.get_user_employee_id(auth.uid())
);

-- Update clients table RLS policies
DROP POLICY IF EXISTS "Anyone can view clients" ON public.clients;
DROP POLICY IF EXISTS "Anyone can create clients" ON public.clients;
DROP POLICY IF EXISTS "Anyone can update clients" ON public.clients;
DROP POLICY IF EXISTS "Anyone can delete clients" ON public.clients;

CREATE POLICY "Admins can view all clients" ON public.clients
FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can create clients" ON public.clients
FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update clients" ON public.clients
FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete clients" ON public.clients
FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Add trigger to update updated_at column
CREATE TRIGGER update_user_roles_updated_at
    BEFORE UPDATE ON public.user_roles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
