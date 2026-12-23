import { useEffect, useMemo, useState } from 'react'
import { Archive, ArrowCounterClockwise, CalendarBlank, CheckSquare, NotePencil, Trash } from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { onSnapshot } from 'firebase/firestore'
import { subscribeToNotes, updateNote } from '@/services/firebase/notes'
import { tasksCollection, updateTask } from '@/services/firebase/tasks'
import { subscribeToCalendarEvents, updateCalendarEvent } from '@/services/firebase/calendar'
import { subscribeToReminders, updateReminder } from '@/services/firebase/reminders'
import { moveToTrash } from '@/services/firebase/trash'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import SearchToolbar from '@/components/molecules/SearchToolbar/SearchToolbar'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'

export default function Archived() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const [notes, setNotes] = useState([])
  const [tasks, setTasks] = useState([])
  const [events, setEvents] = useState([])
  const [reminders, setReminders] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    if (!uid) return undefined
    const u1 = subscribeToNotes(uid, setNotes, () => {})
    const u2 = onSnapshot(tasksCollection(uid), (snap) => {
      setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    }, () => {})
    const u3 = subscribeToCalendarEvents(uid, setEvents, () => {})
    const u4 = subscribeToReminders(uid, setReminders, () => {})
    return () => { u1?.(); u2?.(); u3?.(); u4?.() }
  }, [uid])

  const allItems = useMemo(() => [
    ...notes.filter((n) => n.isArchived).map((x) => ({ ...x, _col: 'notes', _group: 'Notes', _tone: 'blue' })),
    ...tasks.filter((t) => t.isArchived).map((x) => ({ ...x, _col: 'tasks', _group: 'Tasks', _tone: 'sage' })),
    ...events.filter((e) => e.isArchived).map((x) => ({ ...x, _col: 'calendarEvents', _group: 'Events', _tone: 'amber' })),
    ...reminders.filter((r) => r.isArchived).map((x) => ({ ...x, _col: 'reminders', _group: 'Reminders', _tone: 'indigo' })),
  ], [notes, tasks, events, reminders])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allItems
      .filter((i) => filter === 'All' || i._group === filter)
      .filter((i) => !q || String(i.title || '').toLowerCase().includes(q) || String(i.content || '').toLowerCase().includes(q))
  }, [allItems, search, filter])

  const restoreItem = async (item) => {
    if (!uid) return
    if (item._col === 'notes') await updateNote(uid, item.id, { isArchived: false })
    else if (item._col === 'tasks') await updateTask(uid, item.id, { isArchived: false })
    else if (item._col === 'calendarEvents') await updateCalendarEvent(uid, item.id, { isArchived: false })
    else if (item._col === 'reminders') await updateReminder(uid, item.id, { isArchived: false })
  }

  const restoreAll = async () => {
    for (const item of allItems) {
      await restoreItem(item)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.archived}
        icon={<Archive size={24} weight="duotone" />}
        title="Archived"
        subtitle="Items tucked away safely — restore anytime or move to Bin."
        actions={
          allItems.length > 0 && (
            <Button variant="amber" leftIcon={<ArrowCounterClockwise size={16} weight="duotone" />} onClick={restoreAll}>
              Restore all
            </Button>
          )
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard sub="ARCHIVE" label="Total" value={allItems.length} hint="Stored safely" icon={<Archive size={28} weight="duotone" />} tone="indigo" />
        <StatCard sub="NOTEBOOK" label="Notes" value={notes.filter((n) => n.isArchived).length} hint="Archived notes" icon={<NotePencil size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="TASKS" label="Tasks" value={tasks.filter((t) => t.isArchived).length} hint="Paused or done" icon={<CheckSquare size={28} weight="duotone" />} tone="sage" />
        <StatCard sub="SCHEDULE" label="Events" value={events.filter((e) => e.isArchived).length + reminders.filter((r) => r.isArchived).length} hint="Dates & alerts" icon={<CalendarBlank size={28} weight="duotone" />} tone="amber" />
      </section>

      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder="Search archived items…"
        filters={['All', 'Notes', 'Tasks', 'Events', 'Reminders']}
        activeFilter={filter}
        onFilter={setFilter}
        tone="blue"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 ? (
          <EmptyState icon={<Archive size={28} weight="duotone" />} title="Nothing archived yet" description="Archive notes or tasks from any page to tuck them away here." tone="indigo" />
        ) : (
          filtered.map((item) => (
            <article key={`${item._col}-${item.id}`} className="flex flex-col justify-between gap-3 rounded-2xl p-5" style={getMatteCardStyle(item._tone, dark)}>
              <div className="flex flex-col gap-2">
                <Badge tone={item._tone}>{item._group}</Badge>
                <h3 className="truncate text-base font-bold">{item.title || 'Archived item'}</h3>
                {item.content && <p className="line-clamp-2 text-sm opacity-80">{item.content}</p>}
              </div>
              <div className="flex items-center justify-between gap-2 pt-3" style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}` }}>
                <Button size="xs" variant="sage" leftIcon={<ArrowCounterClockwise size={13} />} onClick={() => restoreItem(item)}>
                  Restore
                </Button>
                <Button size="xs" variant="coral" leftIcon={<Trash size={13} />} onClick={() => moveToTrash(uid, item._col, item)}>
                  Move to Bin
                </Button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
