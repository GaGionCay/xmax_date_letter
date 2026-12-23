import { useHideOnScroll } from '../hooks/useHideOnScroll'

interface Props {
  playing: boolean
  onToggle: () => void
}

export default function MusicToggle({ playing, onToggle }: Props) {
  const hidden = useHideOnScroll()

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Background music"
      aria-pressed={playing}
      title={playing ? 'Mute music' : 'Play music'}
      className={`float-button ${hidden ? 'float-hidden-up' : ''} fixed top-3 right-3 z-50 grid size-11 place-items-center rounded-full border border-petal bg-paper/90 text-xl shadow-md hover:scale-105 focus-visible:outline-2 focus-visible:outline-rose`}
    >
      <span aria-hidden="true">{playing ? '🎵' : '🔇'}</span>
    </button>
  )
}
