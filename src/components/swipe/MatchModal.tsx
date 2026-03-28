import { motion, AnimatePresence } from 'framer-motion'
import type { Match, Profile } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

interface MatchModalProps {
  match: Match | null
  onDismiss: () => void
}

export function MatchModal({ match, onDismiss }: MatchModalProps) {
  const { currentUser } = useAppStore()
  const navigate = useNavigate()
  const [otherProfile, setOtherProfile] = useState<Profile | null>(null)

  useEffect(() => {
    if (!match || !currentUser) return
    const otherId = match.user_a === currentUser.id ? match.user_b : match.user_a
    supabase.from('profiles').select('*').eq('id', otherId).single().then(({ data }) => {
      if (data) setOtherProfile(data as Profile)
    })
  }, [match, currentUser])

  function handleMessage() {
    onDismiss()
    navigate('/messages')
  }

  return (
    <AnimatePresence>
      {match && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-6"
          onClick={onDismiss}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white rounded-3xl p-8 max-w-xs w-full text-center shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="text-4xl mb-2">🎉</div>
            <h2 className="text-2xl font-bold text-stone-800 mb-1">It's a Match!</h2>
            <p className="text-stone-500 text-sm mb-6">
              You and {otherProfile?.display_name ?? '...'} both liked each other
            </p>

            <div className="flex items-center justify-center gap-4 mb-8">
              <Avatar
                src={currentUser?.photo_urls?.[0]}
                name={currentUser?.display_name}
                size="xl"
              />
              <div className="text-3xl">💚</div>
              <Avatar
                src={otherProfile?.photo_urls?.[0]}
                name={otherProfile?.display_name}
                size="xl"
              />
            </div>

            <div className="flex flex-col gap-3">
              <Button size="lg" className="w-full" onClick={handleMessage}>
                Send a message
              </Button>
              <Button variant="ghost" size="lg" className="w-full" onClick={onDismiss}>
                Keep discovering
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
