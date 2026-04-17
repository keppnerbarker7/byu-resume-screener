import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { supabase } from '@/lib/supabase'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const BASE_URL = process.env.NEXT_PUBLIC_URL!

export async function POST(req: NextRequest) {
  const { resume, jobDescription, product } = await req.json()

  if (!resume?.trim() || !jobDescription?.trim()) {
    return NextResponse.json({ error: 'Resume and job description are required' }, { status: 400 })
  }

  if (resume.length > 8000) {
    return NextResponse.json({ error: 'Resume is too long. Please paste plain text only.' }, { status: 400 })
  }

  // Save submission to Supabase first so we can attach it to the Stripe session
  const { data: submission, error } = await supabase
    .from('submissions')
    .insert({
      resume_text: resume.trim(),
      job_description: jobDescription.trim(),
      product: product || 'single',
      credits_remaining: product === 'pack' ? 3 : 1,
      report: null,
    })
    .select()
    .single()

  if (error || !submission) {
    console.error('Supabase error:', error)
    return NextResponse.json({ error: 'Failed to save submission' }, { status: 500 })
  }

  // Create Stripe Checkout session
  const isSingleReport = !product || product === 'single'
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: isSingleReport ? 'BYU Resume Analysis — 1 Report' : 'BYU Resume Analysis — 3-Report Pack',
            description: isSingleReport
              ? 'AI-powered resume gap analysis tuned for BYU recruiting. Instant delivery.'
              : '3 reports to use anytime. Covers multiple job applications.',
          },
          unit_amount: isSingleReport ? 500 : 1200, // $5.00 or $12.00
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}&submission_id=${submission.id}`,
    cancel_url: `${BASE_URL}/?cancelled=true`,
    metadata: {
      submission_id: submission.id,
      product: product || 'single',
    },
  })

  return NextResponse.json({ url: session.url })
}
