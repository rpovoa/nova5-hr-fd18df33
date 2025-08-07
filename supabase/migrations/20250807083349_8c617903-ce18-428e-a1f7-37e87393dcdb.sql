-- First, let's update the collaborator user role to link with the correct employee
-- We'll match by email address since that's the common identifier

UPDATE user_roles 
SET employee_id = (
  SELECT e.id 
  FROM employees e
  INNER JOIN auth.users au ON e.email = au.email
  WHERE au.id = user_roles.user_id
)
WHERE role = 'collaborator' AND employee_id IS NULL;