import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('NODE_ENV') === 'production' 
    ? 'https://fc6c3dc1-c6ce-4072-a611-4da9375682b2.lovableproject.com' 
    : '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChangePasswordRequest {
  new_password: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    );

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.error('Error getting user:', userError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    console.log('Changing password for user:', user.id);

    // Parse request body
    const { new_password }: ChangePasswordRequest = await req.json();

    // Enhanced password validation
    if (!new_password) {
      return new Response(
        JSON.stringify({ error: 'Password is required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Comprehensive password validation
    const passwordErrors = [];
    if (new_password.length < 8) passwordErrors.push('At least 8 characters');
    if (!/[A-Z]/.test(new_password)) passwordErrors.push('At least one uppercase letter');
    if (!/[a-z]/.test(new_password)) passwordErrors.push('At least one lowercase letter');
    if (!/\d/.test(new_password)) passwordErrors.push('At least one number');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(new_password)) passwordErrors.push('At least one special character');

    if (passwordErrors.length > 0) {
      return new Response(
        JSON.stringify({ 
          error: 'Password does not meet requirements',
          requirements: passwordErrors
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Use service role client to update password
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Update password and clear force_password_change flag
    const { data: updatedData, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      user.id,
      {
        password: new_password,
        user_metadata: {
          ...user.user_metadata,
          force_password_change: false
        }
      }
    );

    if (updateError) {
      console.error('Error updating password:', updateError);
      throw updateError;
    }

    if (!updatedData.user || updatedData.user.user_metadata?.force_password_change !== false) {
      throw new Error('Your password was updated, but the temporary-password requirement was not removed. Please contact an administrator.');
    }

    // Update employee registration status to confirmed
    const { error: employeeUpdateError } = await supabaseAdmin
      .from('employees')
      .update({ 
        registration_status: 'confirmado'
      })
      .eq('email', user.email);

    if (employeeUpdateError) {
      console.error('Error updating employee status:', employeeUpdateError);
      // Don't throw error here to avoid blocking password change
    }

    console.log('Password updated successfully for user:', user.id);

    return new Response(
      JSON.stringify({ success: true, message: 'Password updated successfully' }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );

  } catch (error: any) {
    console.error('Error in change-password function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Unknown error occurred' 
      }),
      {
        status: 500,
        headers: { 
          'Content-Type': 'application/json', 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);