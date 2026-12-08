import { createClient } from '@supabase/supabase-js'
import { sendDailyEmailSummary } from '@/lib/emails'
import { format } from 'date-fns'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(request: Request) {
  try {
    // For security, verify the request is coming from Supabase or a cron job
    // In production, you would verify a secret token

    const { userId, date } = await request.json()

    if (!userId || !date) {
      return Response.json(
        { error: 'Missing userId or date' },
        { status: 400 }
      )
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      return Response.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    // Fetch daily summary
    const { data: summary, error: summaryError } = await supabaseAdmin
      .from('daily_summary')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .single()

    if (summaryError || !summary) {
      return Response.json(
        { error: 'Daily summary not found' },
        { status: 404 }
      )
    }

    // Fetch transactions for that day
    const { data: transactions, error: transactionsError } = await supabaseAdmin
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('created_at', { ascending: false })

    if (transactionsError) {
      return Response.json(
        { error: 'Failed to fetch transactions' },
        { status: 500 }
      )
    }

    // Send email
    await sendDailyEmailSummary({
      userEmail: profile.email,
      emergencyEmail: profile.emergency_email,
      dailySummary: summary,
      transactions: transactions || [],
    })

    // Mark email as sent
    await supabaseAdmin
      .from('daily_summary')
      .update({ email_sent: true })
      .eq('id', summary.id)

    return Response.json(
      { message: 'Email sent successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Send email error:', error)
    return Response.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}

// You can call this endpoint manually or set up a cron job
// Example cron job (using an external service like EasyCron):
// POST http://your-app.com/api/send-daily-email
// Body: { "userId": "user-id", "date": "2024-01-15" }
//
// Or set up a Supabase Edge Function for scheduling
