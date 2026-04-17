import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// Poll for report completion — called from success page
export async function GET(req: NextRequest) {
  const submissionId = req.nextUrl.searchParams.get('submission_id')

  if (!submissionId) {
    return NextResponse.json({ error: 'Missing submission_id' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('submissions')
    .select('id, report, created_at')
    .eq('id', submissionId)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (!data.report) {
    return NextResponse.json({ status: 'pending' })
  }

  return NextResponse.json({ status: 'ready', report: data.report })
}
