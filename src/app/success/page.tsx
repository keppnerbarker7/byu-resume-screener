'use client'
import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

interface TopFix {
  priority: number
  issue: string
  fix: string
  impact: string
}

interface BulletRewrite {
  original: string
  rewritten: string
  whyBetter: string
}

interface ReportData {
  fitScore: number
  fitRationale: string
  track: string
  topFixes: TopFix[]
  keywordGaps: string[]
  bulletRewrites: BulletRewrite[]
  missionFeedback: string | null
  gpaFeedback: string | null
  formatIssues: string[]
  strengthSpotlight: string
  oneLineVerdict: string
}

function ScoreRing({ score }: { score: number }) {
  const radius = 40
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (circumference * score) / 10
  const color = score >= 8 ? '#16a34a' : score >= 6 ? '#2563eb' : score >= 4 ? '#d97706' : '#dc2626'

  return (
    <div className="flex flex-col items-center">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x="50" y="45" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#111827">
          {score}
        </text>
        <text x="50" y="62" textAnchor="middle" fontSize="11" fill="#6b7280">
          /10
        </text>
      </svg>
      <span className="text-sm font-medium text-gray-600 mt-1">ATS Fit Score</span>
    </div>
  )
}

function ReportView({ report }: { report: ReportData }) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="bg-navy rounded-2xl p-6 mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold">Resume Analysis Complete</h1>
          <p className="text-blue-200 text-sm mt-1">{report.track}</p>
        </div>
        <ScoreRing score={report.fitScore} />
      </div>

      {/* Verdict */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 mb-6">
        <p className="text-sm font-semibold text-amber-800 mb-1">Top Priority</p>
        <p className="text-amber-700 font-medium">{report.oneLineVerdict}</p>
      </div>

      {/* Fit rationale */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-2">Score Breakdown</h2>
        <p className="text-sm text-gray-600">{report.fitRationale}</p>
      </div>

      {/* Top 3 Fixes */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Top 3 Fixes</h2>
        <div className="space-y-5">
          {report.topFixes.map((fix) => (
            <div key={fix.priority} className="flex gap-4">
              <span className="flex-shrink-0 w-7 h-7 bg-navy text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">
                {fix.priority}
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">{fix.issue}</p>
                <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  <p className="text-xs font-medium text-blue-800 mb-0.5">Fix</p>
                  <p className="text-sm text-blue-900">{fix.fix}</p>
                </div>
                <p className="text-xs text-gray-400 mt-2">{fix.impact}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bullet Rewrites */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Rewritten Bullets</h2>
        <div className="space-y-5">
          {report.bulletRewrites.map((bw, i) => (
            <div key={i}>
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-2">
                <p className="text-xs font-medium text-red-700 mb-0.5">Before</p>
                <p className="text-sm text-red-900">{bw.original}</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-1">
                <p className="text-xs font-medium text-green-700 mb-0.5">After</p>
                <p className="text-sm text-green-900">{bw.rewritten}</p>
              </div>
              <p className="text-xs text-gray-400 pl-1">{bw.whyBetter}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Keyword Gaps */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Missing Keywords</h2>
        <p className="text-xs text-gray-500 mb-3">These appear in the job description but not in your resume. Add them where accurate.</p>
        <div className="flex flex-wrap gap-2">
          {report.keywordGaps.map((kw) => (
            <span key={kw} className="bg-red-50 text-red-700 border border-red-200 text-xs font-medium px-3 py-1.5 rounded-full">
              {kw}
            </span>
          ))}
        </div>
      </div>

      {/* GPA & Mission (conditionally shown) */}
      {(report.gpaFeedback || report.missionFeedback) && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">BYU-Specific Checks</h2>
          {report.gpaFeedback && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">GPA</p>
              <p className="text-sm text-gray-600">{report.gpaFeedback}</p>
            </div>
          )}
          {report.missionFeedback && (
            <div>
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">Mission Experience</p>
              <p className="text-sm text-gray-600">{report.missionFeedback}</p>
            </div>
          )}
        </div>
      )}

      {/* Format Issues */}
      {report.formatIssues && report.formatIssues.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Format Issues</h2>
          <ul className="space-y-2">
            {report.formatIssues.map((issue, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">⚠</span>
                <span className="text-sm text-gray-600">{issue}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Strength */}
      <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 mb-8">
        <p className="text-sm font-semibold text-green-800 mb-1">✓ Strength Spotlight</p>
        <p className="text-sm text-green-700">{report.strengthSpotlight}</p>
      </div>

      {/* Back to form CTA */}
      <div className="text-center">
        <a
          href="/#analyze"
          className="inline-block bg-navy text-white font-semibold px-6 py-3 rounded-xl hover:bg-navy-light transition-colors text-sm"
        >
          Analyze Another Resume
        </a>
        <p className="text-xs text-gray-400 mt-3">Save this page — your report is only stored for 30 days.</p>
      </div>
    </div>
  )
}

function LoadingState() {
  const [dots, setDots] = useState('.')
  const [step, setStep] = useState(0)
  const steps = [
    'Reading your resume...',
    'Checking BYU formatting standards...',
    'Matching keywords to job description...',
    'Rewriting weak bullets...',
    'Scoring ATS compatibility...',
    'Finalizing your report...',
  ]

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '.' : d + '.'))
    }, 400)
    const stepInterval = setInterval(() => {
      setStep((s) => (s + 1) % steps.length)
    }, 4000)
    return () => {
      clearInterval(dotsInterval)
      clearInterval(stepInterval)
    }
  }, [])

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-navy rounded-2xl flex items-center justify-center mx-auto mb-6">
          <span className="text-white text-2xl font-bold">Y</span>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyzing your resume{dots}</h2>
        <p className="text-sm text-gray-500 mb-8">{steps[step]}</p>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div
            className="bg-navy h-1.5 rounded-full transition-all duration-1000"
            style={{ width: `${((step + 1) / steps.length) * 85}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-4">Usually takes 20–40 seconds</p>
      </div>
    </div>
  )
}

function SuccessPageContent() {
  const searchParams = useSearchParams()
  const submissionId = searchParams.get('submission_id')

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [report, setReport] = useState<ReportData | null>(null)
  const [pollCount, setPollCount] = useState(0)

  const poll = useCallback(async () => {
    if (!submissionId) {
      setStatus('error')
      return
    }

    try {
      const res = await fetch(`/api/report?submission_id=${submissionId}`)
      const data = await res.json()

      if (data.status === 'ready') {
        setReport(data.report)
        setStatus('ready')
      } else if (data.status === 'pending') {
        setPollCount((c) => c + 1)
      } else {
        setStatus('error')
      }
    } catch {
      setPollCount((c) => c + 1)
    }
  }, [submissionId])

  useEffect(() => {
    if (status === 'ready') return
    if (pollCount > 40) {
      setStatus('error')
      return
    }
    const delay = pollCount < 5 ? 3000 : 5000
    const timer = setTimeout(poll, delay)
    return () => clearTimeout(timer)
  }, [poll, pollCount, status])

  if (status === 'loading') return <LoadingState />

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-red-500 text-2xl">!</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-sm text-gray-500 mb-6">
            Your payment went through but the report timed out. Email{' '}
            <a href="mailto:keppnerbarker7@gmail.com" className="text-royal underline">
              keppnerbarker7@gmail.com
            </a>{' '}
            with your submission ID and we'll send your report manually.
          </p>
          {submissionId && (
            <p className="text-xs text-gray-400 font-mono bg-gray-100 rounded px-3 py-2">
              ID: {submissionId}
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-cream">
      <nav className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-navy rounded-sm flex items-center justify-center">
              <span className="text-white text-xs font-bold">Y</span>
            </div>
            <span className="font-semibold text-gray-900">BYU Resume Check</span>
          </div>
          <span className="text-sm text-green-600 font-medium">✓ Report ready</span>
        </div>
      </nav>
      {report && <ReportView report={report} />}
    </main>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <SuccessPageContent />
    </Suspense>
  )
}
