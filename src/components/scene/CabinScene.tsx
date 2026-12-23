import cabin from '../../assets/christmas-cabin-clean.webp'
import { stringLights, treeLights } from '../../data/sceneLights'
import { useTilt } from '../../hooks/useTilt'
import type { Step } from '../../types/invite'
import CabinWindow from './CabinWindow'
import Fire from './Fire'
import { IMAGE, region } from './geometry'
import Lights from './Lights'

// The part of the picture that sways.
const TREE = { x1: 930, y1: 30, x2: 1340, y2: 665 }
const TREE_W = TREE.x2 - TREE.x1
const TREE_H = TREE.y2 - TREE.y1
const FULL_PICTURE = {
  left: `${(-TREE.x1 / TREE_W) * 100}%`,
  top: `${(-TREE.y1 / TREE_H) * 100}%`,
  width: `${(IMAGE.width / TREE_W) * 100}%`,
  height: `${(IMAGE.height / TREE_H) * 100}%`,
}

// Soft-edged outline of the tree, with a little wall around it so the still copy underneath never shows.
const TREE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${TREE.x1} ${TREE.y1} ${TREE_W} ${TREE_H}' preserveAspectRatio='none'><filter id='b' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='6'/></filter><polygon filter='url(#b)' points='1133,48 1176,95 1158,125 1198,190 1234,280 1262,370 1282,450 1308,540 1322,602 1280,646 1200,654 1060,654 990,642 950,612 988,560 996,480 1018,420 1044,350 1056,280 1086,200 1110,125 1090,95'/></svg>`,
)}")`

// Phones show part of the room; this is the point of the picture each page looks at.
const VIEW: Record<Step, number> = { welcome: 0.51, letter: 0.17, options: 0.84, confirmation: 0.51 }

/** The photo backdrop and its animated layers, behind every page. */
export default function CabinScene({ step }: { step: Step }) {
  const ref = useTilt<HTMLDivElement>(1.2, 'window')

  return (
    <div ref={ref} aria-hidden="true" className="cabin">
      <div className="room-tilt">
        <div className={`room ${step === 'welcome' ? 'room-tour' : ''}`} style={{ '--cx': VIEW[step] } as React.CSSProperties}>
          <img src={cabin} alt="" className="absolute inset-0 size-full" />
          <CabinWindow />
          <Fire />
          <Lights positions={stringLights} amberOnly />
          <div className="tree-sway" style={{ ...region(TREE.x1, TREE.y1, TREE.x2, TREE.y2), maskImage: TREE_MASK }}>
            <img src={cabin} alt="" className="absolute max-w-none" style={FULL_PICTURE} />
            {/* Bulb positions are in whole-picture pixels, so they sit in a box laid over the picture. */}
            <div className="absolute" style={FULL_PICTURE}>
              <Lights positions={treeLights} />
            </div>
          </div>
        </div>
      </div>
      <div className="cabin-fade" />
      <div className={`cabin-veil ${step === 'welcome' ? 'opacity-0' : 'opacity-100'}`} />
    </div>
  )
}
