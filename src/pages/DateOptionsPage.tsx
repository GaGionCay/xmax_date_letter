import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Badge from '../components/Badge'
import DateField from '../components/DateField'
import OptionCard from '../components/OptionCard'
import PlaceDetailsPanel from '../components/PlaceDetailsPanel'
import { dayOptions, placeDetails, placeOptions } from '../data/dateOptions'
import type { PlaceId, Selections, SelectionErrors } from '../types/invite'
import { emptySubSelections, validate } from '../utils/selections'
import { sendInvite } from '../utils/sendInvite'

interface Props {
  selections: Selections
  onChange: (patch: Partial<Selections>) => void
  onConfirm: () => void
}

interface SectionProps {
  id: string
  title: string
  badge: string
  error?: string
  /** Highlights the card when the message is shown next to a field inside it. */
  invalid?: boolean
  children: ReactNode
}

function Section({ id, title, badge, error, invalid, children }: SectionProps) {
  return (
    <fieldset
      id={id}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`frosted rounded-3xl border-2 p-5 ${error || invalid ? 'border-red-600' : 'border-white/70'}`}
    >
      {/* float keeps the legend inside the card instead of on its border */}
      <legend className="float-left mb-4 flex w-full flex-wrap items-center justify-between gap-2">
        <span className="font-display text-xl text-rose-deep">
          <span aria-hidden="true" className="mr-2 text-base text-pine">❄</span>
          {title}
        </span>
        <Badge kind={badge.includes('Single') ? 'single' : 'multiple'}>{badge}</Badge>
      </legend>
      <div className="clear-both">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-3 text-sm font-bold text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  )
}

const GRID = 'grid gap-3 sm:grid-cols-2'

export default function DateOptionsPage({ selections, onChange, onConfirm }: Props) {
  const [attempted, setAttempted] = useState(false)
  const errors: SelectionErrors = attempted ? validate(selections) : {}
  const errorCount = Object.keys(errors).length
  const [sending, setSending] = useState(false)
  const [sendFailed, setSendFailed] = useState(false)
  // A ref blocks a second tap that arrives before the button re-renders as disabled.
  const inFlight = useRef(false)
  const dateInput = useRef<HTMLInputElement>(null)

  // Swapping sub-panels changes the height above the tapped card, so hold that card still.
  const anchor = useRef<{ id: PlaceId; top: number } | null>(null)
  const cardTop = (id: PlaceId) =>
    document.querySelector(`input[name="place"][value="${id}"]`)?.parentElement?.getBoundingClientRect().top

  function choosePlace(id: PlaceId) {
    const top = cardTop(id)
    if (top !== undefined) anchor.current = { id, top }
    onChange({ place: id, whereSubSelections: emptySubSelections(id) })
  }

  useLayoutEffect(() => {
    if (!anchor.current) return
    const top = cardTop(anchor.current.id)
    if (top !== undefined) window.scrollBy({ top: top - anchor.current.top, behavior: 'instant' })
    anchor.current = null
  }, [selections.place])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (inFlight.current) return
    const found = validate(selections)
    if (Object.keys(found).length === 0) {
      inFlight.current = true
      setSending(true)
      setSendFailed(false)
      try {
        await sendInvite(selections)
        onConfirm()
      } catch {
        setSendFailed(true)
      } finally {
        inFlight.current = false
        setSending(false)
      }
      return
    }
    setAttempted(true)
    const sectionId = found.place || found.whereSub ? 'place' : 'day'
    const section = document.getElementById(sectionId)
    section?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const target = sectionId === 'day' && found.customDate ? dateInput.current : section?.querySelector('input')
    target?.focus({ preventScroll: true })
  }

  return (
    <main className="mx-auto max-w-2xl px-4 pt-20 pb-16 [overflow-anchor:none]">
      <header className="text-center">
        <h1 tabIndex={-1} className="text-glow font-display text-3xl text-cream outline-none sm:text-4xl">
          Choose Our Date ❤️
        </h1>
        <p className="mt-2 text-glow font-script text-2xl text-[#ffd98a]">Pick whatever makes you smile.</p>
      </header>

      <form noValidate onSubmit={submit} inert={sending} aria-busy={sending} className="mt-8 space-y-6">
        <Section id="place" title="Where should we go?" badge="🎁 Single choice" error={errors.place}>
          {/* "dense" lets the next card fill the gap beside the selected one, above its panel. */}
          <div className={`${GRID} grid-flow-row-dense`}>
            {placeOptions.flatMap((option) => {
              const checked = selections.place === option.id
              const card = (
                <OptionCard
                  key={option.id}
                  type="radio"
                  name="place"
                  option={option}
                  checked={checked}
                  onChange={() => choosePlace(option.id)}
                />
              )
              if (!checked || !placeDetails[option.id]) return [card]
              return [
                card,
                <PlaceDetailsPanel
                  key={`${option.id}-details`}
                  place={option}
                  value={selections.whereSubSelections}
                  onChange={(whereSubSelections) => onChange({ whereSubSelections })}
                  error={errors.whereSub}
                />,
              ]
            })}
          </div>
        </Section>

        <Section id="day" title="When are you available?" badge="🎁 Single choice" error={errors.day} invalid={Boolean(errors.customDate)}>
          <div className="grid gap-3 sm:grid-cols-3">
            {dayOptions.map((option) => (
              <OptionCard
                key={option.id}
                type="radio"
                name="day"
                option={option}
                checked={selections.day === option.id}
                onChange={() => onChange({ day: option.id })}
              />
            ))}
          </div>
          {selections.day === 'other' && (
            <DateField
              value={selections.customDate}
              onChange={(customDate) => onChange({ customDate })}
              attempted={attempted}
              inputRef={dateInput}
            />
          )}
        </Section>

        <section className="frosted rounded-3xl border-2 border-white/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="note" className="font-display text-xl text-rose-deep">
              Any special requests?
            </label>
            <Badge kind="optional">Optional</Badge>
          </div>
          <textarea
            id="note"
            rows={4}
            maxLength={500}
            value={selections.note}
            onChange={(e) => onChange({ note: e.target.value })}
            placeholder="Tell me anything…"
            className="mt-4 w-full rounded-2xl border-2 border-petal bg-white p-4 focus:border-rose focus:outline-none"
          />
        </section>

        <div className="text-center">
          <p role="alert" className="text-glow mb-3 font-bold text-[#ffc9c2]">
            {errorCount > 0 && 'Almost there! Please finish the highlighted choices.'}
          </p>
          {sendFailed && (
            <p role="alert" className="text-glow mb-3 animate-rise font-semibold text-[#ffd9d2]">
              Couldn't send right now, please try again.
            </p>
          )}
          <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
            {sending ? 'Sending...' : 'Confirm Our Date 💗'}
          </button>
        </div>
      </form>
    </main>
  )
}
