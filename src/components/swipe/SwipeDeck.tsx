import { AnimatePresence } from 'framer-motion'
import { useSwipe } from '../../hooks/useSwipe'
import { SwipeCard } from './SwipeCard'
import { SwipeButtons } from './SwipeButtons'
import { MatchModal } from './MatchModal'
import { Spinner } from '../ui/Spinner'

export function SwipeDeck() {
  const { candidates, loading, swipe, newMatch, dismissMatch } = useSwipe()

  const top = candidates[0]
  const second = candidates[1]
  const third = candidates[2]

  if (loading && candidates.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!loading && candidates.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
        <div className="text-5xl">🙏</div>
        <h3 className="text-xl font-bold text-stone-700">You've seen everyone</h3>
        <p className="text-stone-500 text-sm">Check back soon, or update your filters to see more people</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col gap-4 p-4">
      {/* Card stack */}
      <div className="relative flex-1 min-h-0" style={{ maxHeight: 'calc(100vh - 280px)' }}>
        <AnimatePresence>
          {/* Third card (bottom of stack) */}
          {third && (
            <div
              key={third.id + '-3'}
              className="absolute inset-0 scale-[0.93] translate-y-4 rounded-3xl overflow-hidden bg-white shadow"
            />
          )}
          {/* Second card */}
          {second && (
            <div
              key={second.id + '-2'}
              className="absolute inset-0 scale-[0.96] translate-y-2 rounded-3xl overflow-hidden bg-white shadow-md"
            />
          )}
          {/* Top card */}
          {top && (
            <SwipeCard
              key={top.id}
              profile={top}
              isTop
              onSwipe={(dir) => swipe(top.id, dir)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Buttons */}
      <SwipeButtons
        disabled={candidates.length === 0}
        onPass={() => top && swipe(top.id, 'pass')}
        onLike={() => top && swipe(top.id, 'like')}
        onSuperLike={() => top && swipe(top.id, 'super_like')}
      />

      {/* Match modal */}
      <MatchModal match={newMatch} onDismiss={dismissMatch} />
    </div>
  )
}
