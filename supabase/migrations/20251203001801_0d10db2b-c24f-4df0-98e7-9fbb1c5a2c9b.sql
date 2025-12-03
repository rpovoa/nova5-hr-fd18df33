-- Create table for platform-only users (admins/gestores que não são funcionários)
CREATE TABLE public.platform_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  username text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Garantir que cada utilizador e cada username são únicos
CREATE UNIQUE INDEX platform_users_user_id_key ON public.platform_users(user_id);
CREATE UNIQUE INDEX platform_users_username_key ON public.platform_users(username);

-- Ativar RLS
ALTER TABLE public.platform_users ENABLE ROW LEVEL SECURITY;

-- Política para lookup de username no login (como em employees)
CREATE POLICY "Allow username lookup for platform login"
ON public.platform_users
FOR SELECT
USING (username IS NOT NULL);

-- Política para permitir que admins gerem estes registos (para futuro CRUD na app)
CREATE POLICY "Admins can manage platform users"
ON public.platform_users
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
