import { motion, useMotionValue, useTransform } from 'framer-motion'
import type { PanInfo } from 'framer-motion'
import type { Profile } from '../../types'
import { AFFIRMATION_BADGES, CHURCH_INVOLVEMENT_OPTIONS } from '../../lib/constants'

interface SwipeCardProps {
  profile: Profile
  onSwipe: (direction: 'like' | 'pass') => void
  isTop: boolean
}

export function SwipeCard({ profile, onSwipe, isTop }: SwipeCardProps) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-20, 20])
  const likeOpacity = useTransform(x, [0, 100], [0, 1])
  const passOpacity = useTransform(x, [-100, 0], [1, 0])

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 100) onSwipe('like')
    else if (info.offset.x < -100) onSwipe('pass')
  }

  const mainPhoto = profile.photo_urls[0]
  const churchLabel = CHURCH_INVOLVEMENT_OPTIONS.find(o => o.id === profile.church_involvement)?.label

  const badges = AFFIRMATION_BADGES.filter(b => profile.affirmation_badges.includes(b.id)).slice(0, 3)
  const promptEntries = Object.entries(profile.theological_prompts).slice(0, 1)

  return (
    <motion.div
      style={{ x, rotate }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      whileDrag={{ scale: 1.02 }}
    >
      {/* Card */}
      <div className="w-full h-full rounded-3xl overflow-hidden shadow-xl bg-white flex flex-col">
        {/* Photo */}
        <div className="relative flex-1 min-h-0">
          {mainPhoto ? (
            <img src={mainPhoto} alt={profile.display_name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-sage-200 to-sage-400 flex items-center justify-center">
              <span className="text-6xl">🙏</span>
            </div>
          )}

          {/* Like / Pass overlays */}
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-6 left-6 border-4 border-green-400 rounded-xl px-3 py-1"
          >
            <span className="text-green-400 font-black text-2xl rotate-[-15deg] block">LIKE</span>
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="absolute top-6 right-6 border-4 border-red-400 rounded-xl px-3 py-1"
          >
            <span className="text-red-400 font-black text-2xl rotate-[15deg] block">PASS</span>
          </motion.div>

          {/* Gradient overlay */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 to-transparent" />

          {/* Name & info */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h2 className="text-2xl font-bold">{profile.display_name}, {profile.age}</h2>
            {profile.city && (
              <p className="text-sm text-white/80">📍 {profile.city}{profile.state ? `, ${profile.state}` : ''}</p>
            )}
          </div>
        </div>

        {/* Info panel */}
        <div className="p-4 flex flex-col gap-3 bg-white max-h-52 overflow-y-auto">
          {/* Denomination + church */}
          <div className="flex flex-wrap gap-2">
            {profile.denomination && (
              <span className="px-2.5 py-1 bg-cream-100 text-stone-700 rounded-full text-xs font-medium">
                ✝️ {profile.denomination}
              </span>
            )}
            {churchLabel && (
              <span className="px-2.5 py-1 bg-sage-100 text-sage-700 rounded-full text-xs font-medium">
                ⛪ {churchLabel}
              </span>
            )}
          </div>

          {/* Affirmation badges */}
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {badges.map(b => (
                <span key={b.id} className="px-2 py-0.5 bg-stone-100 text-stone-600 rounded-full text-xs">
                  {b.emoji} {b.label}
                </span>
              ))}
            </div>
          )}

          {/* Theological prompt */}
          {promptEntries.length > 0 && (
            <div className="text-sm text-stone-600 italic border-l-2 border-terracotta-300 pl-3">
              "{promptEntries[0][1]}"
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
