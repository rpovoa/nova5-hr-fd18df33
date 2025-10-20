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
        .select('*, perf_cycles(name, status), perf_reviews(id, submitted_at, score)');

      if (cycleId) {
        query = query.eq('cycle_id', cycleId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-assignments:bulk - Bulk create assignments
    if (req.method === 'POST') {
      const body = await req.json();
      
      if (body.bulk) {
        // Bulk creation for cycle
        const assignments = [];
        
        for (const assignment of body.assignments) {
          assignments.push({
            cycle_id: body.cycle_id,
            evaluated_id: assignment.evaluated_id,
            evaluator_id: assignment.evaluator_id || null,
            kind: assignment.kind,
            due_at: assignment.due_at || null,
            status: 'pending',
          });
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
      } else {
        // Single assignment creation
        const { data, error } = await supabase
          .from('perf_assignments')
          .insert({
            cycle_id: body.cycle_id,
            evaluated_id: body.evaluated_id,
            evaluator_id: body.evaluator_id || null,
            kind: body.kind,
            due_at: body.due_at || null,
            status: 'pending',
          })
          .select()
          .single();

        if (error) throw error;

        await supabase.from('perf_audit').insert({
          entity: 'assignment',
          entity_id: data.id,
          action: 'create',
          actor_id: user.id,
        });

        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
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
