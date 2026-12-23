import { useEffect, useMemo, useState } from 'react'
import { CalendarBlank, CaretLeft, CaretRight, Plus, Trash, X } from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import {
  createCalendarEvent,
  deleteCalendarEvent,
  fetchIndianHolidays,
  subscribeToCalendarEvents,
} from '@/services/firebase/calendar'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'

function toKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function toJsDate(value) {
  if (!value) return null
  if (typeof value?.toDate === 'function') return value.toDate()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export default function Calendar() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const now = useMemo(() => new Date(), [])
  const todayKey = toKey(now)
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState(todayKey)
  const [events, setEvents] = useState([])
  const [holidays, setHolidays] = useState([])

  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [dateInput, setDateInput] = useState(todayKey)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!uid) return undefined
    const unsub = subscribeToCalendarEvents(uid, setEvents, () => {})
    return () => unsub?.()
  }, [uid])

  useEffect(() => {
    const controller = new AbortController()
    fetchIndianHolidays(year, controller.signal)
      .then((list) => setHolidays(Array.isArray(list) ? list : []))
      .catch(() => {})
    return () => controller.abort()
  }, [year])

  const cells = useMemo(() => {
    const first = new Date(year, month, 1)
    const offset = first.getDay()
    const total = new Date(year, month + 1, 0).getDate()
    const arr = []
    for (let i = 0; i < offset; i += 1) arr.push(null)
    for (let d = 1; d <= total; d += 1) {
      const dt = new Date(year, month, d)
      arr.push({ day: d, key: toKey(dt), dt })
    }
    return arr
  }, [year, month])

  const byDay = useMemo(() => {
    const map = new Map()
    events.filter((e) => !e.isArchived).forEach((ev) => {
      const d = toJsDate(ev.date)
      if (!d) return
      const k = toKey(d)
      map.set(k, [...(map.get(k) || []), { ...ev, kind: 'personal', _date: d }])
    })
    holidays.forEach((h) => {
      const k = h.date
      if (!k) return
      map.set(k, [...(map.get(k) || []), { id: h.id || `hol-${k}-${h.title}`, title: h.title || h.name, kind: 'holiday', _date: new Date(`${k}T00:00:00`) }])
    })
    return map
  }, [events, holidays])

  const upcoming = useMemo(() => {
    const list = []
    byDay.forEach((items) => items.forEach((item) => { if (item._date >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) list.push(item) }))
    return list.sort((a, b) => a._date - b._date).slice(0, 8)
  }, [byDay, now])

  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!uid || !title.trim() || !dateInput) return
    setSaving(true)
    try {
      await createCalendarEvent(uid, { title: title.trim(), date: new Date(`${dateInput}T00:00:00`), category: 'Personal' })
      setTitle('')
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.calendar}
        icon={<CalendarBlank size={24} weight="duotone" />}
        title="Calendar"
        subtitle={monthLabel}
        actions={
          <>
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10"
              aria-label="Previous month"
              onClick={() => (month === 0 ? (setMonth(11), setYear((y) => y - 1)) : setMonth((m) => m - 1))}
              leftIcon={<CaretLeft size={16} />}
            />
            <Button variant="outline" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); setSelected(todayKey) }}>
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10"
              aria-label="Next month"
              onClick={() => (month === 11 ? (setMonth(0), setYear((y) => y + 1)) : setMonth((m) => m + 1))}
              leftIcon={<CaretRight size={16} />}
            />
            <Button variant="amber" leftIcon={<Plus size={16} weight="bold" />} onClick={() => { setDateInput(selected); setModalOpen(true) }}>
              Add Event
            </Button>
          </>
        }
      />

      {modalOpen && (
        <form onSubmit={handleSave} className="flex flex-col gap-3 rounded-2xl p-5" style={getMatteCardStyle('blue', dark)}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">New Calendar Event</h2>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setModalOpen(false)} leftIcon={<X size={16} />} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title…"
              className="h-10 rounded-xl px-3.5 text-sm outline-none sm:col-span-2"
              style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
            />
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="h-10 rounded-xl px-3 text-sm outline-none"
              style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="neutral" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="amber" size="sm" loading={saving} loadingText="Saving…">Save Event</Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-4">
        <WidgetCard className="xl:col-span-3" tone="blue">
          <div className="overflow-x-auto">
          <div className="grid min-w-[520px] grid-cols-7 overflow-hidden rounded-xl" style={{ border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)'}` }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div
                key={d}
                className="py-2 text-center text-xs font-bold"
                style={{
                  backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.65)',
                  borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)'}`,
                }}
              >
                {d}
              </div>
            ))}
            {cells.map((cell, i) => {
              if (!cell) {
                return (
                  <div
                    key={`e-${i}`}
                    className="min-h-[82px]"
                    style={{
                      borderRight: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'}`,
                      borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'}`,
                    }}
                  />
                )
              }
              const items = byDay.get(cell.key) || []
              const isToday = cell.key === todayKey
              const isSel = cell.key === selected
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelected(cell.key)}
                  className="flex min-h-[82px] cursor-pointer flex-col items-start gap-1 p-1.5 text-left transition-colors"
                  style={{
                    backgroundColor: isSel
                      ? (dark ? 'rgba(252,211,77,0.18)' : '#fef3c7')
                      : isToday
                        ? (dark ? 'rgba(96,165,250,0.16)' : '#eff6ff')
                        : 'transparent',
                    borderRight: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'}`,
                    borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'}`,
                  }}
                >
                  <span className="text-xs font-bold">{cell.day}</span>
                  {items.slice(0, 2).map((ev) => (
                    <span
                      key={ev.id}
                      className="w-full truncate rounded px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: ev.kind === 'holiday' ? '#fde68a' : '#a7f3d0',
                        color: ev.kind === 'holiday' ? '#78350f' : '#064e3b',
                      }}
                    >
                      {ev.title}
                    </span>
                  ))}
                  {items.length > 2 && <span className="text-[10px] opacity-70">+{items.length - 2} more</span>}
                </button>
              )
            })}
          </div>
          </div>
        </WidgetCard>

        <WidgetCard tone="indigo" title="Upcoming" subtitle={`${upcoming.length} scheduled`}>
          <div className="flex flex-col gap-2.5">
            {upcoming.length === 0 ? (
              <p className="py-6 text-center text-sm opacity-75">No upcoming events.</p>
            ) : (
              upcoming.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 rounded-xl p-2.5"
                  style={getMatteCardStyle(ev.kind === 'holiday' ? 'amber' : 'sage', dark)}
                >
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-white/75 text-slate-900 dark:bg-slate-900/50 dark:text-slate-100">
                    <span className="text-[10px] font-bold uppercase">{ev._date.toLocaleString('en', { month: 'short' })}</span>
                    <span className="text-sm font-bold leading-none">{ev._date.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{ev.title}</p>
                    <Badge tone={ev.kind === 'holiday' ? 'amber' : 'sage'}>{ev.kind === 'holiday' ? 'Holiday' : 'Personal'}</Badge>
                  </div>
                  {ev.kind === 'personal' && (
                    <Button size="icon" variant="coral" aria-label="Delete event" onClick={() => deleteCalendarEvent(uid, ev.id)} leftIcon={<Trash size={13} />} />
                  )}
                </div>
              ))
            )}
          </div>
        </WidgetCard>
      </div>
    </div>
  )
}
