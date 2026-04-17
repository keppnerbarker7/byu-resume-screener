import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | null = null

export function getSupabase() {
  if (_client) return _client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY')
  _client = createClient(url, key)
  return _client
}

// Backward-compat alias used in existing route files
export const supabase = {
  from: (...args: Parameters<SupabaseClient['from']>) => getSupabase().from(...args),
}

export type Submission = {
  id: string
  session_id: string
  resume_text: string
  job_description: string
  report: ReportData | null
  product: 'single' | 'pack'
  credits_remaining: number
  created_at: string
}

export type ReportData = {
  fitScore: number
  fitRationale: string
  track: string
  topFixes: Array<{ priority: number; issue: string; fix: string; impact: string }>
  keywordGaps: string[]
  bulletRewrites: Array<{ original: string; rewritten: string; whyBetter: string }>
  missionFeedback: string | null
  gpaFeedback: string | null
  formatIssues: string[]
  strengthSpotlight: string
  oneLineVerdict: string
}
