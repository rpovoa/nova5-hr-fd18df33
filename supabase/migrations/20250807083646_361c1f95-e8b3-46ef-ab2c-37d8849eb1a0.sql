-- Create storage bucket for documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('documents', 'documents', false);

-- Create RLS policies for document storage

-- Admin can access all documents
CREATE POLICY "Admins can select all documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'documents' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert all documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'documents' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all documents"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'documents' AND has_role(auth.uid(), 'admin'));

-- Collaborators can only access their own documents (based on folder structure)
CREATE POLICY "Collaborators can select their own documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'documents' 
  AND has_role(auth.uid(), 'collaborator') 
  AND (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);

CREATE POLICY "Collaborators can insert their own documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents' 
  AND has_role(auth.uid(), 'collaborator') 
  AND (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);

CREATE POLICY "Collaborators can update their own documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'documents' 
  AND has_role(auth.uid(), 'collaborator') 
  AND (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);

CREATE POLICY "Collaborators can delete their own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'documents' 
  AND has_role(auth.uid(), 'collaborator') 
  AND (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);