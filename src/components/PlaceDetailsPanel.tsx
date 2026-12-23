import { placeDetails } from '../data/dateOptions'
import type { Option, PlaceId, SubOptionGroup, WhereSubSelections } from '../types/invite'
import Badge from './Badge'
import OptionCard from './OptionCard'

interface Props {
  place: Option<PlaceId>
  value: WhereSubSelections
  onChange: (value: WhereSubSelections) => void
  error?: string
}

/** Follow-up choices for the selected place, nested right under its card. */
export default function PlaceDetailsPanel({ place, value, onChange, error }: Props) {
  const groups = placeDetails[place.id]?.groups ?? []

  function pick(group: SubOptionGroup, optionId: string) {
    const current = value.picks[group.id] ?? []
    const next =
      group.type === 'single'
        ? [optionId]
        : current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId]
    const picks = { ...value.picks, [group.id]: next }
    const notes = { ...value.notes }
    // Hiding a text box or a follow-up also forgets what was entered in it.
    if (group.note?.revealedBy && !next.includes(group.note.revealedBy)) delete notes[group.id]
    let closed = group.followUp && !next.includes(group.followUp.optionId) ? group.followUp.group : undefined
    while (closed) {
      delete picks[closed.id]
      delete notes[closed.id]
      closed = closed.followUp?.group
    }
    onChange({ ...value, picks, notes })
  }

  function renderGroup(group: SubOptionGroup) {
    const picked = value.picks[group.id] ?? []
    return (
      <fieldset key={group.id} className="min-w-0">
        <legend className="float-left mb-2 flex w-full flex-wrap items-center justify-between gap-2">
          <span className="font-display text-lg text-rose-deep">{group.title}</span>
          <Badge kind={group.type}>{group.type === 'single' ? 'Single choice' : 'Multiple choice'}</Badge>
        </legend>
        {/* "dense" lets the next card fill the gap beside one that has opened a follow-up. */}
        <div className="clear-both grid grid-flow-row-dense gap-2 sm:grid-cols-2">
          {group.options.flatMap((option) => {
            const checked = picked.includes(option.id)
            const card = (
              <OptionCard
                key={option.id}
                compact
                type={group.type === 'single' ? 'radio' : 'checkbox'}
                name={`${place.id}-${group.id}`}
                option={option}
                checked={checked}
                onChange={() => pick(group, option.id)}
              />
            )
            if (!checked || group.followUp?.optionId !== option.id) return [card]
            return [
              card,
              <div
                key={`${option.id}-follow-up`}
                className="animate-rise rounded-2xl border-2 border-dashed border-gold bg-paper p-3 sm:col-span-2"
              >
                {renderGroup(group.followUp.group)}
              </div>,
            ]
          })}
        </div>
        {group.note && (!group.note.revealedBy || picked.includes(group.note.revealedBy)) && (
          <label className="mt-3 block animate-rise font-semibold">
            {group.note.label} <span className="text-sm font-normal">(optional)</span>
            <input
              type="text"
              maxLength={120}
              value={value.notes[group.id] ?? ''}
              onChange={(e) => onChange({ ...value, notes: { ...value.notes, [group.id]: e.target.value } })}
              // Enter would otherwise submit the whole page.
              onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
              placeholder={group.note.placeholder}
              className="mt-1 block min-h-11 w-full rounded-xl border-2 border-petal bg-white px-3 font-normal focus:border-rose focus:outline-none"
            />
          </label>
        )}
      </fieldset>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Details for ${place.label}`}
      className="animate-rise space-y-4 rounded-2xl border-2 border-gold/70 bg-cream p-4 shadow-inner sm:col-span-2"
    >
      {groups.map(renderGroup)}

      {error && <p className="text-sm font-bold text-red-700">{error}</p>}
    </div>
  )
}
