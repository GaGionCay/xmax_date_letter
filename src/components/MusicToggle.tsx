import { useHideOnScroll } from '../hooks/useHideOnScroll'

interface Props {
  playing: boolean
  failed: boolean
  onToggle: () => void
}

export default function MusicToggle({ playing, failed, onToggle }: Props) {
  const hidden = useHideOnScroll()

  const float = `float-button ${hidden ? 'float-hidden-up' : ''} fixed right-3 z-50 border border-petal shadow-md focus-visible:outline-2 focus-visible:outline-rose`

  return (
    <div data-music>
      <button
        type="button"
        onClick={onToggle}
        aria-label="Background music"
        aria-pressed={playing}
        title={playing ? 'Mute music' : 'Play music'}
        className={`${float} top-3 grid size-11 place-items-center rounded-full bg-paper/90 text-xl hover:scale-105`}
      >
        <span aria-hidden="true">{playing ? '🎵' : '🔇'}</span>
      </button>
      {/* Always present, so screen readers hear the message when it appears. */}
      <div role="status">
        {failed && (
          <button
            type="button"
            onClick={onToggle}
            className={`${float} top-16 min-h-11 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-paper px-4 py-2 text-sm font-bold text-rose-deep`}
          >
            Music couldn’t play. Tap to retry
          </button>
        )}
      </div>
    </div>
  )
}
