import { useMatches } from '../hooks/useMatches'
import { Avatar } from '../components/ui/Avatar'
import { Spinner } from '../components/ui/Spinner'
import { useNavigate } from 'react-router-dom'

export function MatchesPage() {
  const { matches, loading } = useMatches()
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    )
  }

  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-8 text-center gap-4">
        <div className="text-5xl">🌱</div>
        <h3 className="text-xl font-bold text-stone-700">No matches yet</h3>
        <p className="text-stone-500 text-sm">Keep swiping to find your person</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-4">
      <div className="grid grid-cols-2 gap-3">
        {matches.map(m => {
          const p = m.other_profile
          return (
            <button
              key={m.match_id}
              type="button"
              onClick={() => navigate('/messages')}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 text-left hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-stone-100">
                {p?.photo_urls?.[0] ? (
                  <img src={p.photo_urls[0]} alt={p.display_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Avatar name={p?.display_name} size="lg" />
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="font-semibold text-stone-800 text-sm">{p?.display_name}</p>
                {p?.denomination && (
                  <p className="text-xs text-stone-400 mt-0.5 truncate">✝️ {p.denomination}</p>
                )}
                {m.unread_count > 0 && (
                  <span className="mt-1 inline-block bg-terracotta-500 text-white text-xs rounded-full px-2 py-0.5">
                    {m.unread_count} new
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
