import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function generateCSV(data: any[]): string {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const rows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return JSON.stringify(value);
      return `"${String(value).replace(/"/g, '""')}"`;
    }).join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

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
    const format = url.searchParams.get('format') || 'json';

    if (!cycleId) {
      return new Response(JSON.stringify({ error: 'cycleId required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /perf-reports/summary?cycleId=xxx&format=csv|json
    if (req.method === 'GET') {
      // Get all assignments and reviews for the cycle
      const { data: assignments, error: assignmentsError } = await supabase
        .from('perf_assignments')
        .select('*, perf_reviews(score, submitted_at)')
        .eq('cycle_id', cycleId);

      if (assignmentsError) throw assignmentsError;

      // Calculate summary
      const totalAssignments = assignments.length;
      const submittedAssignments = assignments.filter(a => 
        a.perf_reviews && a.perf_reviews.length > 0 && a.perf_reviews[0].submitted_at
      ).length;

      const scores = assignments
        .filter(a => a.perf_reviews && a.perf_reviews.length > 0 && a.perf_reviews[0].score)
        .map(a => a.perf_reviews[0].score);

      const avgScore = scores.length > 0 
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length 
        : 0;

      const summary = {
        cycle_id: cycleId,
        total_assignments: totalAssignments,
        submitted: submittedAssignments,
        pending: totalAssignments - submittedAssignments,
        completion_rate: totalAssignments > 0 ? (submittedAssignments / totalAssignments) * 100 : 0,
        average_score: Math.round(avgScore * 100) / 100,
        min_score: scores.length > 0 ? Math.min(...scores) : 0,
        max_score: scores.length > 0 ? Math.max(...scores) : 0,
      };

      // Detailed data for CSV
      const detailedData = assignments.map(a => ({
        evaluated_id: a.evaluated_id,
        evaluator_id: a.evaluator_id || 'N/A',
        kind: a.kind,
        status: a.status,
        score: a.perf_reviews && a.perf_reviews.length > 0 ? a.perf_reviews[0].score : 'N/A',
        submitted_at: a.perf_reviews && a.perf_reviews.length > 0 ? a.perf_reviews[0].submitted_at : 'N/A',
        due_at: a.due_at || 'N/A',
      }));

      if (format === 'csv') {
        const csv = generateCSV(detailedData);
        return new Response(csv, {
          headers: {
            ...corsHeaders,
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="cycle-${cycleId}-report.csv"`,
          },
        });
      }

      return new Response(JSON.stringify({ summary, details: detailedData }), {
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
