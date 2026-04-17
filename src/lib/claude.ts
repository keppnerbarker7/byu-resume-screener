import Anthropic from '@anthropic-ai/sdk'
import { SYSTEM_PROMPT, USER_PROMPT } from './prompt'
import type { ReportData } from './supabase'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function generateReport(resume: string, jobDescription: string): Promise<ReportData> {
  const message = await client.messages.create({
    model: 'claude-haiku-20240307', // Cost-efficient: ~$0.003 per report
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: USER_PROMPT(resume, jobDescription),
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude')

  // Extract JSON — Claude may wrap it in markdown code blocks
  const raw = content.text.trim()
  const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, raw]
  const jsonStr = jsonMatch[1] || raw

  try {
    return JSON.parse(jsonStr) as ReportData
  } catch {
    throw new Error(`Failed to parse Claude response: ${raw.slice(0, 200)}`)
  }
}
