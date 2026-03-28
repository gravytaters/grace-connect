import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useAuth } from '../hooks/useAuth'
import { useProfile } from '../hooks/useProfile'
import { PhotoUploader } from '../components/profile/PhotoUploader'
import { DenominationPicker } from '../components/profile/DenominationPicker'
import { AffirmationBadges } from '../components/profile/AffirmationBadges'
import { TheologicalPrompts } from '../components/profile/TheologicalPrompts'
import { ChurchInvolvementSlider } from '../components/profile/ChurchInvolvementSlider'
import { Button } from '../components/ui/Button'
import { Input, Textarea } from '../components/ui/Input'
import { AFFIRMATION_BADGES, CHURCH_INVOLVEMENT_OPTIONS, THEOLOGICAL_PROMPTS } from '../lib/constants'
import toast from 'react-hot-toast'

type Tab = 'view' | 'edit'

export function ProfilePage() {
  const { user, signOut } = useAuth()
  const { currentUser } = useAppStore()
  const { updateProfile } = useProfile(user?.id)
  const [tab, setTab] = useState<Tab>('view')
  const [saving, setSaving] = useState(false)

  // Edit state
  const [displayName, setDisplayName] = useState(currentUser?.display_name ?? '')
  const [bio, setBio] = useState(currentUser?.bio ?? '')
  const [photoUrls, setPhotoUrls] = useState(currentUser?.photo_urls ?? [])
  const [denomination, setDenomination] = useState<string | null>(currentUser?.denomination ?? null)
  const [badges, setBadges] = useState(currentUser?.affirmation_badges ?? [])
  const [prompts, setPrompts] = useState(currentUser?.theological_prompts ?? {})
  const [churchInvolvement, setChurchInvolvement] = useState<string | null>(currentUser?.church_involvement ?? null)

  async function handleSave() {
    setSaving(true)
    const { error } = await updateProfile({
      display_name: displayName,
      bio: bio || null,
      photo_urls: photoUrls,
      denomination,
      affirmation_badges: badges,
      theological_prompts: prompts,
      church_involvement: churchInvolvement as any,
    })
    if (error) toast.error('Failed to save')
    else {
      toast.success('Profile updated!')
      setTab('view')
    }
    setSaving(false)
  }

  if (!currentUser) return null

  const churchLabel = CHURCH_INVOLVEMENT_OPTIONS.find(o => o.id === currentUser.church_involvement)?.label
  const badgeDetails = AFFIRMATION_BADGES.filter(b => currentUser.affirmation_badges.includes(b.id))

  if (tab === 'view') {
    return (
      <div className="flex flex-col">
        {/* Hero photo */}
        <div className="aspect-[4/3] bg-stone-200 relative">
          {currentUser.photo_urls[0] ? (
            <img src={currentUser.photo_urls[0]} alt={currentUser.display_name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl">🙏</div>
          )}
        </div>

        <div className="px-5 py-5 flex flex-col gap-5">
          {/* Name */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-stone-800">{currentUser.display_name}, {currentUser.age}</h2>
              {currentUser.city && (
                <p className="text-stone-500 text-sm">📍 {currentUser.city}{currentUser.state ? `, ${currentUser.state}` : ''}</p>
              )}
            </div>
            <Button variant="secondary" size="sm" onClick={() => setTab('edit')}>Edit</Button>
          </div>

          {/* Bio */}
          {currentUser.bio && (
            <p className="text-stone-600 text-sm">{currentUser.bio}</p>
          )}

          {/* Faith info */}
          <div className="flex flex-wrap gap-2">
            {currentUser.denomination && (
              <span className="px-3 py-1.5 bg-cream-100 text-stone-700 rounded-full text-sm">✝️ {currentUser.denomination}</span>
            )}
            {churchLabel && (
              <span className="px-3 py-1.5 bg-sage-100 text-sage-700 rounded-full text-sm">⛪ {churchLabel}</span>
            )}
          </div>

          {/* Badges */}
          {badgeDetails.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-stone-600 mb-2">Values & Commitments</h3>
              <div className="flex flex-wrap gap-2">
                {badgeDetails.map(b => (
                  <span key={b.id} className="px-2.5 py-1 bg-stone-100 text-stone-600 rounded-full text-xs">
                    {b.emoji} {b.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Theological prompts */}
          {Object.entries(currentUser.theological_prompts).map(([key, answer]) => {
            const prompt = THEOLOGICAL_PROMPTS.find(p => p.id === key)
            if (!prompt || !answer) return null
            return (
              <div key={key} className="border-l-2 border-terracotta-300 pl-3">
                <p className="text-xs text-stone-400 mb-1">{prompt.prompt}</p>
                <p className="text-sm text-stone-700 italic">"{answer}"</p>
              </div>
            )
          })}

          {/* Sign out */}
          <Button variant="ghost" onClick={signOut} className="mt-4 text-stone-400">
            Sign out
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-5 py-5 flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setTab('view')} className="text-stone-400 hover:text-stone-600">← Back</button>
        <h2 className="text-lg font-bold text-stone-800">Edit profile</h2>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-stone-600 mb-3">Photos</h3>
        <PhotoUploader photoUrls={photoUrls} onChange={setPhotoUrls} />
      </div>

      <Input label="Name" value={displayName} onChange={e => setDisplayName(e.target.value)} />
      <Textarea label="Bio" value={bio} onChange={e => setBio(e.target.value)} rows={3} placeholder="Tell people about yourself..." />

      <div>
        <h3 className="text-sm font-semibold text-stone-600 mb-3">Denomination</h3>
        <DenominationPicker value={denomination} onChange={setDenomination} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-stone-600 mb-3">Values</h3>
        <AffirmationBadges selected={badges} onChange={setBadges} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-stone-600 mb-3">Theological prompts</h3>
        <TheologicalPrompts answers={prompts} onChange={setPrompts} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-stone-600 mb-3">Church involvement</h3>
        <ChurchInvolvementSlider value={churchInvolvement} onChange={setChurchInvolvement} />
      </div>

      <Button size="lg" className="w-full" onClick={handleSave} loading={saving}>
        Save changes
      </Button>
    </div>
  )
}
