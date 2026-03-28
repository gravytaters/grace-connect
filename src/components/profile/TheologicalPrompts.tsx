import { THEOLOGICAL_PROMPTS } from '../../lib/constants'
import { Textarea } from '../ui/Input'

interface TheologicalPromptsProps {
  answers: Record<string, string>
  onChange: (answers: Record<string, string>) => void
}

export function TheologicalPrompts({ answers, onChange }: TheologicalPromptsProps) {
  function setAnswer(id: string, value: string) {
    onChange({ ...answers, [id]: value })
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-stone-500">Answer at least 1 prompt (max 280 chars each). These show on your profile.</p>
      {THEOLOGICAL_PROMPTS.map(p => (
        <div key={p.id} className="flex flex-col gap-2">
          <p className="text-sm font-medium text-stone-700">{p.prompt}</p>
          <Textarea
            placeholder="Your answer..."
            value={answers[p.id] ?? ''}
            onChange={e => setAnswer(p.id, e.target.value.slice(0, 280))}
            rows={3}
          />
          <p className="text-xs text-stone-400 text-right">
            {(answers[p.id] ?? '').length}/280
          </p>
        </div>
      ))}
    </div>
  )
}
