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

    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const cycleId = pathParts[pathParts.length - 1];
    const action = pathParts[pathParts.length - 1];

    // GET /perf-cycles - List cycles
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('perf_cycles')
        .select('*, perf_templates(name)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-cycles - Create cycle
    if (req.method === 'POST' && !cycleId.includes(':')) {
      const body = await req.json();
      
      const { data, error } = await supabase
        .from('perf_cycles')
        .insert({
          name: body.name,
          period_start: body.period_start,
          period_end: body.period_end,
          template_id: body.template_id,
          status: 'draft',
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Audit log
      await supabase.from('perf_audit').insert({
        entity: 'cycle',
        entity_id: data.id,
        action: 'create',
        actor_id: user.id,
        diff: { created: data },
      });

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-cycles/:id:publish - Publish cycle
    if (req.method === 'POST' && action.includes(':publish')) {
      const id = pathParts[pathParts.length - 2];

      const { data, error } = await supabase
        .from('perf_cycles')
        .update({ status: 'active' })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'cycle',
        entity_id: id,
        action: 'publish',
        actor_id: user.id,
      });

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-cycles/:id:close - Close cycle
    if (req.method === 'POST' && action.includes(':close')) {
      const id = pathParts[pathParts.length - 2];

      const { data, error } = await supabase
        .from('perf_cycles')
        .update({ status: 'closed' })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'cycle',
        entity_id: id,
        action: 'close',
        actor_id: user.id,
      });

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // PATCH /perf-cycles/:id - Update cycle
    if (req.method === 'PATCH') {
      const body = await req.json();
      
      const { data, error } = await supabase
        .from('perf_cycles')
        .update(body)
        .eq('id', cycleId)
        .select()
        .single();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'cycle',
        entity_id: cycleId,
        action: 'update',
        actor_id: user.id,
        diff: { updated: body },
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
