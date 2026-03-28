import { useState } from 'react'
import { SwipeDeck } from '../components/swipe/SwipeDeck'
import { FilterDrawer } from '../components/filters/FilterDrawer'

export function SwipePage() {
  const [filtersOpen, setFiltersOpen] = useState(false)

  return (
    <div className="flex flex-col h-full relative">
      {/* Filter button */}
      <div className="flex justify-end px-4 py-2">
        <button
          onClick={() => setFiltersOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-sm border border-stone-100 text-sm text-stone-600 hover:bg-stone-50 transition-colors"
        >
          <span>⚙️</span> Filters
        </button>
      </div>

      <SwipeDeck />

      <FilterDrawer open={filtersOpen} onClose={() => setFiltersOpen(false)} />
    </div>
  )
}
