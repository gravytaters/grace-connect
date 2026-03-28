import { useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import type { Profile } from '../types'

export function useProfile(userId: string | undefined) {
  const { currentUser, setCurrentUser } = useAppStore()

  const fetchProfile = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (data) setCurrentUser(data as Profile)
  }, [userId, setCurrentUser])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  async function updateProfile(updates: Partial<Profile>) {
    if (!userId) return { error: new Error('Not authenticated') }
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
    if (!error) {
      setCurrentUser({ ...currentUser!, ...updates })
    }
    return { error }
  }

  return { profile: currentUser, fetchProfile, updateProfile }
}
