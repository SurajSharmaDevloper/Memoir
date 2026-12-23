import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Archive,
  Bell,
  BellRinging,
  Books,
  CalendarBlank,
  CheckCircle,
  CheckSquare,
  House,
  Images,
  Moon,
  NotePencil,
  Sun,
  Trash,
  UserCircle,
  X,
} from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { auth } from '@/services/firebase/auth'
import { subscribeToReminders } from '@/services/firebase/reminders'
import { subscribeToTasks } from '@/services/firebase/tasks'
import { loadUserProfile } from '@/services/firebase/profile'
import { getMattePanelStyle } from '@/components/molecules/MatteCard/tones'
import Logo from '@/components/atoms/Logo/Logo'
import Button from '@/components/atoms/Button/Button'

const WORKSPACE_NAV = [
  { to: '/', label: 'Dashboard', icon: House, tone: 'amber', end: true },
  { to: '/notes', label: 'My Notes', icon: NotePencil, tone: 'indigo' },
  { to: '/todos', label: 'To-dos', icon: CheckSquare, tone: 'sage' },
  { to: '/calendar', label: 'Calendar', icon: CalendarBlank, tone: 'blue' },
  { to: '/reminders', label: 'Reminders', icon: BellRinging, tone: 'coral' },
]

const PERSONAL_NAV = [
  { to: '/library', label: 'My Library', icon: Books, tone: 'blue' },
  { to: '/medias', label: 'Gallery', icon: Images, tone: 'indigo' },
  { to: '/archived', label: 'Archived', icon: Archive, tone: 'sage' },
  { to: '/bin', label: 'Bin', icon: Trash, tone: 'coral' },
]

