import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { 
      type, 
      employeeId, 
      employeeName, 
      action, 
      link 
    } = await req.json()

    console.log('Creating notifications for:', { type, employeeId, employeeName, action, link })

    // Get auth header to verify user
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    // Get the current user
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token)
    
    if (userError || !user) {
      throw new Error('User not authenticated')
    }

    // Check if user is admin
    const { data: userRoleData } = await supabaseClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    const isAdmin = userRoleData?.role === 'admin'

    let notificationsToCreate = []

    // Define title and message based on type and action
    let title = ''
    let message = ''

    switch(type) {
      case 'document':
        if (action === 'upload') {
          title = 'Novo Documento'
          message = `${employeeName} enviou um novo documento`
        }
        break
      case 'timesheet':
        if (action === 'submit') {
          title = 'Novo Timesheet'
          message = `${employeeName} submeteu um timesheet para aprovação`
        } else if (action === 'approve') {
          title = 'Timesheet Aprovado'
          message = 'Seu timesheet foi aprovado'
        } else if (action === 'reject') {
          title = 'Timesheet Rejeitado'
          message = 'Seu timesheet foi rejeitado. Verifique os comentários.'
        }
        break
      case 'absence':
        if (action === 'submit') {
          title = 'Nova Ausência'
          message = `${employeeName} solicitou uma ausência`
        } else if (action === 'approve') {
          title = 'Ausência Aprovada'
          message = 'Sua solicitação de ausência foi aprovada'
        } else if (action === 'reject') {
          title = 'Ausência Rejeitada'
          message = 'Sua solicitação de ausência foi rejeitada. Verifique os comentários.'
        }
        break
      case 'review':
        if (action === 'assign') {
          title = 'Nova Avaliação Atribuída'
          message = 'Uma nova avaliação de desempenho foi atribuída a você'
        } else if (action === 'submit') {
          title = 'Avaliação Submetida'
          message = `${employeeName} completou uma avaliação de desempenho`
        }
        break
    }

    if (isAdmin) {
      // Admin action - notify the employee if employeeId exists
      if (employeeId) {
        const { data: employeeRole } = await supabaseClient
          .from('user_roles')
          .select('user_id')
          .eq('employee_id', employeeId)
          .single()

        if (employeeRole) {
          notificationsToCreate.push({
            user_id: employeeRole.user_id,
            employee_id: employeeId,
            type,
            title,
            message,
            link,
            read: false
          })
        }
      }
    } else {
      // Collaborator action - notify all admins
      const { data: adminRoles } = await supabaseClient
        .from('user_roles')
        .select('user_id')
        .eq('role', 'admin')

      if (adminRoles && adminRoles.length > 0) {
        notificationsToCreate = adminRoles.map(admin => ({
          user_id: admin.user_id,
          employee_id: employeeId,
          type,
          title,
          message,
          link,
          read: false
        }))
      }
    }

    // Create all notifications
    if (notificationsToCreate.length > 0) {
      const { error: insertError } = await supabaseClient
        .from('notifications')
        .insert(notificationsToCreate)

      if (insertError) {
        console.error('Error creating notifications:', insertError)
        throw insertError
      }

      console.log(`Created ${notificationsToCreate.length} notification(s)`)
    }

    return new Response(
      JSON.stringify({ success: true, count: notificationsToCreate.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in create-notification function:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})