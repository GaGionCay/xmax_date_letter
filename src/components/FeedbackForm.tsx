import { useRef, useState, type FormEvent } from 'react'
import type { Selections } from '../types/invite'
import { sendFeedback } from '../utils/sendFeedback'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const LABELS: Record<Status, string> = {
  idle: 'Send Feedback',
  sending: 'Sending…',
  sent: 'Sent!',
  error: 'Try again',
}

export default function FeedbackForm({ selections }: { selections: Selections }) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const inFlight = useRef(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const feedback = text.trim()
    if (!feedback || inFlight.current) return
    inFlight.current = true
    setStatus('sending')
    try {
      await sendFeedback(feedback, selections)
      setText('')
      setStatus('sent')
    } catch {
      setStatus('error') // the text stays, ready to send again
    } finally {
      inFlight.current = false
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-3xl border-2 border-gold bg-paper/90 p-4 text-left backdrop-blur-md">
      <label htmlFor="feedback" className="font-script text-xl text-rose">
        Anything else? <span className="font-sans text-sm text-ink/70">(optional)</span>
      </label>
      <textarea
        id="feedback"
        rows={3}
        maxLength={1000}
        value={text}
        readOnly={status === 'sending'}
        onChange={(e) => {
          setText(e.target.value)
          setStatus('idle')
        }}
        placeholder="Leave a note or feedback if you'd like..."
        className="mt-2 block w-full min-w-0 resize-y rounded-2xl border-2 border-petal bg-white px-4 py-3 focus:border-rose focus:outline-none"
      />
      {status === 'error' && (
        <p role="alert" className="mt-2 text-sm font-bold text-red-700">
          That didn’t send. Please check your connection and try again.
        </p>
      )}
      <button
        type="submit"
        disabled={!text.trim() || status === 'sending'}
        className="btn-primary mt-3 w-full disabled:hover:translate-y-0"
      >
        {LABELS[status]}
      </button>
      <span role="status" className="sr-only">
        {status === 'sent' ? 'Your note was sent.' : ''}
      </span>
    </form>
  )
}
