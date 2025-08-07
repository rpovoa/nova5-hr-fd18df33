-- Create an employee record for the collaborator user or update the existing record
-- Let's link the collaborator to the João employee record

UPDATE user_roles 
SET employee_id = '1f5b7c98-d21b-48b0-bd9d-8e33a91092cd'
WHERE role = 'collaborator' AND user_id = 'e9ad7ef1-fdb5-4db4-a049-603383e007e8';

-- Now add a constraint to ensure collaborators always have an employee_id
ALTER TABLE user_roles 
ADD CONSTRAINT check_collaborator_has_employee 
CHECK (role != 'collaborator' OR employee_id IS NOT NULL);