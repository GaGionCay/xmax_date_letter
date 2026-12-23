const CORNERS = ['-top-3 -left-3', '-top-3 -right-3 -scale-x-100', '-bottom-3 -left-3 -scale-y-100', '-right-3 -bottom-3 -scale-100']

export default function HollyCorners() {
  return (
    <div aria-hidden="true">
      {['-top-3', '-bottom-3'].map((edge) => (
        <span key={edge} className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 text-xl text-white drop-shadow-[0_1px_3px_rgb(0_0_0/0.6)] ${edge}`}>
          ❄
        </span>
      ))}
      {CORNERS.map((position) => (
        <svg key={position} viewBox="0 0 60 60" className={`pointer-events-none absolute z-10 size-14 ${position}`}>
          <g fill="#1f5b3c" stroke="#d4a24c" strokeWidth="1">
            <path d="M16 14Q28 2 32 9Q37 3 41 9Q48 4 56 6Q50 13 52 17Q44 16 42 22Q36 17 31 22Q27 14 16 14z" />
            <path d="M14 16Q2 28 9 32Q3 37 9 41Q4 48 6 56Q13 50 17 52Q16 44 22 42Q17 36 22 31Q14 27 14 16z" />
          </g>
          <g fill="#c0223b">
            <circle cx="14" cy="14" r="5" />
            <circle cx="22" cy="13" r="4" />
            <circle cx="14" cy="22" r="4" />
          </g>
        </svg>
      ))}
    </div>
  )
}
