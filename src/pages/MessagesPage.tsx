import { useState } from 'react'
import { useMatches } from '../hooks/useMatches'
import { ConversationList } from '../components/messaging/ConversationList'
import { MessageThread } from '../components/messaging/MessageThread'
import { Spinner } from '../components/ui/Spinner'

export function MessagesPage() {
  const { matches, loading } = useMatches()
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    )
  }

  const selectedMatch = matches.find(m => m.match_id === selectedMatchId)

  // On mobile, show thread if selected
  if (selectedMatchId && selectedMatch) {
    return (
      <div className="flex flex-col h-full">
        <button
          onClick={() => setSelectedMatchId(null)}
          className="flex items-center gap-1 px-4 py-3 text-sm text-stone-500 hover:text-stone-700 bg-white border-b border-stone-100"
        >
          ← Back
        </button>
        <div className="flex-1 min-h-0">
          <MessageThread
            matchId={selectedMatchId}
            otherProfile={selectedMatch.other_profile}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <ConversationList
        matches={matches}
        selectedMatchId={selectedMatchId}
        onSelect={setSelectedMatchId}
      />
    </div>
  )
}
