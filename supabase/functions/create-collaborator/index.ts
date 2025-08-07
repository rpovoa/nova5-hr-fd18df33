import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateCollaboratorRequest {
  email: string;
  name: string;
  surname: string;
  role: string;
  client: string;
  contract_type: string;
  mobile_phone?: string;
  birth_day?: string;
  gender?: string;
  marital_status?: string;
  nationality?: string;
  street?: string;
  street_number?: string;
  city?: string;
  country?: string;
  zip_code?: string;
  start_date?: string;
  rate?: number;
}

const generateTemporaryPassword = (): string => {
  // Generate a secure temporary password with mixed characters
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  
  // Ensure at least one of each type
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // Uppercase
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // Lowercase  
  password += '0123456789'[Math.floor(Math.random() * 10)]; // Number
  password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // Special char
  
  // Fill the rest randomly
  for (let i = 4; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role key for admin operations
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

    // Parse request body
    const requestData: CreateCollaboratorRequest = await req.json();
    console.log('Creating collaborator:', requestData.email);

    // Generate temporary password
    const temporaryPassword = generateTemporaryPassword();
    console.log('Generated temporary password for:', requestData.email);

    // Create user in Supabase Auth
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: requestData.email,
      password: temporaryPassword,
      email_confirm: true, // Skip email confirmation
      user_metadata: {
        name: requestData.name,
        surname: requestData.surname,
        force_password_change: true // Mark for mandatory password change
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      throw authError;
    }

    console.log('Auth user created:', authUser.user?.id);

    // Create employee record
    const employeeData = {
      name: requestData.name,
      email: requestData.email,
      role: requestData.role,
      client: requestData.client,
      contract_type: requestData.contract_type,
      surname: requestData.surname,
      mobile_phone: requestData.mobile_phone,
      birth_day: requestData.birth_day,
      gender: requestData.gender,
      marital_status: requestData.marital_status,
      nationality: requestData.nationality,
      street: requestData.street,
      street_number: requestData.street_number,
      city: requestData.city,
      country: requestData.country,
      zip_code: requestData.zip_code,
      start_date: requestData.start_date,
      rate: requestData.rate,
      avatar_url: '',
      registration_status: 'não confirmado',
      temporary_password: temporaryPassword
    };

    const { data: employee, error: employeeError } = await supabaseAdmin
      .from('employees')
      .insert([employeeData])
      .select()
      .single();

    if (employeeError) {
      console.error('Error creating employee:', employeeError);
      // If employee creation fails, clean up the auth user
      await supabaseAdmin.auth.admin.deleteUser(authUser.user!.id);
      throw employeeError;
    }

    console.log('Employee created:', employee.id);

    // Create user role record
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .insert([{
        user_id: authUser.user!.id,
        role: 'collaborator',
        employee_id: employee.id
      }]);

    if (roleError) {
      console.error('Error creating user role:', roleError);
      // Clean up on error
      await supabaseAdmin.auth.admin.deleteUser(authUser.user!.id);
      await supabaseAdmin.from('employees').delete().eq('id', employee.id);
      throw roleError;
    }

    console.log('User role created for:', authUser.user!.id);

    return new Response(
      JSON.stringify({
        success: true,
        employee: employee,
        auth_user_id: authUser.user!.id,
        temporary_password: temporaryPassword,
        email: requestData.email
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );

  } catch (error: any) {
    console.error('Error in create-collaborator function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Unknown error occurred',
        details: error 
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