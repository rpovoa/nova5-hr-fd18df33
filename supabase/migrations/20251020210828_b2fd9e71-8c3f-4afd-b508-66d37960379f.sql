-- Simplificar módulo de performance (v3)

-- 1. Dropar TODAS as políticas de perf_assignments
DROP POLICY IF EXISTS "Admins can manage all assignments" ON public.perf_assignments;
DROP POLICY IF EXISTS "Users can view their own assignments" ON public.perf_assignments;

-- 2. Dropar TODAS as políticas de perf_reviews
DROP POLICY IF EXISTS "Admins can manage all reviews" ON public.perf_reviews;
DROP POLICY IF EXISTS "Users can create reviews for their assignments" ON public.perf_reviews;
DROP POLICY IF EXISTS "Users can update unsubmitted reviews" ON public.perf_reviews;
DROP POLICY IF EXISTS "Users can view reviews for their assignments" ON public.perf_reviews;

-- 3. Adicionar client_id aos templates
ALTER TABLE public.perf_templates 
ADD COLUMN IF NOT EXISTS client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL;

-- 4. Remover campo 'kind' de assignments
ALTER TABLE public.perf_assignments 
DROP COLUMN IF EXISTS kind;

-- 5. Renomear evaluated_id para employee_id
ALTER TABLE public.perf_assignments 
RENAME COLUMN evaluated_id TO employee_id;

-- 6. Remover evaluator_id
ALTER TABLE public.perf_assignments 
DROP COLUMN IF EXISTS evaluator_id;

-- 7. Recriar políticas simplificadas para perf_assignments
CREATE POLICY "Admins can manage all assignments" 
ON public.perf_assignments 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view their own assignments" 
ON public.perf_assignments 
FOR SELECT 
USING (
  has_role(auth.uid(), 'collaborator'::app_role) 
  AND employee_id = get_user_employee_id(auth.uid())
);

-- 8. Recriar políticas simplificadas para perf_reviews
CREATE POLICY "Admins can manage all reviews" 
ON public.perf_reviews 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can create reviews for their assignments" 
ON public.perf_reviews 
FOR INSERT 
WITH CHECK (
  has_role(auth.uid(), 'collaborator'::app_role) 
  AND EXISTS (
    SELECT 1 FROM perf_assignments a 
    WHERE a.id = perf_reviews.assignment_id 
    AND a.employee_id = get_user_employee_id(auth.uid())
  )
);

CREATE POLICY "Users can update unsubmitted reviews" 
ON public.perf_reviews 
FOR UPDATE 
USING (
  has_role(auth.uid(), 'collaborator'::app_role) 
  AND submitted_at IS NULL 
  AND EXISTS (
    SELECT 1 FROM perf_assignments a 
    WHERE a.id = perf_reviews.assignment_id 
    AND a.employee_id = get_user_employee_id(auth.uid())
  )
);

CREATE POLICY "Users can view their reviews" 
ON public.perf_reviews 
FOR SELECT 
USING (
  has_role(auth.uid(), 'collaborator'::app_role) 
  AND EXISTS (
    SELECT 1 FROM perf_assignments a 
    WHERE a.id = perf_reviews.assignment_id 
    AND a.employee_id = get_user_employee_id(auth.uid())
  )
);

-- 9. Criar índices
CREATE INDEX IF NOT EXISTS idx_perf_templates_client_id ON public.perf_templates(client_id);
CREATE INDEX IF NOT EXISTS idx_perf_assignments_employee_id ON public.perf_assignments(employee_id);