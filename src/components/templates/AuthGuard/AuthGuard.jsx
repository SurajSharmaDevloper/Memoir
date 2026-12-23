import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

function WorkspaceSkeleton() {
  const dark = typeof window !== 'undefined' && localStorage.getItem('memoir-theme') === 'dark'
  const bar = `memoir-skeleton-bar${dark ? ' memoir-skeleton-bar--dark' : ''}`
  const bg = dark ? '#0f172a' : '#f8f9fb'
  const sideBg = dark ? '#111827' : '#ffffff'
  const border = dark ? 'rgba(255,255,255,0.10)' : '#e2e8f0'

  return (
    <div
      role="status"
      aria-label="Loading workspace"
      style={{ display: 'flex', minHeight: '100dvh', width: '100%', background: bg, position: 'relative' }}
    >
      <div className="memoir-loading-topbar" aria-hidden="true" />
      <aside
        className="hidden lg:flex flex-col gap-4 shrink-0"
        style={{
          width: '256px',
          padding: '24px 16px',
          background: sideBg,
          borderRight: `1px solid ${border}`,
        }}
      >
        <div className={bar} style={{ height: '36px', width: '140px', marginBottom: '12px' }} />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={`w-${i}`} className={bar} style={{ height: '34px', width: '100%' }} />
        ))}
        <div style={{ height: '16px' }} />
        {[1, 2, 3, 4].map((i) => (
          <div key={`p-${i}`} className={bar} style={{ height: '34px', width: '100%' }} />
        ))}
        <div className={bar} style={{ height: '42px', width: '100%', marginTop: 'auto' }} />
      </aside>

      <main style={{ flex: 1, minWidth: 0, padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className={bar} style={{ height: '156px', width: '100%', borderRadius: '18px' }} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={`s-${i}`} className={bar} style={{ height: '112px', width: '100%', borderRadius: '16px' }} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`${bar} lg:col-span-7`} style={{ height: '320px', width: '100%', borderRadius: '16px' }} />
          <div className={`${bar} lg:col-span-5`} style={{ height: '320px', width: '100%', borderRadius: '16px' }} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`${bar} lg:col-span-7`} style={{ height: '220px', width: '100%', borderRadius: '16px' }} />
          <div className={`${bar} lg:col-span-5`} style={{ height: '220px', width: '100%', borderRadius: '16px' }} />
        </div>
      </main>
      <div
        style={{
          position: 'fixed',
          right: '20px',
          bottom: '20px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 14px',
          borderRadius: '999px',
          background: dark ? 'rgba(30,41,59,0.85)' : 'rgba(255,255,255,0.92)',
          border: `1px solid ${dark ? 'rgba(138,178,236,0.35)' : 'rgba(91,143,217,0.35)'}`,
          boxShadow: '0 8px 24px -8px rgba(15,23,42,0.35)',
          backdropFilter: 'blur(12px)',
          fontSize: '12px',
          fontWeight: 600,
          color: dark ? '#e2e8f0' : '#1e293b',
        }}
      >
        <span className="memoir-loading-spinner" aria-hidden="true" />
        <span>Syncing Memoir…</span>
      </div>
    </div>
  )
}

export default function AuthGuard() {
  const { user, loading, error } = useAuth()
  if (loading) return <WorkspaceSkeleton />
  if (error && !user) return <Navigate to="/guest/notes" replace />
  if (!user) return <Navigate to="/guest/notes" replace />
  return <Outlet />
}
