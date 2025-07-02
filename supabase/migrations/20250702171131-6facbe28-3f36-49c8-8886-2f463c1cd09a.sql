-- Add additional columns to clients table for complete information
ALTER TABLE public.clients 
ADD COLUMN contact_person TEXT,
ADD COLUMN company_registration TEXT,
ADD COLUMN tax_number TEXT,
ADD COLUMN website TEXT,
ADD COLUMN notes TEXT;