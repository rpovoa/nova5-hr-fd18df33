
-- Create documents table
CREATE TABLE public.documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  file_url TEXT,
  file_size INTEGER,
  mime_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Policy to allow anyone to view documents
CREATE POLICY "Anyone can view documents" 
  ON public.documents 
  FOR SELECT 
  USING (true);

-- Policy to allow anyone to create documents
CREATE POLICY "Anyone can create documents" 
  ON public.documents 
  FOR INSERT 
  WITH CHECK (true);

-- Policy to allow anyone to update documents  
CREATE POLICY "Anyone can update documents" 
  ON public.documents 
  FOR UPDATE 
  USING (true);

-- Policy to allow anyone to delete documents
CREATE POLICY "Anyone can delete documents" 
  ON public.documents 
  FOR DELETE 
  USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
