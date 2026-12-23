import type { Option } from '../types/invite'

interface Props {
  type: 'radio' | 'checkbox'
  name: string
  option: Option
  checked: boolean
  onChange: () => void
  /** Smaller, for choices nested inside another. */
  compact?: boolean
}

/** A card backed by a native input, so keyboard and screen readers work as usual. */
export default function OptionCard({ type, name, option, checked, onChange, compact }: Props) {
  return (
    <label
      data-selected={checked}
      className={`option-card relative flex cursor-pointer items-center gap-3 rounded-2xl border-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rose ${compact ? 'min-h-12 px-3 py-2 text-sm' : 'min-h-14 px-4 py-3'} ${
        checked ? 'border-gold bg-blush' : 'border-petal/50 bg-paper/90'
      }`}
    >
      <input
        type={type}
        name={name}
        value={option.id}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`grid size-5 shrink-0 place-items-center border-2 border-rose ${
          type === 'radio' ? 'rounded-full' : 'rounded-md'
        } ${checked && type === 'checkbox' ? 'bg-rose' : ''}`}
      >
        {checked &&
          (type === 'radio' ? (
            <span className="size-2.5 rounded-full bg-rose" />
          ) : (
            <span className="text-xs leading-none font-bold text-white">✓</span>
          ))}
      </span>
      <span className="font-semibold">
        {option.emoji && (
          <span aria-hidden="true" className="mr-2">
            {option.emoji}
          </span>
        )}
        {option.label}
      </span>
    </label>
  )
}
