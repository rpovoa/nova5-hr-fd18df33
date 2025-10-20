import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const authHeader = req.headers.get('Authorization')!;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /perf-templates - List templates
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('perf_templates')
        .select('*, clients(id, name)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-templates - Create or publish template
    if (req.method === 'POST') {
      const body = await req.json();

      // If action is publish
      if (body.action === 'publish' && body.id) {
        const { data, error } = await supabase
          .from('perf_templates')
          .update({ status: 'published' })
          .eq('id', body.id)
          .select()
          .single();

        if (error) throw error;

        await supabase.from('perf_audit').insert({
          entity: 'template',
          entity_id: body.id,
          action: 'publish',
          actor_id: user.id,
        });

        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Create new template
      const { data, error } = await supabase
        .from('perf_templates')
        .insert({
          name: body.name,
          client_id: body.client_id || null,
          scale: body.scale || { min: 1, max: 5 },
          sections: body.sections || [],
          status: 'draft',
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'template',
        entity_id: data.id,
        action: 'create',
        actor_id: user.id,
        diff: { created: data },
      });

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
