-- Fix collaborator user role by linking to employee profile
-- This links the existing collaborator user to the matching employee record

UPDATE user_roles 
SET employee_id = (
  SELECT e.id 
  FROM employees e
  WHERE e.email = (
    SELECT au.email 
    FROM auth.users au 
    WHERE au.id = user_roles.user_id
  )
)
WHERE role = 'collaborator' AND employee_id IS NULL;

-- Add a constraint to ensure collaborators always have an employee_id
ALTER TABLE user_roles 
ADD CONSTRAINT check_collaborator_has_employee 
CHECK (role != 'collaborator' OR employee_id IS NOT NULL);