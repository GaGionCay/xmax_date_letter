import type { ReactNode } from 'react'

const BADGE_STYLES = {
  single: 'rounded-full bg-[#f6d9d5]',
  multiple: 'rounded-md border border-dashed border-pine bg-[#e3efe2]',
  optional: 'rounded-full bg-cream',
}

export default function Badge({ kind, children }: { kind: keyof typeof BADGE_STYLES; children: ReactNode }) {
  return (
    <span className={`px-3 py-1 text-xs font-bold tracking-wide text-rose-deep uppercase ${BADGE_STYLES[kind]}`}>
      {children}
    </span>
  )
}
