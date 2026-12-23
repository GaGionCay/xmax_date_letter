// Turns the chosen ids into the words shown on Page 4 and sent in the email.
import { activityOptions, dayOptions, foodOptions, placeOptions } from '../data/dateOptions'
import type { InvitePayload, Option, Selections } from '../types/invite'
import { formatDate, visibleGroups } from './selections'

const labels = (options: Option[], ids: string[]) =>
  options.filter((o) => ids.includes(o.id)).map((o) => (o.emoji ? `${o.emoji} ${o.label}` : o.label))

export function summarize(selections: Selections): InvitePayload {
  const { place, whereSubSelections: sub, day } = selections

  const whereSubDetails = (place ? visibleGroups(place, sub.picks) : []).flatMap((group) => {
    const note = sub.notes[group.id]?.trim()
    const revealedBy = group.note?.revealedBy
    const chosen = group.options
      .filter((o) => sub.picks[group.id]?.includes(o.id))
      // "Other" is replaced by what was typed, when something was.
      .map((o) => (o.id === revealedBy && note ? { ...o, label: note } : o))
    const parts = labels(chosen, chosen.map((o) => o.id))
    if (note && !revealedBy) parts.push(note)
    return parts.length ? [{ label: group.summary, value: parts.join(', ') }] : []
  })

  return {
    where: labels(placeOptions, place ? [place] : []).join(''),
    whereSubDetails,
    eat: labels(foodOptions, selections.foods),
    activities: labels(activityOptions, selections.activities),
    when: day === 'other' ? formatDate(selections.customDate) : labels(dayOptions, day ? [day] : []).join(''),
    note: selections.note.trim(),
  }
}
