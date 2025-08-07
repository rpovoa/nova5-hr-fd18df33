
-- Criar bucket para armazenar arquivos de documentos
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false);

-- Adicionar políticas RLS para o bucket documents
-- Admins podem ver todos os arquivos
CREATE POLICY "Admins can view all files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'documents' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

-- Colaboradores podem ver apenas seus próprios arquivos
CREATE POLICY "Collaborators can view own files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'documents' AND 
  has_role(auth.uid(), 'collaborator'::app_role) AND
  (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);

-- Colaboradores podem fazer upload de arquivos
CREATE POLICY "Collaborators can upload files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'documents' AND 
  has_role(auth.uid(), 'collaborator'::app_role) AND
  (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);

-- Admins podem fazer upload de arquivos
CREATE POLICY "Admins can upload files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'documents' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

-- Colaboradores podem deletar seus próprios arquivos
CREATE POLICY "Collaborators can delete own files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'documents' AND 
  has_role(auth.uid(), 'collaborator'::app_role) AND
  (storage.foldername(name))[1] = get_user_employee_id(auth.uid())::text
);

-- Admins podem deletar qualquer arquivo
CREATE POLICY "Admins can delete any file" ON storage.objects
FOR DELETE USING (
  bucket_id = 'documents' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

-- Adicionar campo para o mês da fatura na tabela documents
ALTER TABLE documents ADD COLUMN invoice_month TEXT;

-- Criar tabela para notificações
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT false,
  related_document_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS para notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Política para admins verem todas as notificações
CREATE POLICY "Admins can view all notifications" ON notifications
FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Política para usuários verem suas próprias notificações
CREATE POLICY "Users can view own notifications" ON notifications
FOR SELECT USING (auth.uid() = recipient_user_id);

-- Política para criar notificações (sistema)
CREATE POLICY "System can create notifications" ON notifications
FOR INSERT WITH CHECK (true);

-- Política para marcar notificações como lidas
CREATE POLICY "Users can update own notifications" ON notifications
FOR UPDATE USING (auth.uid() = recipient_user_id);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_notifications_updated_at
  BEFORE UPDATE ON notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger para atualizar updated_at na tabela documents
CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
