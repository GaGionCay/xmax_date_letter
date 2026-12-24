import { activityOptions, dayOptions, foodOptions, placeDetails, placeOptions } from '../data/dateOptions'
import type {
  Option,
  PlaceId,
  Selections,
  SelectionErrors,
  Step,
  SubOptionGroup,
  WhereSubSelections,
} from '../types/invite'
import { dateProblem, isCalendarDate } from './date'

// Choices last across visits (localStorage). The current page only lasts for the
// tab (sessionStorage), so reloading stays put but a new visit starts at the envelope.
export const STORAGE_KEY = 'date-invitation:v1'
const STEP_KEY = 'date-invitation:step'

export const emptySubSelections = (place: PlaceId | null): WhereSubSelections => ({
  place,
  picks: {},
  notes: {},
})

export const emptySelections: Selections = {
  place: null,
  whereSubSelections: emptySubSelections(null),
  foods: [],
  activities: [],
  day: null,
  customDate: '',
  note: '',
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

/** The place's questions that are currently on screen, each follow-up after its parent. */
export function visibleGroups(place: PlaceId, picks: WhereSubSelections['picks']): SubOptionGroup[] {
  const expand = (group: SubOptionGroup): SubOptionGroup[] =>
    group.followUp && picks[group.id]?.includes(group.followUp.optionId)
      ? [group, ...expand(group.followUp.group)]
      : [group]
  return (placeDetails[place]?.groups ?? []).flatMap(expand)
}

export function validate(s: Selections): SelectionErrors {
  const errors: SelectionErrors = {}
  if (!s.place) errors.place = 'Pick a place for us to go.'
  else {
    const missing = visibleGroups(s.place, s.whereSubSelections.picks).find(
      (g) => g.required && !s.whereSubSelections.picks[g.id]?.length,
    )
    if (missing) errors.whereSub = `Please answer “${missing.title}”`
  }
  if (!s.day) errors.day = 'Tell me when you’re free.'
  else if (s.day === 'other') {
    const problem = dateProblem(s.customDate)
    if (problem) errors.customDate = problem
  }
  return errors
}

/** Keeps only saved answers that belong to this place and are still offered. */
function loadSubSelections(place: PlaceId | null, saved: unknown): WhereSubSelections {
  const result = emptySubSelections(place)
  const s = saved as Partial<WhereSubSelections> | null | undefined
  if (!place || s?.place !== place) return result
  const restore = (group: SubOptionGroup) => {
    const ids: unknown = s.picks?.[group.id]
    const known = group.options.filter((o) => Array.isArray(ids) && ids.includes(o.id)).map((o) => o.id)
    if (known.length) result.picks[group.id] = group.type === 'single' ? known.slice(0, 1) : known
    const note: unknown = s.notes?.[group.id]
    const shown = group.note && (!group.note.revealedBy || known.includes(group.note.revealedBy))
    if (shown && typeof note === 'string') result.notes[group.id] = note
    // Answers to a follow-up only count while the option that opens it is chosen.
    if (group.followUp && known.includes(group.followUp.optionId)) restore(group.followUp.group)
  }
  placeDetails[place]?.groups.forEach(restore)
  return result
}

const STEPS: Step[] = ['welcome', 'letter', 'options', 'confirmation']

/** Opening the app with ?reset in the address forgets everything, including the music choice. */
function resetIfAsked() {
  const url = new URL(location.href)
  if (!url.searchParams.has('reset')) return
  localStorage.removeItem(STORAGE_KEY)
  sessionStorage.removeItem('date-invitation:music')
  sessionStorage.removeItem(STEP_KEY)
  url.searchParams.delete('reset')
  history.replaceState(null, '', url)
}

/** Reads saved progress, ignoring anything malformed or no longer offered. */
/** `submitted` means the current selections have been emailed. */
export interface AppState {
  step: Step
  selections: Selections
  submitted: boolean
}

export function loadState(): AppState {
  try {
    resetIfAsked()
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const s = saved.selections ?? {}
    const one = <T extends string>(options: Option<T>[], value: unknown) =>
      options.find((o) => o.id === value)?.id ?? null
    const many = <T extends string>(options: Option<T>[], value: unknown) =>
      options.filter((o) => Array.isArray(value) && value.includes(o.id)).map((o) => o.id)
    const text = (value: unknown) => (typeof value === 'string' ? value : '')

    const place = one(placeOptions, s.place)
    const selections: Selections = {
      place,
      whereSubSelections: loadSubSelections(place, s.whereSubSelections),
      foods: many(foodOptions, s.foods),
      activities: many(activityOptions, s.activities),
      day: one(dayOptions, s.day),
      customDate: typeof s.customDate === 'string' && isCalendarDate(s.customDate) ? s.customDate : '',
      note: text(s.note),
    }
    const savedStep = sessionStorage.getItem(STEP_KEY)
    let step: Step = STEPS.find((s) => s === savedStep) ?? 'welcome'
    // A past custom date is still shown on the confirmation page; only missing choices send you back.
    const incomplete =
      !selections.place || Boolean(validate(selections).whereSub) || !selections.day || (selections.day === 'other' && !selections.customDate)
    const submitted = saved.submitted === true && !incomplete
    // Page 4 is only for choices that were actually sent.
    if (step === 'confirmation' && !submitted) step = 'options'
    return { step, selections, submitted }
  } catch {
    return { step: 'welcome', selections: emptySelections, submitted: false }
  }
}

export function saveState(state: AppState) {
  try {
    // Only a usable date is stored. One already sent is kept, even after the day has gone by.
    const { selections, submitted } = state
    const usable = submitted || !dateProblem(selections.customDate)
    const stored = { ...selections, customDate: usable ? selections.customDate : '' }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ selections: stored, submitted }))
    sessionStorage.setItem(STEP_KEY, state.step)
  } catch {
    // Storage can be full or blocked; the app still works for this visit.
  }
}
