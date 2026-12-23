import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main
        role="status"
        style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--surface)', color: 'var(--text)' }}
      >
        Loading Memoir...
      </main>
    )
  }

  return user ? <Navigate to="/" replace /> : <Outlet />
}
