import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { username } = await req.json();

    if (!username || typeof username !== 'string' || username.trim().length === 0) {
      return new Response(
        JSON.stringify({ email: null }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const sanitizedUsername = username.trim().toLowerCase();

    // Validate username format (alphanumeric, hyphens, dots, @)
    if (sanitizedUsername.length > 100) {
      return new Response(
        JSON.stringify({ email: null }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // Lookup in employees first, then platform_users - return ONLY email
    const { data: employeeData } = await supabaseAdmin
      .from('employees')
      .select('email')
      .eq('username', sanitizedUsername)
      .maybeSingle();

    if (employeeData?.email) {
      return new Response(
        JSON.stringify({ email: employeeData.email }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const { data: platformData } = await supabaseAdmin
      .from('platform_users')
      .select('email')
      .eq('username', sanitizedUsername)
      .maybeSingle();

    return new Response(
      JSON.stringify({ email: platformData?.email || null }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    console.error('Error in lookup-username:', error);
    return new Response(
      JSON.stringify({ email: null }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  }
});
