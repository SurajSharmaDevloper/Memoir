import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BellRinging,
  Books,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  CheckCircle,
  CheckSquare,
  Feather,
  HardDrives,
  Images,
  NotePencil,
  PlusCircle,
  Trash,
} from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { subscribeToNotes } from '@/services/firebase/notes'
import { createTask, subscribeToTasks, updateTask } from '@/services/firebase/tasks'
import { subscribeToCalendarEvents } from '@/services/firebase/calendar'
import { subscribeToReminders } from '@/services/firebase/reminders'
import { subscribeToTrash } from '@/services/firebase/trash'
import { listLibraryFiles } from '@/services/localStorage/libraryDb'
import { listMediaFiles } from '@/services/localStorage/mediaDb'
import BannerHeader from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { SkeletonGrid } from '@/components/atoms/Skeleton/Skeleton'

function toDayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function toJsDate(value) {
  if (!value) return null
  if (typeof value?.toDate === 'function') return value.toDate()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function getHeroMeta() {
  const h = new Date().getHours()
  if (h < 12) return { greeting: 'Good morning', img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80' }
  if (h < 18) return { greeting: 'Good afternoon', img: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80' }
  return { greeting: 'Good evening', img: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80' }
}

export default function Dashboard() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const [notes, setNotes] = useState([])
  const [tasks, setTasks] = useState([])
  const [events, setEvents] = useState([])
  const [reminders, setReminders] = useState([])
  const [trash, setTrash] = useState([])
  const [libCount, setLibCount] = useState(0)
  const [mediaCount, setMediaCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const [quickTitle, setQuickTitle] = useState('')
  const [adding, setAdding] = useState(false)
  const [taskFilter, setTaskFilter] = useState('all')

  const now = useMemo(() => new Date(), [])
  const todayKey = toDayKey(now)
  const [calYear, setCalYear] = useState(now.getFullYear())
  const [calMonth, setCalMonth] = useState(now.getMonth())
  const [selectedDay, setSelectedDay] = useState(todayKey)

  useEffect(() => {
    if (!uid) return undefined
    let firstLoad = true
    const done = () => { if (firstLoad) { firstLoad = false; setLoading(false) } }
    const u1 = subscribeToNotes(uid, (rows) => { setNotes(rows); done() }, done)
    const u2 = subscribeToTasks(uid, setTasks, () => {})
    const u3 = subscribeToCalendarEvents(uid, setEvents, () => {})
    const u4 = subscribeToReminders(uid, setReminders, () => {})
    const u5 = subscribeToTrash(uid, setTrash, () => {})
    listLibraryFiles(uid).then((rows) => setLibCount(rows.length)).catch(() => {})
    listMediaFiles(uid).then((rows) => setMediaCount(rows.length)).catch(() => {})
    return () => { u1?.(); u2?.(); u3?.(); u4?.(); u5?.() }
  }, [uid])

  const hero = getHeroMeta()
  const firstName = (user?.name || user?.displayName || 'there').split(/\s+/)[0]
  const activeNotes = notes.filter((n) => !n.isArchived)
  const openTasks = tasks.filter((t) => t.status !== 'completed' && !t.isArchived)
  const activeReminders = reminders.filter((r) => r.status !== 'completed' && r.status !== 'dismissed' && !r.isArchived)
  const upcomingEvents = useMemo(() => {
    return events
      .filter((e) => !e.isArchived)
      .map((e) => ({ ...e, _date: toJsDate(e.date) }))
      .filter((e) => e._date && e._date >= new Date(now.getFullYear(), now.getMonth(), now.getDate()))
      .sort((a, b) => a._date - b._date)
  }, [events, now])

  const filteredTasks = useMemo(() => {
    return openTasks.filter((t) => {
      if (taskFilter === 'high') return t.priority === 'High'
      if (taskFilter === 'today') {
        const d = toJsDate(t.dueDate)
        return d && toDayKey(d) === todayKey
      }
      return true
    }).slice(0, 6)
  }, [openTasks, taskFilter, todayKey])

  const handleQuickAdd = async (e) => {
    e.preventDefault()
    if (!quickTitle.trim() || !uid) return
    setAdding(true)
    try {
      await createTask(uid, {
        title: quickTitle.trim(),
        priority: taskFilter === 'high' ? 'High' : 'Medium',
        dueDate: taskFilter === 'today' ? todayKey : null,
      })
      setQuickTitle('')
    } finally {
      setAdding(false)
    }
  }

  // Mini Calendar grid
  const calDays = useMemo(() => {
    const first = new Date(calYear, calMonth, 1)
    const startOffset = first.getDay()
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < startOffset; i += 1) cells.push(null)
    for (let d = 1; d <= daysInMonth; d += 1) {
      const date = new Date(calYear, calMonth, d)
      cells.push({ day: d, key: toDayKey(date), date })
    }
    return cells
  }, [calYear, calMonth])

  const eventsByDay = useMemo(() => {
    const map = new Map()
    events.filter((e) => !e.isArchived).forEach((ev) => {
      const d = toJsDate(ev.date)
      if (!d) return
      const k = toDayKey(d)
      map.set(k, [...(map.get(k) || []), ev])
    })
    return map
  }, [events])

  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(calYear, calMonth, 1))
  const selectedDayEvents = eventsByDay.get(selectedDay) || []

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <SkeletonGrid count={1} cols="grid-cols-1" itemClass="h-40 rounded-2xl" />
        <SkeletonGrid count={4} cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" itemClass="h-28 rounded-2xl" />
        <SkeletonGrid count={2} cols="grid-cols-1 lg:grid-cols-12" itemClass="h-72 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={hero.img}
        minHeight="min-h-[164px]"
        badge={new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(now)}
        title={`${hero.greeting}, ${firstName}`}
        subtitle={
          openTasks.length
            ? `You have ${openTasks.length} open ${openTasks.length === 1 ? 'task' : 'tasks'} and ${upcomingEvents.length} upcoming ${upcomingEvents.length === 1 ? 'event' : 'events'}.`
            : 'All caught up! Enjoy your calm workspace.'
        }
        actions={
          <>
            <Button to="/notes" variant="amber" leftIcon={<Feather size={16} weight="duotone" />}>
              New Note
            </Button>
            <Button to="/todos" variant="outline" leftIcon={<CheckCircle size={16} weight="duotone" />}>
              Add Task
            </Button>
            <Button to="/reminders" variant="outline" leftIcon={<BellRinging size={16} weight="duotone" />}>
              Reminders
            </Button>
          </>
        }
      />

      {/* Primary Matte Stat Cards */}
      <section className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          sub="TASKS QUEUE"
          label="Open Tasks"
          value={openTasks.length}
          hint={openTasks.filter((t) => t.priority === 'High').length ? `${openTasks.filter((t) => t.priority === 'High').length} high priority` : 'Stay on track'}
          icon={<CheckSquare size={28} weight="duotone" />}
          tone="amber"
          to="/todos"
        />
        <StatCard
          sub="NOTEBOOK"
          label="Notes"
          value={activeNotes.length}
          hint={`${activeNotes.filter((n) => n.isPinned).length} pinned`}
          icon={<NotePencil size={28} weight="duotone" />}
          tone="indigo"
          to="/notes"
        />
        <StatCard
          sub="ALERTS"
          label="Reminders"
          value={activeReminders.length}
          hint={activeReminders.length ? 'Active schedule' : 'All clear'}
          icon={<BellRinging size={28} weight="duotone" />}
          tone="coral"
          to="/reminders"
        />
        <StatCard
          sub="CALENDAR"
          label="Upcoming"
          value={upcomingEvents.length}
          hint="Next events"
          icon={<CalendarBlank size={28} weight="duotone" />}
          tone="blue"
          to="/calendar"
        />
      </section>

      {/* Main Row: My Tasks (sage) + Interactive Calendar (blue) */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <WidgetCard
          className="lg:col-span-7"
          tone="sage"
          title="My Tasks"
          subtitle={`${openTasks.length} open`}
          icon={<CheckSquare size={18} weight="duotone" />}
          action={
            <div className="flex items-center gap-1.5">
              {['all', 'high', 'today'].map((key) => (
                <Button
                  key={key}
                  size="xs"
                  variant={taskFilter === key ? 'amber' : 'neutral'}
                  onClick={() => setTaskFilter(key)}
                >
                  {key === 'all' ? 'All' : key === 'high' ? 'High' : 'Today'}
                </Button>
              ))}
            </div>
          }
        >
          <form onSubmit={handleQuickAdd} className="flex items-center gap-2">
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Quick add a task…"
              className="h-9 min-w-0 flex-1 rounded-xl px-3 text-sm outline-none focus:ring-2 focus:ring-amber-400"
              style={{
                backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#ffffff',
                color: dark ? '#f8fafc' : '#0f172a',
                border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}`,
              }}
            />
            <Button type="submit" size="sm" variant="sage" loading={adding} loadingText="Adding…" leftIcon={<PlusCircle size={16} weight="duotone" />}>
              Add
            </Button>
          </form>

          <div className="flex flex-col gap-2">
            {filteredTasks.length === 0 ? (
              <p className="py-6 text-center text-sm" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                No tasks match this filter.
              </p>
            ) : (
              filteredTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                  style={{
                    backgroundColor: dark ? 'rgba(15,23,42,0.42)' : 'rgba(255,255,255,0.72)',
                    border: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}`,
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" style={{ color: dark ? '#f8fafc' : '#0f172a' }}>
                      {t.title}
                    </p>
                    {t.priority && <Badge tone={t.priority === 'High' ? 'coral' : t.priority === 'Low' ? 'blue' : 'amber'}>{t.priority}</Badge>}
                  </div>
                  <Button
                    size="xs"
                    variant="neutral"
                    onClick={() => updateTask(uid, t.id, { status: 'completed' })}
                    leftIcon={<CheckCircle size={14} weight="duotone" />}
                  >
                    Done
                  </Button>
                </div>
              ))
            )}
          </div>
        </WidgetCard>

        <WidgetCard
          className="lg:col-span-5"
          tone="blue"
          title={monthLabel}
          icon={<CalendarBlank size={18} weight="duotone" />}
          action={
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="neutral"
                aria-label="Previous month"
                onClick={() => {
                  if (calMonth === 0) { setCalMonth(11); setCalYear((y) => y - 1) } else { setCalMonth((m) => m - 1) }
                }}
                leftIcon={<CaretLeft size={14} />}
              />
              <Button
                size="xs"
                variant="blue"
                onClick={() => { setCalYear(now.getFullYear()); setCalMonth(now.getMonth()); setSelectedDay(todayKey) }}
              >
                Today
              </Button>
              <Button
                size="icon"
                variant="neutral"
                aria-label="Next month"
                onClick={() => {
                  if (calMonth === 11) { setCalMonth(0); setCalYear((y) => y + 1) } else { setCalMonth((m) => m + 1) }
                }}
                leftIcon={<CaretRight size={14} />}
              />
            </div>
          }
        >
          <div
            className="grid grid-cols-7 overflow-hidden rounded-2xl shadow-sm"
            style={{ border: `1px solid ${dark ? 'rgba(138,178,236,0.28)' : '#c5d6ee'}` }}
          >
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => {
              const isWeekend = i === 0 || i === 6
              return (
                <div
                  key={i}
                  className="py-2 text-center text-[11px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: isWeekend
                      ? (dark ? 'rgba(251,191,36,0.16)' : '#fef3c7')
                      : (dark ? 'rgba(59,130,246,0.18)' : '#e6effc'),
                    color: isWeekend
                      ? (dark ? '#fde68a' : '#92400e')
                      : (dark ? '#bfdbfe' : '#1e4b8a'),
                    borderBottom: `1.5px solid ${dark ? 'rgba(138,178,236,0.24)' : '#c5d6ee'}`,
                    borderRight: i < 6 ? `1px solid ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}` : 'none',
                  }}
                >
                  {d}
                </div>
              )
            })}
            {calDays.map((cell, idx) => {
              const colIdx = idx % 7
              const cellBorder = {
                borderRight: colIdx < 6 ? `1px solid ${dark ? 'rgba(255,255,255,0.08)' : '#dbe6f5'}` : 'none',
                borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : '#dbe6f5'}`,
              }
              if (!cell) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-10"
                    style={{
                      ...cellBorder,
                      backgroundColor: dark ? 'rgba(15,23,42,0.34)' : 'rgba(148,163,184,0.10)',
                    }}
                  />
                )
              }
              const isToday = cell.key === todayKey
              const isSelected = cell.key === selectedDay
              const hasEvents = eventsByDay.has(cell.key)
              const isWeekend = colIdx === 0 || colIdx === 6
              const cellBg = isSelected
                ? (dark ? 'rgba(252,211,77,0.26)' : '#fef08a')
                : isToday
                  ? (dark ? 'rgba(96,165,250,0.24)' : '#dbeafe')
                  : hasEvents
                    ? (dark ? 'rgba(16,185,129,0.16)' : '#ecfdf5')
                    : isWeekend
                      ? (dark ? 'rgba(148,163,184,0.09)' : '#f8fafc')
                      : (dark ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.72)')
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDay(cell.key)}
                  className="group relative flex h-10 cursor-pointer flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-all hover:brightness-95 dark:hover:brightness-110"
                  style={{
                    ...cellBorder,
                    backgroundColor: cellBg,
                    boxShadow: isSelected ? 'inset 0 0 0 2px #d97706' : isToday ? 'inset 0 0 0 1.5px #3b82f6' : 'none',
                  }}
                >
                  <span
                    className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-[11px] font-bold tabular-nums transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: isSelected
                        ? '#f59e0b'
                        : isToday
                          ? '#2563eb'
                          : isWeekend
                            ? (dark ? 'rgba(251,191,36,0.16)' : '#fef3c7')
                            : 'transparent',
                      color: isSelected || isToday
                        ? '#ffffff'
                        : isWeekend
                          ? (dark ? '#fde68a' : '#92400e')
                          : (dark ? '#e2e8f0' : '#263244'),
                    }}
                  >
                    {cell.day}
                  </span>
                  {hasEvents && <span className="h-1 w-1 rounded-full bg-emerald-500" />}
                </button>
              )
            })}
          </div>
          {selectedDayEvents.length > 0 && (
            <div className="flex flex-col gap-1.5">
              {selectedDayEvents.slice(0, 3).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-lg px-3 py-1.5 text-xs"
                  style={{ backgroundColor: dark ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.75)' }}
                >
                  <span className="truncate font-semibold">{ev.title}</span>
                  <Badge tone="amber">{selectedDay}</Badge>
                </div>
              ))}
            </div>
          )}
        </WidgetCard>
      </div>

      {/* Bottom Row: Recent Notes (indigo) + Reminders (coral) + Storage Strip (blue) */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <WidgetCard
          className="lg:col-span-6"
          tone="indigo"
          title="Recent Notes"
          icon={<NotePencil size={18} weight="duotone" />}
          action={<Button to="/notes" size="xs" variant="neutral">View all</Button>}
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {activeNotes.slice(0, 4).map((n) => (
              <Link
                key={n.id}
                to="/notes"
                className="flex flex-col gap-1.5 rounded-xl p-3 no-underline transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: dark ? 'rgba(15,23,42,0.42)' : 'rgba(255,255,255,0.78)',
                  border: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}`,
                }}
              >
                <p className="truncate text-sm font-semibold" style={{ color: dark ? '#f8fafc' : '#0f172a' }}>
                  {n.title || 'Untitled note'}
                </p>
                <p className="line-clamp-2 text-xs" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                  {n.content || 'Empty note'}
                </p>
              </Link>
            ))}
            {activeNotes.length === 0 && (
              <p className="col-span-full py-6 text-center text-sm" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                No notes yet. Create your first note!
              </p>
            )}
          </div>
        </WidgetCard>

        <WidgetCard
          className="lg:col-span-6"
          tone="coral"
          title="Active Reminders"
          icon={<BellRinging size={18} weight="duotone" />}
          action={<Button to="/reminders" size="xs" variant="neutral">Manage</Button>}
        >
          <div className="flex flex-col gap-2">
            {activeReminders.slice(0, 4).map((r) => {
              const d = toJsDate(r.reminderDate)
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                  style={{
                    backgroundColor: dark ? 'rgba(15,23,42,0.42)' : 'rgba(255,255,255,0.78)',
                    border: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}`,
                  }}
                >
                  <span className="truncate text-sm font-medium">{r.title}</span>
                  <Badge tone="amber">{d ? d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'Soon'}</Badge>
                </div>
              )
            })}
            {activeReminders.length === 0 && (
              <p className="py-6 text-center text-sm" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                No active reminders right now.
              </p>
            )}
          </div>
        </WidgetCard>
      </div>

      {/* Storage Utility Strip */}
      <WidgetCard tone="blue" title="Library, Gallery & Storage" icon={<HardDrives size={18} weight="duotone" />}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Button to="/library" variant="neutral" fullWidth leftIcon={<Books size={16} weight="duotone" />}>
            {libCount} Library Files
          </Button>
          <Button to="/medias" variant="neutral" fullWidth leftIcon={<Images size={16} weight="duotone" />}>
            {mediaCount} Gallery Items
          </Button>
          <Button to="/bin" variant="neutral" fullWidth leftIcon={<Trash size={16} weight="duotone" />}>
            {trash.length} Items in Bin
          </Button>
        </div>
      </WidgetCard>
    </div>
  )
}
