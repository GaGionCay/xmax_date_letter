import { useState, type RefObject } from 'react'
import { dateProblem, INCOMPLETE_DATE, maxDateISO, todayISO } from '../utils/date'

interface Props {
  value: string
  onChange: (value: string) => void
  /** Set once the visitor has tried to submit. */
  attempted: boolean
  inputRef: RefObject<HTMLInputElement | null>
}

export default function DateField({ value, onChange, attempted, inputRef }: Props) {
  const [touched, setTouched] = useState(false)
  // A half-typed or impossible date leaves the value empty; only the input itself knows.
  const [badInput, setBadInput] = useState(false)

  // While a year is being typed it passes through values like 0002, so wait
  // for four real digits (or for the field to be left) before complaining.
  const show = attempted || touched || /^[2-9]\d{3}-/.test(value)
  const problem = !value && badInput ? INCOMPLETE_DATE : dateProblem(value)
  const error = show || badInput ? problem : undefined

  return (
    <div className="mt-4 animate-rise">
      <label className="block font-semibold">
        Which day works for you?
        <input
          ref={inputRef}
          type="date"
          required
          min={todayISO()}
          max={maxDateISO()}
          value={value}
          onChange={(e) => {
            setBadInput(e.target.validity.badInput)
            onChange(e.target.value)
          }}
          onBlur={(e) => {
            setTouched(true)
            setBadInput(e.target.validity.badInput)
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'date-error' : undefined}
          className={`mt-2 block min-h-12 w-full min-w-0 appearance-none rounded-2xl border-2 bg-white px-4 py-3 text-left font-normal focus:outline-none ${
            error ? 'border-red-600' : 'border-petal focus:border-rose'
          }`}
        />
      </label>
      {error && (
        <p id="date-error" role="alert" className="mt-2 text-sm font-bold text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
