'use client'
import { useState } from 'react'

const SAMPLE_REPORT = {
  fitScore: 6,
  track: 'Investment Banking',
  oneLineVerdict: 'Three bullets have no numbers — fix those first.',
  topFixes: [
    {
      priority: 1,
      issue: 'GPA listed as "3.8" instead of "3.80/4.00"',
      fix: 'Change to "3.80/4.00" — BYU Finance Society requires X.XX/4.00 format',
      impact: 'Recruiters at Goldman and JP Morgan flag non-standard GPA formatting as a red flag from BYU',
    },
    {
      priority: 2,
      issue: '"Helped analyze financial statements" — weak verb, no outcome',
      fix: 'Rewrite: "Analyzed 12 financial statements to identify $2.3M in cost reduction opportunities, presented findings to CFO"',
      impact: 'Bulge bracket ATS systems filter for strong action verbs; "helped" signals supporting role, not leadership',
    },
    {
      priority: 3,
      issue: 'Mission listed under "Volunteer Experience" section',
      fix: 'Move mission to the Experience section — it belongs in reverse chronological order with your other roles',
      impact: 'Putting mission in a separate section signals you are apologizing for it; BYU standard treats it as a full work experience',
    },
  ],
  keywordGaps: ['DCF', 'financial modeling', 'Bloomberg', 'precedent transaction analysis', 'pitch book'],
  strengthSpotlight: 'Strong internship bullet structure in the Goldman analyst role — quantified impact with stakeholder effect is exactly the BYU Finance Society standard.',
}

export default function HomePage() {
  const [resume, setResume] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [product, setProduct] = useState<'single' | 'pack'>('single')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!resume.trim() || !jobDescription.trim()) {
      setError('Please paste both your resume and the job description.')
      return
    }
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jobDescription, product }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        setError(data.error || 'Something went wrong. Try again.')
        setLoading(false)
      }
    } catch {
      setError('Network error. Try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-cream">
      {/* Nav */}
      <nav className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-navy rounded-sm flex items-center justify-center">
              <span className="text-white text-xs font-bold">Y</span>
            </div>
            <span className="font-semibold text-gray-900">BYU Resume Check</span>
          </div>
          <span className="text-sm text-gray-500">AI analysis built for BYU students</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-royal text-sm font-medium px-4 py-2 rounded-full mb-6">
            <span>Tuned for BYU Marriott recruiting</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">
            Know exactly what's missing<br />before you submit.
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Paste your resume and a job description. Get an instant AI analysis — keyword gaps, rewritten bullets, ATS score, and a prioritized fix list. Built specifically for BYU recruiting pipelines.
          </p>
        </div>

        {/* Sample output */}
        <div className="mb-16">
          <p className="text-sm font-medium text-gray-500 text-center mb-6 uppercase tracking-wider">Sample Output</p>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-white font-semibold">Resume Analysis</span>
                <span className="ml-3 text-blue-200 text-sm">{SAMPLE_REPORT.track}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-200 text-sm">ATS Fit</span>
                <span className="bg-white text-navy font-bold text-lg px-3 py-1 rounded-lg">{SAMPLE_REPORT.fitScore}/10</span>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6">
                <span className="text-sm font-semibold text-amber-800">Verdict: </span>
                <span className="text-sm text-amber-700">{SAMPLE_REPORT.oneLineVerdict}</span>
              </div>
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Top 3 Fixes</h3>
                <div className="space-y-3">
                  {SAMPLE_REPORT.topFixes.map((fix) => (
                    <div key={fix.priority} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-navy text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">{fix.priority}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{fix.issue}</p>
                        <p className="text-sm text-gray-600 mt-1">{fix.fix}</p>
                        <p className="text-xs text-gray-400 mt-1">{fix.impact}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Missing Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_REPORT.keywordGaps.map((kw) => (
                    <span key={kw} className="bg-red-50 text-red-700 border border-red-200 text-xs font-medium px-3 py-1 rounded-full">{kw}</span>
                  ))}
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                <span className="text-sm font-semibold text-green-800">✓ Strength: </span>
                <span className="text-sm text-green-700">{SAMPLE_REPORT.strengthSpotlight}</span>
              </div>
            </div>
            <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 text-center">
              <p className="text-sm text-gray-400">Full report also includes: 3 rewritten bullets · mission formatting feedback · GPA check · format issues</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8" id="analyze">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyze your resume</h2>
          <p className="text-gray-500 text-sm mb-8">Paste plain text only — no PDF formatting. Takes about 30 seconds.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Resume <span className="text-gray-400">(paste plain text)</span>
              </label>
              <textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                rows={12}
                placeholder="Paste your full resume here..."
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">{resume.length} / 8,000 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Description <span className="text-gray-400">(paste the full posting)</span>
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={8}
                placeholder="Paste the full job description here..."
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent resize-none"
              />
            </div>

            {/* Product selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Choose your plan</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setProduct('single')}
                  className={`border-2 rounded-xl p-4 text-left transition-all ${
                    product === 'single'
                      ? 'border-navy bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold text-gray-900">$5</div>
                  <div className="text-sm text-gray-600 mt-1">1 Report</div>
                  <div className="text-xs text-gray-400 mt-1">One resume, one job</div>
                </button>
                <button
                  type="button"
                  onClick={() => setProduct('pack')}
                  className={`border-2 rounded-xl p-4 text-left transition-all relative ${
                    product === 'pack'
                      ? 'border-navy bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">SAVE 20%</div>
                  <div className="font-semibold text-gray-900">$12</div>
                  <div className="text-sm text-gray-600 mt-1">3 Reports</div>
                  <div className="text-xs text-gray-400 mt-1">Use anytime, any job</div>
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy hover:bg-navy-light text-white font-semibold py-4 px-6 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-base"
            >
              {loading ? 'Redirecting to checkout...' : `Get My Analysis — ${product === 'single' ? '$5' : '$12'}`}
            </button>

            <p className="text-center text-xs text-gray-400">
              Secure checkout via Stripe · Instant delivery · No account required
            </p>
          </form>
        </div>

        {/* Social proof / trust */}
        <div className="mt-12 grid grid-cols-3 gap-6 text-center">
          {[
            { stat: 'BYU-specific', desc: 'Keywords, mission formatting, recruiter expectations' },
            { stat: '~30 seconds', desc: 'From payment to full report in your browser' },
            { stat: '90%+ margin', desc: 'Claude Haiku keeps costs low so price stays $5' },
          ].map((item) => (
            <div key={item.stat}>
              <div className="font-bold text-navy text-lg">{item.stat}</div>
              <div className="text-xs text-gray-500 mt-1">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
