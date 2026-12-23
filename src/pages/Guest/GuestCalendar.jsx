import { useMemo, useState } from 'react'
import { CalendarBlank, CaretLeft, CaretRight, Plus, Trash, X } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { guestId, loadGuestData, saveGuestData } from '@/services/localStorage/guestDb'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import Button from '@/components/atoms/Button/Button'
import Input from '@/components/atoms/Input/Input'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'

function toKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function GuestCalendar() {
  const { dark } = useAppTheme()
  const now = useMemo(() => new Date(), [])
  const todayKey = toKey(now)
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState(todayKey)
  const [events, setEvents] = useState(() => loadGuestData('events', []))
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [dateInput, setDateInput] = useState(todayKey)

  const persist = (next) => { setEvents(next); saveGuestData('events', next) }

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
    events.forEach((ev) => {
      if (!ev.date) return
      map.set(ev.date, [...(map.get(ev.date) || []), ev])
    })
    return map
  }, [events])

  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1))
  const upcoming = [...events].sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 8)

  const handleSave = (e) => {
    e.preventDefault()
    if (!title.trim() || !dateInput) return
    persist([...events, { id: guestId(), title: title.trim(), date: dateInput }])
    setTitle('')
    setModalOpen(false)
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.calendar}
        icon={<CalendarBlank size={24} weight="duotone" />}
        badge="Guest Mode · Saved in Browser"
        title="Calendar"
        subtitle={monthLabel}
        actions={
          <>
            <Button variant="outline" size="icon" className="h-10 w-10" aria-label="Previous month" onClick={() => (month === 0 ? (setMonth(11), setYear((y) => y - 1)) : setMonth((m) => m - 1))} leftIcon={<CaretLeft size={16} />} />
            <Button variant="outline" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); setSelected(todayKey) }}>Today</Button>
            <Button variant="outline" size="icon" className="h-10 w-10" aria-label="Next month" onClick={() => (month === 11 ? (setMonth(0), setYear((y) => y + 1)) : setMonth((m) => m + 1))} leftIcon={<CaretRight size={16} />} />
            <Button variant="amber" leftIcon={<Plus size={16} weight="bold" />} onClick={() => { setDateInput(selected); setModalOpen(true) }}>Add Event</Button>
          </>
        }
      />

      {modalOpen && (
        <form onSubmit={handleSave} className="flex flex-col gap-3 rounded-2xl p-5" style={getMatteCardStyle('blue', dark)}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">New Local Event</h2>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setModalOpen(false)} leftIcon={<X size={16} />} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input placeholder="Event title…" value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2" />
            <Input type="date" value={dateInput} onChange={(e) => setDateInput(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="neutral" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="amber" size="sm">Save Event</Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-4">
        <WidgetCard className="xl:col-span-3" tone="blue">
          <div className="overflow-x-auto">
            <div className="grid min-w-[540px] grid-cols-7 overflow-hidden rounded-2xl shadow-sm" style={{ border: `1px solid ${dark ? 'rgba(138,178,236,0.28)' : '#c5d6ee'}` }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, idx) => {
                const isWeekend = idx === 0 || idx === 6
                return (
                  <div
                    key={d}
                    className="py-2.5 text-center text-xs font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: isWeekend ? (dark ? 'rgba(251,191,36,0.16)' : '#fef3c7') : (dark ? 'rgba(59,130,246,0.18)' : '#e6effc'),
                      color: isWeekend ? (dark ? '#fde68a' : '#92400e') : (dark ? '#bfdbfe' : '#1e4b8a'),
                      borderBottom: `1.5px solid ${dark ? 'rgba(138,178,236,0.24)' : '#c5d6ee'}`,
                      borderRight: idx < 6 ? `1px solid ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}` : 'none',
                    }}
                  >
                    {d}
                  </div>
                )
              })}
              {cells.map((cell, i) => {
                const colIdx = i % 7
                const cellBorder = {
                  borderRight: colIdx < 6 ? `1px solid ${dark ? 'rgba(255,255,255,0.08)' : '#dbe6f5'}` : 'none',
                  borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : '#dbe6f5'}`,
                }
                if (!cell) return <div key={`e-${i}`} className="min-h-[82px]" style={{ ...cellBorder, backgroundColor: dark ? 'rgba(15,23,42,0.34)' : 'rgba(148,163,184,0.10)' }} />
                const items = byDay.get(cell.key) || []
                const isToday = cell.key === todayKey
                const isSel = cell.key === selected
                const isWeekend = colIdx === 0 || colIdx === 6
                const cellBg = isSel ? (dark ? 'rgba(252,211,77,0.26)' : '#fef08a') : isToday ? (dark ? 'rgba(96,165,250,0.24)' : '#dbeafe') : items.length ? (dark ? 'rgba(16,185,129,0.14)' : '#ecfdf5') : isWeekend ? (dark ? 'rgba(148,163,184,0.09)' : '#f8fafc') : (dark ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.72)')
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelected(cell.key)}
                    className="flex min-h-[82px] cursor-pointer flex-col items-start gap-1 p-2 text-left transition-all hover:brightness-95"
                    style={{ ...cellBorder, backgroundColor: cellBg, boxShadow: isSel ? 'inset 0 0 0 2px #d97706' : isToday ? 'inset 0 0 0 1.5px #3b82f6' : 'none' }}
                  >
                    <span
                      className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums"
                      style={{
                        backgroundColor: isSel ? '#f59e0b' : isToday ? '#2563eb' : isWeekend ? (dark ? 'rgba(251,191,36,0.16)' : '#fef3c7') : 'transparent',
                        color: isSel || isToday ? '#fff' : isWeekend ? (dark ? '#fde68a' : '#92400e') : (dark ? '#e2e8f0' : '#263244'),
                      }}
                    >
                      {cell.day}
                    </span>
                    {items.slice(0, 2).map((ev) => (
                      <span key={ev.id} className="w-full truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: '#a7f3d0', color: '#064e3b' }}>
                        {ev.title}
                      </span>
                    ))}
                  </button>
                )
              })}
            </div>
          </div>
        </WidgetCard>

        <WidgetCard tone="indigo" title="Saved Events" subtitle={`${upcoming.length} local`}>
          <div className="flex flex-col gap-2">
            {upcoming.length === 0 ? (
              <p className="py-6 text-center text-sm opacity-75">No events yet.</p>
            ) : (
              upcoming.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-2 rounded-xl p-2.5" style={getMatteCardStyle('sage', dark)}>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{ev.title}</p>
                    <Badge tone="sage">{ev.date}</Badge>
                  </div>
                  <Button size="icon" variant="coral" aria-label="Delete event" onClick={() => persist(events.filter((x) => x.id !== ev.id))} leftIcon={<Trash size={13} />} />
                </div>
              ))
            )}
          </div>
        </WidgetCard>
      </div>
    </div>
  )
}
