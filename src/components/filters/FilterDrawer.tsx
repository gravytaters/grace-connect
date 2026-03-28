import { useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { AFFIRMATION_BADGES, CHURCH_INVOLVEMENT_OPTIONS, DENOMINATIONS } from '../../lib/constants'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

interface FilterDrawerProps {
  open: boolean
  onClose: () => void
}

export function FilterDrawer({ open, onClose }: FilterDrawerProps) {
  const { filters, setFilters } = useAppStore()
  const [local, setLocal] = useState({ ...filters })

  function toggle<T extends string>(arr: T[], val: T): T[] {
    return arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]
  }

  function apply() {
    setFilters(local)
    onClose()
  }

  function reset() {
    setLocal({ minAge: 18, maxAge: 80, denominations: [], requiredBadges: [], churchInvolvement: [] })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex" onClick={onClose}>
      <div className="flex-1 bg-black/40" />
      <div
        className="w-80 bg-white h-full overflow-y-auto flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-stone-100 px-5 py-4 flex items-center justify-between">
          <h3 className="font-semibold text-stone-800">Filters</h3>
          <div className="flex gap-2">
            <button onClick={reset} className="text-xs text-stone-400 hover:text-stone-600">Reset</button>
            <button onClick={onClose} className="text-stone-500 text-xl leading-none">×</button>
          </div>
        </div>

        <div className="flex-1 px-5 py-6 flex flex-col gap-6">
          {/* Age range */}
          <div>
            <h4 className="text-sm font-semibold text-stone-700 mb-3">Age range: {local.minAge}–{local.maxAge}</h4>
            <div className="flex gap-3 items-center">
              <input
                type="range" min="18" max="80"
                value={local.minAge}
                onChange={e => setLocal(l => ({ ...l, minAge: parseInt(e.target.value) }))}
                className="flex-1 accent-terracotta-500"
              />
              <input
                type="range" min="18" max="80"
                value={local.maxAge}
                onChange={e => setLocal(l => ({ ...l, maxAge: parseInt(e.target.value) }))}
                className="flex-1 accent-terracotta-500"
              />
            </div>
          </div>

          {/* Denominations */}
          <div>
            <h4 className="text-sm font-semibold text-stone-700 mb-3">Denomination</h4>
            <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
              {DENOMINATIONS.map(d => (
                <label key={d} className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={local.denominations.includes(d)}
                    onChange={() => setLocal(l => ({ ...l, denominations: toggle(l.denominations, d) }))}
                    className="accent-sage-500"
                  />
                  {d}
                </label>
              ))}
            </div>
          </div>

          {/* Required affirmation badges */}
          <div>
            <h4 className="text-sm font-semibold text-stone-700 mb-3">Must have these values</h4>
            <div className="flex flex-wrap gap-2">
              {AFFIRMATION_BADGES.map(b => (
                <Badge
                  key={b.id}
                  label={b.label}
                  emoji={b.emoji}
                  selected={local.requiredBadges.includes(b.id)}
                  onClick={() => setLocal(l => ({ ...l, requiredBadges: toggle(l.requiredBadges, b.id) }))}
                />
              ))}
            </div>
          </div>

          {/* Church involvement */}
          <div>
            <h4 className="text-sm font-semibold text-stone-700 mb-3">Church involvement</h4>
            <div className="flex flex-col gap-1">
              {CHURCH_INVOLVEMENT_OPTIONS.map(o => (
                <label key={o.id} className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={local.churchInvolvement.includes(o.id)}
                    onChange={() => setLocal(l => ({ ...l, churchInvolvement: toggle(l.churchInvolvement, o.id) }))}
                    className="accent-sage-500"
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-stone-100 px-5 py-4">
          <Button className="w-full" onClick={apply}>Apply filters</Button>
        </div>
      </div>
    </div>
  )
}
