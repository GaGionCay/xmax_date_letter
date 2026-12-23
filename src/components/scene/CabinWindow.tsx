import { region } from './geometry'
import WindowSky from './WindowSky'

const WINDOW = { x1: 440, y1: 170, x2: 928, y2: 522 }

const rect = (x1: number, y1: number, x2: number, y2: number) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]

// The glass panes. Everything outside them (bars, frame, armchair) hides the snow.
const PANES = [
  ...[[443, 546], [555, 660]].flatMap(([a, b]) => [rect(a, 184, b, 291), rect(a, 298, b, 405), rect(a, 415, b, 518)]),
  rect(689, 176, 800, 291), rect(689, 298, 800, 405), rect(689, 415, 800, 518),
  rect(809, 175, 924, 291), rect(809, 298, 924, 405),
  // Bottom right pane, cut around the back of the armchair.
  [[809, 415], [924, 415], [924, 450], [885, 447], [850, 453], [830, 470], [825, 518], [809, 518]],
]

const toBox = ([x, y]: number[]) =>
  `${(x - WINDOW.x1) / (WINDOW.x2 - WINDOW.x1)},${(y - WINDOW.y1) / (WINDOW.y2 - WINDOW.y1)}`

export default function CabinWindow() {
  return (
    <>
      <svg width="0" height="0" className="absolute">
        <clipPath id="window-panes" clipPathUnits="objectBoundingBox">
          {PANES.map((pane, i) => (
            <polygon key={i} points={pane.map(toBox).join(' ')} />
          ))}
        </clipPath>
      </svg>
      <div className="absolute [clip-path:url(#window-panes)]" style={region(WINDOW.x1, WINDOW.y1, WINDOW.x2, WINDOW.y2)}>
        <WindowSky />
      </div>
    </>
  )
}
