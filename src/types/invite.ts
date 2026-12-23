export type PlaceId = 'coffee' | 'dinner' | 'movie' | 'walk' | 'workshop'
export type FoodId = 'pizza' | 'sushi' | 'dessert' | 'korean' | 'surprise'
export type ActivityId = 'games' | 'pictures' | 'shopping' | 'sunset' | 'together'
export type DayId = 'friday' | 'saturday' | 'sunday' | 'other'

export interface Option<Id extends string = string> {
  id: Id
  label: string
  emoji?: string
}

export interface SubOptionGroup {
  id: string
  /** Question shown above the choices. */
  title: string
  /** Short name used on the confirmation card. */
  summary: string
  type: 'single' | 'multiple'
  options: Option[]
  required?: boolean
  /** A further question that appears under one option while it is chosen. */
  followUp?: { optionId: string; group: SubOptionGroup }
  /** A free-text box under the choices. */
  note?: {
    label: string
    placeholder: string
    /** Option id that must be chosen for the box to appear; always shown if omitted. */
    revealedBy?: string
  }
}

export interface PlaceDetails {
  groups: SubOptionGroup[]
}

export interface WhereSubSelections {
  /** The place these answers belong to; answers for any other place are discarded. */
  place: PlaceId | null
  /** Chosen option ids, keyed by group id. */
  picks: Record<string, string[]>
  /** Typed text, keyed by group id. */
  notes: Record<string, string>
}

export interface Selections {
  place: PlaceId | null
  whereSubSelections: WhereSubSelections
  foods: FoodId[]
  activities: ActivityId[]
  day: DayId | null
  /** YYYY-MM-DD, only used when day is "other". */
  customDate: string
  note: string
}

export type Step = 'welcome' | 'letter' | 'options' | 'confirmation'

export type SelectionErrors = Partial<Record<'place' | 'whereSub' | 'day' | 'customDate', string>>

/** What is sent to /api/send-invite: ready-to-read labels, no ids. */
export interface InvitePayload {
  where: string
  /** Answers to the follow-up questions under the chosen place. */
  whereSubDetails?: { label: string; value: string }[]
  eat: string[]
  activities: string[]
  when: string
  note?: string
  submittedAt?: string
}
