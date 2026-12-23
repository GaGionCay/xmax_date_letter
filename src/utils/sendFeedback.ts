import type { Selections } from '../types/invite'
import { summarize } from './summary'

/** Emails an optional note, with the chosen place and day for context. */
export async function sendFeedback(feedback: string, selections: Selections) {
  const { where, when } = summarize(selections)
  const response = await fetch('/api/send-invite', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'feedback', feedback, where, when }),
    signal: AbortSignal.timeout(20_000),
  })
  const result: { ok?: boolean } = await response.json()
  if (!response.ok || !result.ok) throw new Error(`send-invite answered ${response.status}`)
}
