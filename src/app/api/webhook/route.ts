import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { supabase } from '@/lib/supabase'
import { generateReport } from '@/lib/claude'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.Checkout.Session
  const submissionId = session.metadata?.submission_id

  if (!submissionId) {
    console.error('No submission_id in metadata')
    return NextResponse.json({ error: 'Missing submission_id' }, { status: 400 })
  }

  // Fetch the submission
  const { data: submission, error: fetchError } = await supabase
    .from('submissions')
    .select('*')
    .eq('id', submissionId)
    .single()

  if (fetchError || !submission) {
    console.error('Submission not found:', fetchError)
    return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
  }

  // Generate report via Claude
  try {
    const report = await generateReport(submission.resume_text, submission.job_description)

    // Save report back to Supabase
    await supabase
      .from('submissions')
      .update({ report, stripe_session_id: session.id })
      .eq('id', submissionId)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Claude generation failed:', err)
    // Mark as failed so we can debug
    await supabase
      .from('submissions')
      .update({ report: { error: String(err) } as any })
      .eq('id', submissionId)
    return NextResponse.json({ error: 'Report generation failed' }, { status: 500 })
  }
}
