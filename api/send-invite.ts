// Vercel Serverless Function. It only uses plain Node request/response methods,
// so the dev server can run this same file (see vite.config.ts).
import type { IncomingMessage, ServerResponse } from 'node:http'
import nodemailer from 'nodemailer'
import type { InvitePayload } from '../src/types/invite.js'

type Request = IncomingMessage & { body?: unknown }

function reply(res: ServerResponse, status: number, data: object) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

/** Vercel has already parsed the body; otherwise it is read from the stream. */
async function readJson(req: Request): Promise<unknown> {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 20_000) throw new Error('Body too large')
  }
  return JSON.parse(raw)
}

// The endpoint is public, so everything is type-checked and length-limited.
const text = (value: unknown, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const list = (value: unknown) =>
  Array.isArray(value) ? value.slice(0, 20).map((v) => text(v)).filter(Boolean) : []

function clean(input: unknown): InvitePayload {
  const body = (input ?? {}) as Partial<Record<keyof InvitePayload, unknown>>
  const details = Array.isArray(body.whereSubDetails) ? body.whereSubDetails.slice(0, 10) : []
  return {
    where: text(body.where),
    whereSubDetails: details
      .map((d) => ({ label: text(d?.label, 60), value: text(d?.value, 600) }))
      .filter((d) => d.label && d.value),
    eat: list(body.eat),
    activities: list(body.activities),
    when: text(body.when),
    note: text(body.note, 1000),
    submittedAt: text(body.submittedAt, 80),
  }
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function compose(invite: InvitePayload) {
  const rows: [string, string][] = [['Where', invite.where]]
  for (const d of invite.whereSubDetails ?? []) rows.push([d.label, d.value])
  if (invite.eat.length) rows.push(['Food', invite.eat.join(', ')])
  if (invite.activities.length) rows.push(['Plans', invite.activities.join(', ')])
  rows.push(['When', invite.when])
  if (invite.note) rows.push(['Special request', invite.note])

  const sent = invite.submittedAt ? `Sent ${invite.submittedAt}` : ''
  const plain = ['She said yes! 💗', '', ...rows.map(([k, v]) => `${k}: ${v}`), '', sent].join('\n')
  const cells = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 16px 10px 0;color:#9b1c31;font-weight:bold;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td>` +
        `<td style="padding:10px 0;white-space:pre-wrap;word-break:break-word">${escapeHtml(v)}</td></tr>`,
    )
    .join('')
  const html = `<div style="background:#1f4d36;padding:24px;font-family:Georgia,serif;color:#3a2a22">
  <div style="max-width:520px;margin:0 auto;background:#fff6e4;border:3px solid #d4a24c;border-radius:16px;padding:28px">
    <h1 style="margin:0 0 16px;color:#6e1023;font-size:24px">🎄 She said yes! 💗</h1>
    <table style="border-collapse:collapse;width:100%;font-size:16px">${cells}</table>
    <p style="margin:20px 0 0;font-size:12px;color:#8a7560">${escapeHtml(sent)}</p>
  </div>
</div>`
  return { plain, html }
}

/** The optional note from the confirmation screen. */
async function sendFeedback(res: ServerResponse, body: Record<string, unknown>, user: string, pass: string) {
  const feedback = text(body.feedback, 1000)
  if (!feedback) return reply(res, 400, { error: '"feedback" is required' })
  const choices = [text(body.where), text(body.when)].filter(Boolean).join(' - ')
  const context = choices ? `About the date: ${choices}` : ''

  try {
    const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
    await transport.sendMail({
      from: `"Noel Letter" <${user}>`,
      to: process.env.TO_EMAIL || user,
      subject: `[Noel Date] Feedback${choices ? `: ${choices}` : ''}`.replace(/[\r\n]+/g, ' '),
      text: [feedback, '', context].join('\n'),
      html:
        `<div style="font-family:Georgia,serif;color:#3a2a22;font-size:16px">` +
        `<p style="white-space:pre-wrap;word-break:break-word">${escapeHtml(feedback)}</p>` +
        `<p style="font-size:12px;color:#8a7560">${escapeHtml(context)}</p></div>`,
    })
    return reply(res, 200, { ok: true })
  } catch (error) {
    console.error('send-invite feedback failed:', error)
    return reply(res, 502, { error: 'Could not send the email.' })
  }
}

export default async function handler(req: Request, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return reply(res, 405, { error: 'Method not allowed' })
  }

  const user = process.env.GMAIL_USER
  // Google shows App Passwords in groups of four; the spaces are not part of it.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  if (!user || !pass) {
    return reply(res, 500, { error: 'Email is not configured: set GMAIL_USER and GMAIL_APP_PASSWORD.' })
  }

  let body: unknown
  try {
    body = await readJson(req)
  } catch {
    return reply(res, 400, { error: 'Invalid JSON body' })
  }
  const fields = (body ?? {}) as Record<string, unknown>
  if (fields.type === 'feedback') return sendFeedback(res, fields, user, pass)

  const invite = clean(body)
  if (!invite.where || !invite.when) return reply(res, 400, { error: '"where" and "when" are required' })

  try {
    const { plain, html } = compose(invite)
    const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
    await transport.sendMail({
      from: `"Noel Letter" <${user}>`,
      to: process.env.TO_EMAIL || user,
      subject: `[Noel Date] Confirmed: ${invite.where} - ${invite.when}`.replace(/[\r\n]+/g, ' '),
      text: plain,
      html,
    })
    return reply(res, 200, { ok: true })
  } catch (error) {
    // Details stay in the server log; they can contain the address.
    console.error('send-invite failed:', error)
    return reply(res, 502, { error: 'Could not send the email.' })
  }
}