function toDate(value) {
  if (!value) return null
  if (typeof value?.toDate === 'function') return value.toDate()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { user } = useAuth()
  const { dark, toggleTheme } = useAppTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('memoir-read-notifs') || '[]')
    } catch {
      return []
    }
  })
  const [profileMeta, setProfileMeta] = useState(null)
  const [avatarBroken, setAvatarBroken] = useState(false)

  useEffect(() => {
    if (!user?.uid) return undefined
    let active = true
    loadUserProfile(user.uid).then((p) => {
      if (active) setProfileMeta(p)
    }).catch(() => { })

    const reminderItems = { list: [] }
    const taskItems = { list: [] }
    const sync = () => {
      const merged = []
      const now = Date.now()
      reminderItems.list.forEach((r) => {
        if (r.status === 'completed' || r.status === 'dismissed' || r.isArchived) return
        const d = toDate(r.reminderDate)
        merged.push({
          id: `rem-${r.id}`,
          title: r.title || 'Reminder',
          subtitle: d ? d.toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Upcoming',
          overdue: d ? d.getTime() < now : false,
          to: '/reminders',
          tone: 'amber',
        })
      })
      taskItems.list.forEach((t) => {
        if (t.status === 'completed' || t.isArchived) return
        if (t.priority === 'High') {
          merged.push({
            id: `task-${t.id}`,
            title: t.title || 'High priority task',
            subtitle: 'High priority task',
            overdue: false,
            to: '/todos',
            tone: 'sage',
          })
        }
      })
      setNotifications(merged.slice(0, 12))
    }

    const u1 = subscribeToReminders(user.uid, (rows) => { reminderItems.list = rows; sync() }, () => { })
    const u2 = subscribeToTasks(user.uid, (rows) => { taskItems.list = rows; sync() }, () => { })
    return () => { active = false; u1?.(); u2?.() }
  }, [user?.uid])

  useEffect(() => {
    if (!notifOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setNotifOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [notifOpen])

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length
  const markRead = (id) => {
    const next = Array.from(new Set([...readIds, id]))
    setReadIds(next)
    localStorage.setItem('memoir-read-notifs', JSON.stringify(next))
  }
  const markAllRead = () => {
    const next = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]))
    setReadIds(next)
    localStorage.setItem('memoir-read-notifs', JSON.stringify(next))
  }

  const displayName = profileMeta?.displayName || auth.currentUser?.displayName || user?.name || user?.displayName || 'Memoir User'
  const email = auth.currentUser?.email || user?.email || ''
  const avatar = profileMeta?.avatar || auth.currentUser?.photoURL || user?.photoURL || localStorage.getItem(`memoir-avatar-${user?.uid}`) || ''

  const renderGroup = (title, items) => (
    <div className="flex flex-col gap-1">
      <p
        className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest"
        style={{ color: dark ? '#94a3b8' : '#64748b' }}
      >
        {title}
      </p>
      {items.map((item) => {
        const Icon = item.icon
        const panelStyle = getMattePanelStyle(item.tone, dark)
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] font-medium transition-all no-underline ${isActive ? 'font-semibold shadow-sm' : ''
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
    </div>
  )

  const sidebarStyle = {
    backgroundColor: dark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.94)',
    borderRight: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)'}`,
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col justify-between overflow-hidden px-3.5 py-4 transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        style={sidebarStyle}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          {/* Logo */}
          <div
            className="flex items-center justify-between px-1 pb-3"
            style={{ borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}` }}
          >
            <button
              type="button"
              onClick={() => { navigate('/'); onCloseMobile?.() }}
              className="cursor-pointer bg-transparent p-0 border-0"
              aria-label="Go to Dashboard"
            >
              <Logo size="md" />
            </button>
            {mobileOpen && (
              <span className="lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onCloseMobile}
                  aria-label="Close sidebar"
                  leftIcon={<X size={16} />}
                />
              </span>
            )}
          </div>

          {/* Nav (no visible scrollbar) */}
          <nav
            aria-label="Workspace navigation"
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {renderGroup('Workspace', WORKSPACE_NAV)}
            {renderGroup('Personal', PERSONAL_NAV)}
          </nav>
        </div>

        {/* Footer controls */}
        <div
          className="mt-3 flex shrink-0 flex-col gap-2 pt-3"
          style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}` }}
        >
          {/* Notifications trigger (solid coral) */}
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-[11.5px] font-semibold shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            style={{
              backgroundColor: '#fca5a5',
              color: '#450a0a',
              border: 'none',
            }}
          >
            <span className="flex items-center gap-2.5">
              <span
                className="grid h-7 w-7 place-items-center rounded-lg"
                style={{ backgroundColor: 'rgba(255,255,255,0.45)', color: '#7f1d1d' }}
              >
                <Bell size={15} weight="duotone" />
              </span>
              <span className='text-sm font-semibold text-neutral-700' >Notifications</span>
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Dark / Light mode switch (solid amber) */}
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

          {/* Profile mini-card (solid sky blue + Firebase Google avatar) */}
          <NavLink
            to="/profile"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 no-underline shadow-sm transition-transform hover:-translate-y-0.5"
            style={{
              backgroundColor: location.pathname === '/profile' ? '#60a5fa' : '#93c5fd',
              color: '#0f172a',
              border: 'none',
            }}
          >
            {avatar && !avatarBroken ? (
              <img
                src={avatar}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarBroken(true)}
                className="h-9 w-9 shrink-0 rounded-full border-2 border-white/80 object-cover shadow-sm"
              />
            ) : (
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.55)', color: '#1e3a8a' }}
              >
                <UserCircle size={22} weight="duotone" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold" style={{ color: '#0f172a' }}>
                {displayName}
              </p>
              <p className="truncate text-[11px] font-medium" style={{ color: '#1e3a8a' }}>
                {email}
              </p>
            </div>
          </NavLink>
        </div>
      </aside>

      {/* Floating Notifications Drawer */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-4 left-4 right-4 z-[60] max-h-[70vh] w-auto overflow-hidden rounded-2xl shadow-2xl sm:left-[17rem] sm:right-auto sm:w-80"
            style={{
              backgroundColor: dark ? 'rgba(15,23,42,0.96)' : 'rgba(255,255,255,0.98)',
              border: `1px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)'}`,
              backdropFilter: 'blur(18px)',
            }}
          >
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}` }}
            >
              <h3 className="text-sm font-bold" style={{ color: dark ? '#f8fafc' : '#0f172a' }}>
                Notifications
              </h3>
              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <Button size="xs" variant="amber" onClick={markAllRead}>
                    Mark all
                  </Button>
                )}
                <Button size="icon" variant="ghost" onClick={() => setNotifOpen(false)} aria-label="Close notifications" leftIcon={<X size={15} />} />
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-1.5">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <CheckCircle size={28} weight="duotone" className="text-emerald-500" />
                  <p className="text-xs font-medium" style={{ color: dark ? '#cbd5e1' : '#64748b' }}>
                    All caught up! No active alerts.
                  </p>
                </div>
              ) : (
                notifications.map((n) => {
                  const isRead = readIds.includes(n.id)
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markRead(n.id)
                        setNotifOpen(false)
                        navigate(n.to)
                      }}
                      className="flex w-full cursor-pointer flex-col gap-0.5 rounded-xl p-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: isRead
                          ? 'transparent'
                          : (dark ? 'rgba(251,191,36,0.10)' : '#fef9c3'),
                        border: `1px solid ${isRead ? 'transparent' : (dark ? 'rgba(251,191,36,0.28)' : '#fde68a')}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold" style={{ color: dark ? '#f8fafc' : '#0f172a' }}>
                          {n.title}
                        </span>
                        {!isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />}
                      </div>
                      <span className="text-[11px]" style={{ color: n.overdue ? '#dc2626' : (dark ? '#94a3b8' : '#64748b') }}>
                        {n.overdue ? `Overdue · ${n.subtitle}` : n.subtitle}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
