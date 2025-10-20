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
    const cycleId = url.searchParams.get('cycleId');

    // GET /perf-assignments?cycleId=xxx
    if (req.method === 'GET') {
      let query = supabase
        .from('perf_assignments')
        .select(`
          *,
          perf_cycles(name, status),
          perf_reviews(id, submitted_at, score),
          evaluated:employees!perf_assignments_evaluated_id_fkey(id, name, email),
          evaluator:employees!perf_assignments_evaluator_id_fkey(id, name, email)
        `);

      if (cycleId) {
        query = query.eq('cycle_id', cycleId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-assignments - Bulk create assignments
    if (req.method === 'POST') {
      const body = await req.json();
      console.log('Creating assignments:', body);
      
      const assignments = [];
      
      // Process each evaluated_id
      for (const evaluatedId of body.evaluated_ids) {
        // Self-assessment
        if (body.include_self) {
          assignments.push({
            cycle_id: body.cycle_id,
            evaluated_id: evaluatedId,
            evaluator_id: evaluatedId,
            kind: 'self',
            due_at: body.due_at || null,
            status: 'pending',
          });
        }
        
        // Manager/designated assessment
        if (body.include_manager && body.evaluator_id) {
          assignments.push({
            cycle_id: body.cycle_id,
            evaluated_id: evaluatedId,
            evaluator_id: body.evaluator_id,
            kind: 'designated',
            due_at: body.due_at || null,
            status: 'pending',
          });
        }
      }

      const { data, error } = await supabase
        .from('perf_assignments')
        .insert(assignments)
        .select();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'assignment',
        entity_id: body.cycle_id,
        action: 'bulk_create',
        actor_id: user.id,
        diff: { count: assignments.length },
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
