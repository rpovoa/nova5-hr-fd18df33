-- Add additional columns to employees table for complete information
ALTER TABLE public.employees 
ADD COLUMN surname TEXT,
ADD COLUMN mobile_phone TEXT,
ADD COLUMN birth_day DATE,
ADD COLUMN gender TEXT,
ADD COLUMN marital_status TEXT,
ADD COLUMN nationality TEXT,
ADD COLUMN street TEXT,
ADD COLUMN street_number TEXT,
ADD COLUMN city TEXT,
ADD COLUMN country TEXT,
ADD COLUMN zip_code TEXT,
ADD COLUMN start_date DATE,
ADD COLUMN rate DECIMAL(10,2),
ADD COLUMN full_address TEXT;