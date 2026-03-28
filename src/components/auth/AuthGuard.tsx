import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useAppStore } from '../../store/useAppStore'
import { Spinner } from '../ui/Spinner'
import { useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { Profile } from '../../types'

export function AuthGuard() {
  const { user, loading } = useAuth()
  const { currentUser, setCurrentUser } = useAppStore()

  useEffect(() => {
    if (user && !currentUser) {
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data) setCurrentUser(data as Profile)
        })
    }
  }, [user, currentUser, setCurrentUser])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-svh">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" replace />

  // Redirect to onboarding if profile is incomplete
  if (currentUser && !currentUser.is_complete && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }

  return <Outlet />
}
