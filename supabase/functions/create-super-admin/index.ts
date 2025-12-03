import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateSuperAdminRequest {
  email: string;
  password: string;
  name: string;
  username?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { email, password, name, username } = await req.json() as CreateSuperAdminRequest;

    console.log('Creating super admin:', { email, name });

    // Generate username if not provided
    const generatedUsername = username || `${name.toLowerCase().replace(/\s+/g, '-')}-${Math.floor(Math.random() * 10000)}`;

    // 1. Create or reuse auth user
    let userId: string | null = null;
    let createdNewUser = false;

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name,
        force_password_change: false,
      },
    });

    if (authError) {
      console.error('Error creating auth user:', authError);

      // If the email já existe, reutilizamos esse utilizador em vez de falhar
      if ((authError as any).code === 'email_exists') {
        console.log('User already exists, trying to reuse existing auth user');

        const { data: usersData, error: listError } =
          await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 100 });

        if (listError) {
          console.error('Error listing users to find existing email:', listError);
          throw listError;
        }

        const existingUser = usersData?.users?.find(
          (u: any) => u.email?.toLowerCase() === email.toLowerCase(),
        );

        if (!existingUser) {
          console.error('Email reported as existing but user not found via listUsers');
          throw authError;
        }

        userId = existingUser.id;

        // Opcional: atualizar password e metadados para este utilizador
        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
          password,
          email_confirm: true,
          user_metadata: {
            name,
            force_password_change: false,
          },
        });

        if (updateError) {
          console.error('Error updating existing auth user:', updateError);
          throw updateError;
        }

        console.log('Reused existing auth user:', userId);
      } else {
        throw authError;
      }
    } else if (authData?.user?.id) {
      createdNewUser = true;
      userId = authData.user.id;
      console.log('Auth user created:', userId);
    }

    if (!userId) {
      throw new Error('Could not determine auth user id');
    }

    // 2. Create employee record
    // 2. Create platform user record (admin/gestor que não é funcionário)
    const { data: platformUser, error: platformError } = await supabaseAdmin
      .from('platform_users')
      .insert({
        user_id: userId,
        name,
        email,
        username: generatedUsername
      })
      .select()
      .single();

    if (platformError) {
      console.error('Error creating platform user:', platformError);
      // Cleanup: only delete auth user if we just created it in this request
      if (createdNewUser && userId) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
      }
      throw platformError;
    }

    console.log('Platform user created:', platformUser.id);

    // 3. Create user_roles record
    // 3. Garantir que existe registo em user_roles (admin)
    const { data: existingRole, error: existingRoleError } = await supabaseAdmin
      .from('user_roles')
      .select('id')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();

    if (existingRoleError) {
      console.error('Error checking existing user role:', existingRoleError);
      // Cleanup do platform_user criado nesta chamada
      await supabaseAdmin.from('platform_users').delete().eq('id', platformUser.id);
      if (createdNewUser && userId) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
      }
      throw existingRoleError;
    }

    if (!existingRole) {
      const { error: roleError } = await supabaseAdmin
        .from('user_roles')
        .insert({
          user_id: userId,
          employee_id: null,
          role: 'admin'
        });

      if (roleError) {
        console.error('Error creating user role:', roleError);
        // Cleanup
        await supabaseAdmin.from('platform_users').delete().eq('id', platformUser.id);
        if (createdNewUser && userId) {
          await supabaseAdmin.auth.admin.deleteUser(userId);
        }
        throw roleError;
      }
    }

    console.log('Super admin created successfully');

    return new Response(
      JSON.stringify({
        success: true,
        user_id: userId,
        platform_user_id: platformUser.id,
        email,
        username: generatedUsername,
        temporary_password: password
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in create-super-admin:', error);
    const message =
      typeof error?.message === 'string'
        ? error.message
        : typeof error?.code === 'string'
          ? error.code
          : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
