import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Calculate weighted score from answers and template
function calculateScore(answers: any[], template: any): number {
  if (!template.sections || answers.length === 0) return 0;

  let totalScore = 0;
  const scale = template.scale || { min: 1, max: 5 };
  const range = scale.max - scale.min;

  for (const section of template.sections) {
    const sectionAnswers = answers.filter(a => a.sectionId === section.id);
    if (sectionAnswers.length === 0) continue;

    let sectionScore = 0;
    let totalQuestionWeight = 0;

    for (const question of section.questions) {
      const answer = sectionAnswers.find(a => a.questionId === question.id);
      if (!answer || answer.rating === undefined) continue;

      const normalizedRating = (answer.rating - scale.min) / range;
      sectionScore += normalizedRating * question.weight;
      totalQuestionWeight += question.weight;
    }

    if (totalQuestionWeight > 0) {
      totalScore += (sectionScore / totalQuestionWeight) * section.weight;
    }
  }

  return Math.round(totalScore * 100 * 100) / 100; // 0-100 scale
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
    const pathParts = url.pathname.split('/').filter(Boolean);
    const reviewId = pathParts[pathParts.length - 1];
    const action = pathParts[pathParts.length - 1];

    // GET /perf-reviews?assignmentId=xxx
    if (req.method === 'GET') {
      const assignmentId = url.searchParams.get('assignmentId');
      
      let query = supabase
        .from('perf_reviews')
        .select('*');

      if (assignmentId) {
        query = query.eq('assignment_id', assignmentId);
      }

      const { data, error } = await query;
      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-reviews - Create review
    if (req.method === 'POST' && !reviewId.includes(':')) {
      const body = await req.json();
      
      const { data, error } = await supabase
        .from('perf_reviews')
        .insert({
          assignment_id: body.assignment_id,
          answers: body.answers || [],
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from('perf_audit').insert({
        entity: 'review',
        entity_id: data.id,
        action: 'create',
        actor_id: user.id,
      });

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // PATCH /perf-reviews/:id - Update review (autosave)
    if (req.method === 'PATCH') {
      const body = await req.json();
      
      const { data, error } = await supabase
        .from('perf_reviews')
        .update({ answers: body.answers })
        .eq('id', reviewId)
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /perf-reviews/:id:submit - Submit review
    if (req.method === 'POST' && action.includes(':submit')) {
      const id = pathParts[pathParts.length - 2];

      // Get review with template
      const { data: review, error: reviewError } = await supabase
        .from('perf_reviews')
        .select('*')
        .eq('id', id)
        .single();

      if (reviewError) throw reviewError;
      if (!review) throw new Error('Avaliação não encontrada');

      // Load assignment to get template_id
      const { data: assignment, error: assignmentError } = await supabase
        .from('perf_assignments')
        .select('template_id')
        .eq('id', review.assignment_id)
        .single();

      if (assignmentError) throw assignmentError;
      if (!assignment?.template_id) {
        throw new Error('Template não encontrado para esta avaliação');
      }

      // Load template definition
      const { data: template, error: templateError } = await supabase
        .from('perf_templates')
        .select('*')
        .eq('id', assignment.template_id)
        .single();

      if (templateError) throw templateError;
      if (!template) throw new Error('Template não encontrado');

      // Calculate score
      const score = calculateScore(review.answers, template);

      // Update review
      const { data, error } = await supabase
        .from('perf_reviews')
        .update({ 
          submitted_at: new Date().toISOString(),
          score: score,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Update assignment status
      await supabase
        .from('perf_assignments')
        .update({ status: 'submitted' })
        .eq('id', review.assignment_id);

      await supabase.from('perf_audit').insert({
        entity: 'review',
        entity_id: id,
        action: 'submit',
        actor_id: user.id,
        diff: { score },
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
