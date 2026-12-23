import type { Selections } from '../types/invite'
import { summarize } from './summary'

/** Resolves only once the server says the email went out. */
export async function sendInvite(selections: Selections) {
  const submittedAt = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const response = await fetch('/api/send-invite', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...summarize(selections), submittedAt }),
    signal: AbortSignal.timeout(20_000),
  })
  const result: { ok?: boolean } = await response.json()
  if (!response.ok || !result.ok) throw new Error(`send-invite answered ${response.status}`)
}
