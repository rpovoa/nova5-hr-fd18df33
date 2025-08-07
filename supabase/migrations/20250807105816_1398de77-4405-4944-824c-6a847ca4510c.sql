-- Add admin_comments field to timesheets table
ALTER TABLE public.timesheets 
ADD COLUMN admin_comments text;