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

    // GET /perf-assignments?templateId=xxx
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const templateId = url.searchParams.get('templateId');

      let query = supabase
        .from('perf_assignments')
        .select(`
          *,
          perf_reviews(id, submitted_at, score)
        `);

      if (templateId) {
        query = query.eq('template_id', templateId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;

      const assignments = data || [];

      // Manually load template information since there is no FK relationship
      const templateIds = Array.from(
        new Set(
          assignments
            .map((a: any) => a.template_id)
            .filter((id: string | null) => !!id),
        ),
      );

      let templatesById: Record<string, any> = {};

      if (templateIds.length > 0) {
        const { data: templates, error: templatesError } = await supabase
          .from('perf_templates')
          .select('id, name, status')
          .in('id', templateIds as string[]);

        if (templatesError) throw templatesError;

        templatesById = Object.fromEntries(
          (templates || []).map((t: any) => [t.id, t]),
        );
      }

      const enriched = assignments.map((a: any) => ({
        ...a,
        perf_templates: templatesById[a.template_id] || null,
      }));

      return new Response(JSON.stringify(enriched), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-assignments - Bulk create assignments
    if (req.method === 'POST') {
      const body = await req.json();
      console.log('Creating assignments:', body);
      
      const assignments = body.employee_ids.map((employeeId: string) => ({
        template_id: body.template_id,
        employee_id: employeeId,
        due_at: body.due_at || null,
        status: 'pending',
      }));

      const { data, error } = await supabase
        .from('perf_assignments')
        .insert(assignments)
        .select();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'assignment',
        entity_id: body.template_id,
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
