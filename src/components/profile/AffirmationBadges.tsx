import { AFFIRMATION_BADGES } from '../../lib/constants'
import { Badge } from '../ui/Badge'

interface AffirmationBadgesProps {
  selected: string[]
  onChange: (ids: string[]) => void
}

export function AffirmationBadges({ selected, onChange }: AffirmationBadgesProps) {
  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id))
    } else {
      onChange([...selected, id])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {AFFIRMATION_BADGES.map(b => (
        <Badge
          key={b.id}
          label={b.label}
          emoji={b.emoji}
          selected={selected.includes(b.id)}
          onClick={() => toggle(b.id)}
        />
      ))}
    </div>
  )
}
