import { useTilt } from '../hooks/useTilt'

interface Props {
  open: boolean
}

// depth: translateZ in px. Negative sits behind the envelope, positive floats in front.
const PETALS = [
  { glyph: '❄', left: '-4%', top: '-22%', size: 2.6, depth: -160, delay: 0 },
  { glyph: '✦', left: '88%', top: '-30%', size: 2.2, depth: -110, delay: 1.4 },
  { glyph: '❄', left: '96%', top: '62%', size: 1.5, depth: -60, delay: 0.7 },
  { glyph: '✦', left: '-6%', top: '78%', size: 1.7, depth: -90, delay: 2.1 },
  { glyph: '❄', left: '90%', top: '8%', size: 1, depth: 70, delay: 1 },
  { glyph: '✦', left: '1%', top: '24%', size: 0.9, depth: 55, delay: 2.8 },
]

/** Decorative envelope. Layers are ordered by translateZ: back → letter → pocket → flap → seal. */
export default function EnvelopeCard({ open }: Props) {
  const tiltRef = useTilt<HTMLDivElement>(10, 'window')

  return (
    <div aria-hidden="true" className="env-scene mx-auto w-full max-w-80">
      <div ref={tiltRef} className="tilt-3d">
        <div className={`ambient-float relative aspect-[7/5] ${open ? 'env-open' : ''}`}>
          {PETALS.map((p, i) => (
            <span
              key={i}
              className="petal"
              style={{ left: p.left, top: p.top, fontSize: `${p.size}rem`, transform: `translateZ(${p.depth}px)` }}
            >
              <span className="petal-bob" style={{ animationDelay: `-${p.delay}s` }}>
                {p.glyph}
              </span>
            </span>
          ))}

          {/* Back panel; the gradient is the shadow inside the envelope. */}
          <div className="absolute inset-0 rounded-xl bg-linear-to-b from-[#2e040c] via-[#520a18] to-[#6e1023] shadow-2xl shadow-black/60" />

          <div className="env-letter parchment absolute inset-x-4 top-3 bottom-3 rounded-lg p-4 text-center shadow-[0_-2px_10px_rgb(0_0_0/0.35)]">
            <p className="font-script text-2xl text-rose">Merry date ♡</p>
            <div className="mx-auto mt-3 space-y-2">
              <div className="mx-auto h-1.5 w-3/4 rounded bg-gold/50" />
              <div className="mx-auto h-1.5 w-2/3 rounded bg-gold/50" />
              <div className="mx-auto h-1.5 w-1/2 rounded bg-gold/50" />
            </div>
          </div>

          <div className="env-pocket absolute inset-0 overflow-hidden rounded-xl">
            <div className="velvet absolute inset-0 bg-[#8a1029] [clip-path:polygon(0_0,50%_55%,0_100%)]" />
            <div className="velvet absolute inset-0 bg-[#8a1029] [clip-path:polygon(100%_0,50%_55%,100%_100%)]" />
            <div className="velvet absolute inset-0 bg-[#9b1c31] [clip-path:polygon(0_100%,50%_46%,100%_100%)]" />
            <div className="ribbon absolute bottom-0 left-1/2 h-[46%] w-6 -translate-x-1/2" />
          </div>

          <div className="env-flap absolute inset-x-0 top-0 h-[58%]">
            {/* Outside face, then the lining seen once the flap is open. */}
            <div className="env-face velvet rounded-t-xl bg-[#a62038] [clip-path:polygon(0_0,100%_0,50%_100%)]">
              <div className="ribbon absolute inset-y-0 left-1/2 w-6 -translate-x-1/2" />
            </div>
            <div className="env-face env-lining bg-linear-to-t from-[#f3dfae] to-[#b8862f] [clip-path:polygon(0_100%,100%_100%,50%_0)]" />
          </div>

          {/* Wax seal in two halves so it can crack apart. */}
          <div className="env-seal absolute top-[58%] left-1/2 size-16">
            <div className="wax wax-left">
              <span>❦</span>
            </div>
            <div className="wax wax-right">
              <span>❦</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
