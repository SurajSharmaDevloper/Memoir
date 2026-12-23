import { useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarBlank,
  CheckSquare,
  List,
  Moon,
  NotePencil,
  SignIn,
  Sun,
  UserPlus,
  X,
} from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useAuth } from '@/hooks/useAuth'
import { useRouteSeo } from '@/hooks/useRouteSeo'
import { getMattePanelStyle } from '@/components/molecules/MatteCard/tones'
import Logo from '@/components/atoms/Logo/Logo'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import Footer from '@/components/organisms/Footer/Footer'

const GUEST_NAV = [
  { to: '/guest/notes', label: 'My Notes', icon: NotePencil, tone: 'indigo' },
  { to: '/guest/todos', label: 'To-dos', icon: CheckSquare, tone: 'sage' },
  { to: '/guest/calendar', label: 'Calendar', icon: CalendarBlank, tone: 'blue' },
]

export default function GuestShell() {
  const { user, loading } = useAuth()
  const { dark, toggleTheme } = useAppTheme()
  const location = useLocation()
  useRouteSeo(location.pathname)
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  const sidebarStyle = {
    backgroundColor: dark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.94)',
    borderRight: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)'}`,
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
  }

  return (
    <div
      className="min-h-dvh w-full transition-colors duration-200"
      style={{
        backgroundColor: dark ? '#0b1120' : '#f4f6fa',
        color: dark ? '#f8fafc' : '#263244',
      }}
    >
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col justify-between overflow-hidden px-3.5 py-4 transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={sidebarStyle}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          <div
            className="flex items-center justify-between px-1 pb-3"
            style={{ borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}` }}
          >
            <button
              type="button"
              onClick={() => { navigate('/guest/notes'); setMobileOpen(false) }}
              className="cursor-pointer border-0 bg-transparent p-0"
              aria-label="Memoir Guest"
            >
              <Logo size="md" />
            </button>
            {mobileOpen && (
              <span className="lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar"
                  leftIcon={<X size={16} />}
                />
              </span>
            )}
          </div>

          <div className="px-1">
            <Badge tone="amber">Guest Mode · Local Storage</Badge>
          </div>

          <nav
            aria-label="Guest navigation"
            className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <p
              className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: dark ? '#94a3b8' : '#64748b' }}
            >
              Workspace
            </p>
            {GUEST_NAV.map((item) => {
              const Icon = item.icon
              const panelStyle = getMattePanelStyle(item.tone, dark)
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] font-medium no-underline transition-all ${
                      isActive ? 'font-semibold shadow-sm' : ''
                    }`
                  }
                  style={({ isActive }) => ({
                    backgroundColor: isActive
                      ? (dark ? 'rgba(252,211,77,0.16)' : '#fef3c7')
                      : 'transparent',
                    color: isActive
                      ? (dark ? '#fde68a' : '#78350f')
                      : (dark ? '#e2e8f0' : '#334155'),
                    border: `1px solid ${isActive ? (dark ? 'rgba(253,230,138,0.35)' : '#fcd34d') : 'transparent'}`,
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={panelStyle}>
                        <Icon size={15} weight="duotone" />
                      </span>
                      <span className="flex-1 truncate">{item.label}</span>
                      {isActive && (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: dark ? '#fde68a' : '#d97706' }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Guest footer: Theme toggle + Sign In / Register (replacing Notifications & Profile) */}
        <div
          className="mt-3 flex shrink-0 flex-col gap-2 pt-3"
          style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}` }}
        >
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-[11.5px] font-semibold shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            style={{
              backgroundColor: '#fcd34d',
              color: '#451a03',
              border: 'none',
            }}
          >
            <span className="flex items-center gap-2.5 text-left">
              <span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                style={{ backgroundColor: 'rgba(255,255,255,0.45)', color: '#78350f' }}
              >
                {dark ? <Moon size={15} weight="duotone" /> : <Sun size={15} weight="duotone" />}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[11.5px] font-bold">Mode</span>
                <span className="text-[10px] font-medium opacity-80">{dark ? 'Dark mode' : 'Light mode'}</span>
              </span>
            </span>
            <span
              className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
              style={{ backgroundColor: dark ? '#451a03' : 'rgba(69,26,3,0.28)' }}
            >
              <span
                className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
                style={{ transform: dark ? 'translateX(18px)' : 'translateX(3px)' }}
              />
            </span>
          </button>

          <Button
            to="/login"
            variant="ghost"
            fullWidth
            size="sm"
            leftIcon={<SignIn size={15} weight="duotone" />}
            style={{
              backgroundColor: 'transparent',
              color: dark ? '#fcd34d' : '#b45309',
              border: `1.5px solid ${dark ? '#fcd34d' : '#f59e0b'}`,
              boxShadow: 'none',
            }}
          >
            Sign In / Login
          </Button>
          <Button to="/register" variant="indigo" fullWidth size="sm" leftIcon={<UserPlus size={15} weight="duotone" />}>
            Create Account
          </Button>
        </div>
      </aside>

      <header
        className="sticky top-0 z-30 flex h-14 items-center justify-between px-4 lg:hidden"
        style={{
          backgroundColor: dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)',
          borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}`,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Logo size="sm" />
        <div className="flex items-center gap-2">
          <Button to="/login" variant="amber" size="xs">Login</Button>
          <Button
            variant="neutral"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            leftIcon={<List size={18} />}
          />
        </div>
      </header>

      <main className="flex min-h-dvh min-w-0 flex-col p-4 sm:p-6 lg:ml-64">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${location.pathname}-${dark ? 'dark' : 'light'}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex w-full flex-1 flex-col gap-5"
          >
            <Outlet />
            <Footer />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
