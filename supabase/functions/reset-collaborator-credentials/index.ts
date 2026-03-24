import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface ResetCredentialsRequest {
  employee_id: string;
  new_username?: string;
  reset_password?: boolean;
}

const generateTemporaryPassword = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
  password += '0123456789'[Math.floor(Math.random() * 10)];
  password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
  for (let i = 4; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Verify the requesting user is admin
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (roleError || !roleData || roleData.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Forbidden: Admin access required' }),
        { status: 403, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { employee_id, new_username, reset_password }: ResetCredentialsRequest = await req.json();

    if (!employee_id) {
      return new Response(
        JSON.stringify({ error: 'employee_id is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get employee data
    const { data: employee, error: empError } = await supabaseAdmin
      .from('employees')
      .select('id, email, username')
      .eq('id', employee_id)
      .single();

    if (empError || !employee) {
      return new Response(
        JSON.stringify({ error: 'Employee not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Find the auth user by email
    const { data: authUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    const authUser = authUsers?.users?.find(u => u.email === employee.email);

    if (!authUser) {
      return new Response(
        JSON.stringify({ error: 'Auth user not found for this employee' }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const result: any = { success: true };

    // Update username if provided
    if (new_username && new_username.trim()) {
      const sanitizedUsername = new_username.trim().toLowerCase();

      // Check uniqueness across employees and platform_users
      const { data: existingEmployee } = await supabaseAdmin
        .from('employees')
        .select('id')
        .eq('username', sanitizedUsername)
        .neq('id', employee_id)
        .maybeSingle();

      const { data: existingPlatform } = await supabaseAdmin
        .from('platform_users')
        .select('id')
        .eq('username', sanitizedUsername)
        .maybeSingle();

      if (existingEmployee || existingPlatform) {
        return new Response(
          JSON.stringify({ error: 'Este código de acesso já está em uso. Escolha outro.' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      await supabaseAdmin
        .from('employees')
        .update({ username: sanitizedUsername })
        .eq('id', employee_id);

      result.new_username = sanitizedUsername;
    }

    // Reset password if requested
    if (reset_password) {
      const temporaryPassword = generateTemporaryPassword();

      await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        password: temporaryPassword,
        user_metadata: {
          ...authUser.user_metadata,
          force_password_change: true,
        },
      });

      // Set registration status back to não confirmado
      await supabaseAdmin
        .from('employees')
        .update({ registration_status: 'não confirmado' })
        .eq('id', employee_id);

      result.temporary_password = temporaryPassword;
    }

    console.log('Credentials reset successfully for employee:', employee_id);

    return new Response(
      JSON.stringify(result),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (error: any) {
    console.error('Error in reset-collaborator-credentials:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error occurred' }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
};

serve(handler);
