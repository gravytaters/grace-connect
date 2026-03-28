import { CHURCH_INVOLVEMENT_OPTIONS } from '../../lib/constants'

interface ChurchInvolvementSliderProps {
  value: string | null
  onChange: (val: string) => void
}

export function ChurchInvolvementSlider({ value, onChange }: ChurchInvolvementSliderProps) {
  return (
    <div className="flex flex-col gap-3">
      {CHURCH_INVOLVEMENT_OPTIONS.map(opt => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`w-full text-left px-4 py-4 rounded-xl border-2 transition-all ${
            value === opt.id
              ? 'border-sage-500 bg-sage-50'
              : 'border-stone-200 hover:border-stone-300 bg-white'
          }`}
        >
          <p className={`font-medium text-sm ${value === opt.id ? 'text-sage-700' : 'text-stone-800'}`}>
            {opt.label}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">{opt.description}</p>
        </button>
      ))}
    </div>
  )
}
