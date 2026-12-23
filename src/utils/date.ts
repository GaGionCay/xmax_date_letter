// Dates are "YYYY-MM-DD" strings in the visitor's own time zone, never UTC,
// so they compare correctly as plain text and today is never rejected.

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const todayISO = () => toISO(new Date())

/** The furthest date that can be picked: one year from today. */
export function maxDateISO() {
  const d = new Date()
  d.setFullYear(d.getFullYear() + 1)
  return toISO(d)
}

/** True only for days that exist, so "2027-02-31" is refused. */
export function isCalendarDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [year, month, day] = match.slice(1).map(Number)
  const d = new Date(year, month - 1, day)
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day
}

export const INCOMPLETE_DATE = 'That date isn’t complete or doesn’t exist.'

/** What is wrong with a chosen date, or undefined if it can be used. */
export function dateProblem(value: string): string | undefined {
  if (!value) return 'Choose a date.'
  if (!isCalendarDate(value)) return INCOMPLETE_DATE
  if (value < todayISO()) return 'That day has passed. Choose today or later.'
  if (value > maxDateISO()) return 'That’s more than a year away. Choose a sooner day.'
}
