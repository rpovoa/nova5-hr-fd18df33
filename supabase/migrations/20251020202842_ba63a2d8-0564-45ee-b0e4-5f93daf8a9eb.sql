-- Performance Evaluation Module Tables

-- 1. Cycles table
CREATE TABLE public.perf_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'closed')),
  template_id UUID,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Templates table
CREATE TABLE public.perf_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  scale JSONB NOT NULL DEFAULT '{"min":1,"max":5}'::jsonb,
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Assignments table
CREATE TABLE public.perf_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES public.perf_cycles(id) ON DELETE CASCADE,
  evaluated_id UUID NOT NULL,
  evaluator_id UUID,
  kind TEXT NOT NULL CHECK (kind IN ('self', 'designated')),
  due_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'submitted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Reviews table
CREATE TABLE public.perf_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.perf_assignments(id) ON DELETE CASCADE,
  submitted_at TIMESTAMPTZ,
  score NUMERIC(5,2),
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Audit table
CREATE TABLE public.perf_audit (
  id BIGSERIAL PRIMARY KEY,
  entity TEXT NOT NULL,
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,
  actor_id UUID,
  at TIMESTAMPTZ NOT NULL DEFAULT now(),
  diff JSONB
);

-- Add foreign key for template_id after perf_templates is created
ALTER TABLE public.perf_cycles 
  ADD CONSTRAINT fk_cycles_template 
  FOREIGN KEY (template_id) REFERENCES public.perf_templates(id) ON DELETE SET NULL;

-- Indexes for performance
CREATE INDEX idx_perf_assignments_cycle ON public.perf_assignments(cycle_id);
CREATE INDEX idx_perf_assignments_evaluated ON public.perf_assignments(evaluated_id);
CREATE INDEX idx_perf_assignments_evaluator ON public.perf_assignments(evaluator_id);
CREATE INDEX idx_perf_reviews_assignment ON public.perf_reviews(assignment_id);
CREATE INDEX idx_perf_audit_entity ON public.perf_audit(entity, entity_id);

-- Enable RLS on all tables
ALTER TABLE public.perf_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perf_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perf_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perf_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perf_audit ENABLE ROW LEVEL SECURITY;

-- RLS Policies for perf_cycles
CREATE POLICY "Admins can manage all cycles"
  ON public.perf_cycles
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Collaborators can view active/closed cycles"
  ON public.perf_cycles
  FOR SELECT
  USING (
    has_role(auth.uid(), 'collaborator'::app_role) 
    AND status IN ('active', 'closed')
  );

-- RLS Policies for perf_templates
CREATE POLICY "Admins can manage all templates"
  ON public.perf_templates
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Collaborators can view templates"
  ON public.perf_templates
  FOR SELECT
  USING (has_role(auth.uid(), 'collaborator'::app_role));

-- RLS Policies for perf_assignments
CREATE POLICY "Admins can manage all assignments"
  ON public.perf_assignments
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view their own assignments"
  ON public.perf_assignments
  FOR SELECT
  USING (
    has_role(auth.uid(), 'collaborator'::app_role)
    AND (evaluated_id = auth.uid() OR evaluator_id = auth.uid())
  );

-- RLS Policies for perf_reviews
CREATE POLICY "Admins can manage all reviews"
  ON public.perf_reviews
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view reviews for their assignments"
  ON public.perf_reviews
  FOR SELECT
  USING (
    has_role(auth.uid(), 'collaborator'::app_role)
    AND EXISTS (
      SELECT 1 FROM public.perf_assignments a
      WHERE a.id = perf_reviews.assignment_id
      AND (a.evaluated_id = auth.uid() OR a.evaluator_id = auth.uid())
    )
  );

CREATE POLICY "Users can create reviews for their assignments"
  ON public.perf_reviews
  FOR INSERT
  WITH CHECK (
    has_role(auth.uid(), 'collaborator'::app_role)
    AND EXISTS (
      SELECT 1 FROM public.perf_assignments a
      WHERE a.id = assignment_id
      AND (
        (a.kind = 'self' AND a.evaluated_id = auth.uid())
        OR (a.kind = 'designated' AND a.evaluator_id = auth.uid())
      )
    )
  );

CREATE POLICY "Users can update unsubmitted reviews"
  ON public.perf_reviews
  FOR UPDATE
  USING (
    has_role(auth.uid(), 'collaborator'::app_role)
    AND submitted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.perf_assignments a
      WHERE a.id = assignment_id
      AND (
        (a.kind = 'self' AND a.evaluated_id = auth.uid())
        OR (a.kind = 'designated' AND a.evaluator_id = auth.uid())
      )
    )
  );

-- RLS Policies for perf_audit
CREATE POLICY "Admins can view all audit logs"
  ON public.perf_audit
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can insert audit logs"
  ON public.perf_audit
  FOR INSERT
  WITH CHECK (true);

-- Triggers for updated_at
CREATE TRIGGER update_perf_cycles_updated_at
  BEFORE UPDATE ON public.perf_cycles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_perf_templates_updated_at
  BEFORE UPDATE ON public.perf_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_perf_assignments_updated_at
  BEFORE UPDATE ON public.perf_assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_perf_reviews_updated_at
  BEFORE UPDATE ON public.perf_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Seed data: Example template
INSERT INTO public.perf_templates (name, scale, sections) VALUES (
  'Template Padrão H2 2025',
  '{"min":1,"max":5}'::jsonb,
  '[
    {
      "id": "objectives",
      "title": "Objetivos",
      "weight": 0.4,
      "questions": [
        {"id": "obj1", "text": "Alcance dos objetivos definidos", "weight": 0.4, "required": true},
        {"id": "obj2", "text": "Qualidade da entrega", "weight": 0.3, "required": true},
        {"id": "obj3", "text": "Iniciativa e proatividade", "weight": 0.3, "required": true}
      ]
    },
    {
      "id": "competencies",
      "title": "Competências",
      "weight": 0.6,
      "questions": [
        {"id": "comp1", "text": "Trabalho em equipa", "weight": 0.33, "required": true},
        {"id": "comp2", "text": "Comunicação", "weight": 0.33, "required": true},
        {"id": "comp3", "text": "Adaptabilidade", "weight": 0.34, "required": true}
      ]
    }
  ]'::jsonb
);

-- Seed data: Example cycle (draft)
INSERT INTO public.perf_cycles (name, period_start, period_end, status, template_id, created_by)
SELECT 
  'Avaliação H2 2025',
  '2025-07-01'::date,
  '2025-12-31'::date,
  'draft',
  id,
  (SELECT id FROM auth.users LIMIT 1)
FROM public.perf_templates
WHERE name = 'Template Padrão H2 2025'
LIMIT 1;