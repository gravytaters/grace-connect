import { useState } from 'react'
import { DENOMINATIONS } from '../../lib/constants'

interface DenominationPickerProps {
  value: string | null
  onChange: (val: string) => void
}

export function DenominationPicker({ value, onChange }: DenominationPickerProps) {
  const [search, setSearch] = useState('')

  const filtered = DENOMINATIONS.filter(d =>
    d.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        placeholder="Search denominations..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-terracotta-400 focus:border-transparent"
      />
      <div className="max-h-60 overflow-y-auto flex flex-col gap-1">
        {filtered.map(d => (
          <button
            key={d}
            type="button"
            onClick={() => onChange(d)}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${
              value === d
                ? 'bg-sage-500 text-white font-medium'
                : 'hover:bg-stone-100 text-stone-700'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  )
}
