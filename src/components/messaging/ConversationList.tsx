import { formatDistanceToNow } from 'date-fns'
import type { MatchPreview } from '../../types'
import { Avatar } from '../ui/Avatar'

interface ConversationListProps {
  matches: MatchPreview[]
  selectedMatchId: string | null
  onSelect: (matchId: string) => void
}

export function ConversationList({ matches, selectedMatchId, onSelect }: ConversationListProps) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-center px-6 gap-2">
        <div className="text-4xl">💬</div>
        <p className="text-stone-500 text-sm">No matches yet. Keep discovering!</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {matches.map(m => {
        const profile = m.other_profile
        const isSelected = m.match_id === selectedMatchId
        const timeAgo = m.last_message_at
          ? formatDistanceToNow(new Date(m.last_message_at), { addSuffix: true })
          : formatDistanceToNow(new Date(m.matched_at), { addSuffix: true })

        return (
          <button
            key={m.match_id}
            type="button"
            onClick={() => onSelect(m.match_id)}
            className={`flex items-center gap-3 px-4 py-3 text-left transition-colors ${
              isSelected ? 'bg-cream-100' : 'hover:bg-stone-50'
            }`}
          >
            <div className="relative">
              <Avatar src={profile?.photo_urls?.[0]} name={profile?.display_name} size="md" />
              {m.unread_count > 0 && (
                <span className="absolute -top-1 -right-1 bg-terracotta-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {m.unread_count}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between">
                <span className={`text-sm ${m.unread_count > 0 ? 'font-semibold text-stone-800' : 'font-medium text-stone-700'}`}>
                  {profile?.display_name ?? 'Unknown'}
                </span>
                <span className="text-xs text-stone-400 shrink-0 ml-2">{timeAgo}</span>
              </div>
              <p className={`text-xs truncate mt-0.5 ${m.unread_count > 0 ? 'text-stone-700 font-medium' : 'text-stone-400'}`}>
                {m.last_message ?? 'Matched! Say hello ✝️'}
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
