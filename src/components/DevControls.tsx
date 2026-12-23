import { useHideOnScroll } from '../hooks/useHideOnScroll'

interface Props {
  onBack?: () => void
}

/** Local testing only: App renders this in `npm run dev`, never in a production build. */
export default function DevControls({ onBack }: Props) {
  const hidden = useHideOnScroll()
  const style = 'min-h-11 rounded-full bg-black/70 px-3 text-xs font-bold text-white hover:bg-black'
  return (
    <div className={`float-button ${hidden ? 'float-hidden-down' : ''} fixed bottom-2 left-2 z-50 flex gap-1`}>
      {onBack && (
        <button type="button" className={style} onClick={onBack}>
          ← Back
        </button>
      )}
      <button type="button" className={style} onClick={() => location.assign('/?reset')}>
        ↺ Start over
      </button>
    </div>
  )
}
