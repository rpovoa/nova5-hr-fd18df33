-- Remove cycle reference from perf_assignments and add template reference
ALTER TABLE perf_assignments DROP COLUMN IF EXISTS cycle_id;
ALTER TABLE perf_assignments ADD COLUMN template_id uuid NOT NULL;

-- Add status to templates (draft, published, archived)
ALTER TABLE perf_templates ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft';

-- Drop perf_cycles table
DROP TABLE IF EXISTS perf_cycles CASCADE;

-- Recreate RLS policies for perf_assignments
DROP POLICY IF EXISTS "Admins can manage all assignments" ON perf_assignments;
DROP POLICY IF EXISTS "Users can view their own assignments" ON perf_assignments;

CREATE POLICY "Admins can manage all assignments"
ON perf_assignments FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view their own assignments"
ON perf_assignments FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'collaborator'::app_role)
  AND employee_id = get_user_employee_id(auth.uid())
);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_perf_assignments_template ON perf_assignments(template_id);
CREATE INDEX IF NOT EXISTS idx_perf_assignments_employee ON perf_assignments(employee_id);
CREATE INDEX IF NOT EXISTS idx_perf_templates_status ON perf_templates(status);
CREATE INDEX IF NOT EXISTS idx_perf_templates_client ON perf_templates(client_id);