interface BadgeProps {
  label: string
  emoji?: string
  selected?: boolean
  onClick?: () => void
}

export function Badge({ label, emoji, selected, onClick }: BadgeProps) {
  const base = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer select-none'
  const style = selected
    ? 'bg-sage-500 text-white'
    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'

  return (
    <button type="button" className={`${base} ${style}`} onClick={onClick}>
      {emoji && <span>{emoji}</span>}
      {label}
    </button>
  )
}
