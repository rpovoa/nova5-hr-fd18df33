-- Drop the restrictive update policy for collaborators
DROP POLICY IF EXISTS "Collaborators can update their own timesheets when draft or rej" ON public.timesheets;

-- Create a new policy that allows collaborators to update their own timesheets
-- This policy allows updates when the current status is draft, rejected, or submitted
-- and permits changing to any status (for resubmission)
CREATE POLICY "Collaborators can update their own timesheets"
ON public.timesheets
FOR UPDATE
USING (
  has_role(auth.uid(), 'collaborator'::app_role) 
  AND (employee_id = get_user_employee_id(auth.uid()))
  AND (status = ANY (ARRAY['draft'::timesheet_status, 'rejected'::timesheet_status, 'submitted'::timesheet_status]))
)
WITH CHECK (
  has_role(auth.uid(), 'collaborator'::app_role) 
  AND (employee_id = get_user_employee_id(auth.uid()))
);

COMMENT ON POLICY "Collaborators can update their own timesheets" ON public.timesheets IS 
'Allows collaborators to update their own timesheets when in draft, rejected, or submitted status. This enables them to submit drafts, resubmit rejected timesheets, and update submitted ones if needed.';