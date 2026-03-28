import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useAppStore } from '../store/useAppStore'
import { supabase } from '../lib/supabase'
import { PhotoUploader } from '../components/profile/PhotoUploader'
import { DenominationPicker } from '../components/profile/DenominationPicker'
import { AffirmationBadges } from '../components/profile/AffirmationBadges'
import { TheologicalPrompts } from '../components/profile/TheologicalPrompts'
import { ChurchInvolvementSlider } from '../components/profile/ChurchInvolvementSlider'
import { Button } from '../components/ui/Button'
import { Input, Textarea } from '../components/ui/Input'
import { GENDER_OPTIONS } from '../lib/constants'
import toast from 'react-hot-toast'
import type { Profile } from '../types'

const TOTAL_STEPS = 6

export function OnboardingPage() {
  const { user } = useAuth()
  const { setCurrentUser } = useAppStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)

  // Form state
  const [photoUrls, setPhotoUrls] = useState<string[]>([])
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState<string[]>([])
  const [seeking, setSeeking] = useState<string[]>([])
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [denomination, setDenomination] = useState<string | null>(null)
  const [badges, setBadges] = useState<string[]>([])
  const [prompts, setPrompts] = useState<Record<string, string>>({})
  const [churchInvolvement, setChurchInvolvement] = useState<string | null>(null)

  function toggleGender(id: string, list: string[], setList: (v: string[]) => void) {
    if (list.includes(id)) setList(list.filter(g => g !== id))
    else setList([...list, id])
  }

  function canAdvance() {
    if (step === 1) return photoUrls.length > 0
    if (step === 2) return displayName.trim() && age && parseInt(age) >= 18 && gender.length > 0 && seeking.length > 0
    if (step === 3) return !!denomination
    if (step === 4) return true // optional
    if (step === 5) return Object.values(prompts).some(v => v.trim().length > 0)
    if (step === 6) return !!churchInvolvement
    return false
  }

  async function handleFinish() {
    if (!user) return
    setSaving(true)

    const updates = {
      display_name: displayName,
      bio: bio || null,
      age: parseInt(age),
      gender: gender[0] ?? null,
      seeking,
      city: city || null,
      state: state || null,
      denomination,
      church_involvement: churchInvolvement as Profile['church_involvement'],
      affirmation_badges: badges,
      theological_prompts: prompts,
      photo_urls: photoUrls,
      is_visible: true,
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) {
      toast.error('Failed to save profile')
      setSaving(false)
      return
    }

    // Fetch updated profile
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) setCurrentUser(data as Profile)

    toast.success('Profile created! Time to find your match 💚')
    navigate('/swipe', { replace: true })
  }

  const stepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold text-stone-800">Add your photos</h2>
              <p className="text-sm text-stone-500 mt-1">Your first photo is your main profile photo</p>
            </div>
            <PhotoUploader photoUrls={photoUrls} onChange={setPhotoUrls} />
          </div>
        )
      case 2:
        return (
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="text-xl font-bold text-stone-800">About you</h2>
              <p className="text-sm text-stone-500 mt-1">Tell people who you are</p>
            </div>
            <Input
              label="Your name"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="First name"
              required
            />
            <Input
              label="Age"
              type="number"
              min="18"
              max="99"
              value={age}
              onChange={e => setAge(e.target.value)}
              placeholder="Your age"
              required
            />
            <Textarea
              label="Bio (optional)"
              value={bio}
              onChange={e => setBio(e.target.value.slice(0, 500))}
              placeholder="A little about yourself..."
              rows={3}
            />
            <div>
              <p className="text-sm font-medium text-stone-700 mb-2">I am a...</p>
              <div className="flex flex-wrap gap-2">
                {GENDER_OPTIONS.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGender(g.id, gender, setGender)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      gender.includes(g.id)
                        ? 'bg-sage-500 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-stone-700 mb-2">Looking for...</p>
              <div className="flex flex-wrap gap-2">
                {GENDER_OPTIONS.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGender(g.id, seeking, setSeeking)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      seeking.includes(g.id)
                        ? 'bg-terracotta-500 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="City" value={city} onChange={e => setCity(e.target.value)} placeholder="Portland" />
              <Input label="State" value={state} onChange={e => setState(e.target.value)} placeholder="OR" />
            </div>
          </div>
        )
      case 3:
        return (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold text-stone-800">Your tradition</h2>
              <p className="text-sm text-stone-500 mt-1">What church background do you come from?</p>
            </div>
            <DenominationPicker value={denomination} onChange={setDenomination} />
          </div>
        )
      case 4:
        return (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold text-stone-800">Your values</h2>
              <p className="text-sm text-stone-500 mt-1">Select any that describe your commitments</p>
            </div>
            <AffirmationBadges selected={badges} onChange={setBadges} />
          </div>
        )
      case 5:
        return (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold text-stone-800">Your faith story</h2>
              <p className="text-sm text-stone-500 mt-1">These show on your profile and help people connect</p>
            </div>
            <TheologicalPrompts answers={prompts} onChange={setPrompts} />
          </div>
        )
      case 6:
        return (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold text-stone-800">Church involvement</h2>
              <p className="text-sm text-stone-500 mt-1">How active are you in a faith community?</p>
            </div>
            <ChurchInvolvementSlider value={churchInvolvement} onChange={setChurchInvolvement} />
          </div>
        )
    }
  }

  return (
    <div className="min-h-svh flex flex-col bg-cream-50">
      {/* Progress bar */}
      <div className="bg-white border-b border-stone-100 px-6 py-4">
        <div className="max-w-sm mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-stone-600">Step {step} of {TOTAL_STEPS}</span>
            <span className="text-sm text-stone-400">✝️ GraceConnect</span>
          </div>
          <div className="w-full bg-stone-200 rounded-full h-1.5">
            <div
              className="bg-terracotta-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-8 max-w-sm mx-auto w-full">
        {stepContent()}
      </div>

      {/* Navigation */}
      <div className="px-6 pb-8 max-w-sm mx-auto w-full flex gap-3">
        {step > 1 && (
          <Button variant="secondary" className="flex-1" onClick={() => setStep(s => s - 1)}>
            Back
          </Button>
        )}
        {step < TOTAL_STEPS ? (
          <Button
            className="flex-1"
            onClick={() => setStep(s => s + 1)}
            disabled={!canAdvance()}
          >
            Continue
          </Button>
        ) : (
          <Button
            className="flex-1"
            onClick={handleFinish}
            loading={saving}
            disabled={!canAdvance()}
          >
            Start finding matches 💚
          </Button>
        )}
      </div>
    </div>
  )
}
