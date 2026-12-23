import FeedbackForm from '../components/FeedbackForm'
import FloatingHearts from '../components/FloatingHearts'
import { confirmationCopy } from '../data/dateOptions'
import { useTilt } from '../hooks/useTilt'
import type { Selections } from '../types/invite'
import { summarize } from '../utils/summary'

interface Props {
  selections: Selections
  onEdit: () => void
}

const orUpToYou = (items: string[]) => items.join(', ') || 'Up to you ♡'

export default function ConfirmationPage({ selections, onEdit }: Props) {
  const cardRef = useTilt<HTMLDivElement>(5)
  const summary = summarize(selections)
  const details = summary.whereSubDetails ?? []

  const rows = [['Where', orUpToYou([summary.where].filter(Boolean))]]
  if (summary.eat.length) rows.push(['Food', summary.eat.join(', ')])
  if (summary.activities.length) rows.push(['Plans', summary.activities.join(', ')])
  rows.push(['When', summary.when])
  if (summary.note) rows.push(['Your note', summary.note])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-20 text-center">
      <FloatingHearts />
      <div className="relative w-full max-w-lg animate-rise">
        <p aria-hidden="true" className="text-6xl">🎄</p>
        <h1 tabIndex={-1} className="mt-4 text-glow font-display text-3xl text-cream outline-none sm:text-4xl">
          {confirmationCopy.headline}
        </h1>

        <div className="mt-8 perspective-distant">
          <div ref={cardRef} className="tilt-3d">
            <div className="ambient-float">
              <dl className="divide-y divide-petal/60 rounded-3xl border-2 border-gold bg-paper/90 px-6 py-2 text-left shadow-[inset_0_1px_0_white,0_4px_8px_rgb(134_57_79/0.08),0_24px_48px_rgb(134_57_79/0.16)] backdrop-blur-md">
                {rows.map(([term, value]) => (
                  <div key={term} className="py-4 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-4">
                    <dt className="font-script text-xl text-rose">{term}</dt>
                    <dd className="min-w-0 font-semibold wrap-anywhere whitespace-pre-wrap">
                      {value}
                      {term === 'Where' && details.length > 0 && (
                        <ul className="mt-2 space-y-1 border-l-2 border-gold pl-3 text-sm font-normal">
                          {details.map(({ label, value: chosen }) => (
                            <li key={label}>
                              <span className="font-bold">{label}:</span> {chosen}
                            </li>
                          ))}
                        </ul>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <p className="text-glow mt-6 font-display text-lg text-cream italic">{confirmationCopy.thanks}</p>
        <FeedbackForm selections={selections} />
        <button
          type="button"
          onClick={onEdit}
          className="mt-6 min-h-11 px-4 text-glow text-sm font-semibold text-[#ffd98a] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-rose"
        >
          Change my choices
        </button>
      </div>
    </main>
  )
}
