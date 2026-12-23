import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  CheckCircle,
  CheckSquare,
  Circle,
  Flame,
  PlusCircle,
  Trash,
} from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { createTask, subscribeToTasks, updateTask } from '@/services/firebase/tasks'
import { moveToTrash } from '@/services/firebase/trash'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import SearchToolbar from '@/components/molecules/SearchToolbar/SearchToolbar'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import { SkeletonGrid } from '@/components/atoms/Skeleton/Skeleton'

export default function Todos() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const [newTitle, setNewTitle] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (!uid) return undefined
    const unsub = subscribeToTasks(uid, (rows) => { setTasks(rows); setLoading(false) }, () => setLoading(false))
    return () => unsub?.()
  }, [uid])

  const activeTasks = useMemo(() => tasks.filter((t) => !t.isArchived), [tasks])
  const isDone = (t) => t.status === 'completed'
  const completedCount = activeTasks.filter(isDone).length
  const openCount = activeTasks.length - completedCount
  const highCount = activeTasks.filter((t) => !isDone(t) && t.priority === 'High').length

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activeTasks
      .filter((t) => {
        if (filter === 'Active') return !isDone(t)
        if (filter === 'Completed') return isDone(t)
        if (filter === 'High') return t.priority === 'High'
        return true
      })
      .filter((t) => !q || String(t.title || '').toLowerCase().includes(q))
  }, [activeTasks, search, filter])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!uid || !newTitle.trim()) return
    setAdding(true)
    try {
      await createTask(uid, { title: newTitle.trim(), priority, dueDate: dueDate || null })
      setNewTitle('')
      setDueDate('')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.todos}
        icon={<CheckSquare size={24} weight="duotone" />}
        title="To-dos"
        subtitle="Stay focused on what matters today with priorities and calm progress."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard sub="TOTAL" label="Tasks" value={activeTasks.length} hint="All active items" icon={<CheckSquare size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="QUEUE" label="Open" value={openCount} hint="Remaining" icon={<Circle size={28} weight="duotone" />} tone="amber" />
        <StatCard sub="DONE" label="Completed" value={completedCount} hint="Great job" icon={<CheckCircle size={28} weight="duotone" />} tone="sage" />
        <StatCard sub="URGENT" label="High Priority" value={highCount} hint="Focus first" icon={<Flame size={28} weight="duotone" />} tone="coral" />
      </section>

      <form onSubmit={handleAdd} className="flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center" style={getMatteCardStyle('blue', dark)}>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a new task…"
          className="h-10 min-w-0 flex-1 rounded-xl px-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400"
          style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="h-10 rounded-xl px-3 text-sm outline-none"
          style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="h-10 rounded-xl px-3 text-sm outline-none"
          style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
        />
        <Button type="submit" variant="amber" loading={adding} loadingText="Adding…" leftIcon={<PlusCircle size={16} weight="duotone" />}>
          Add Task
        </Button>
      </form>

      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder="Search tasks…"
        filters={['All', 'Active', 'Completed', 'High']}
        activeFilter={filter}
        onFilter={setFilter}
        tone="sage"
      />

      {loading ? (
        <SkeletonGrid count={4} cols="grid-cols-1" itemClass="h-16 rounded-2xl" />
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<CheckSquare size={28} weight="duotone" />}
              title="No tasks here"
              description="Add a task above or try switching your filter."
              tone="sage"
            />
          ) : (
            filtered.map((t) => {
              const done = isDone(t)
              const tone = done ? 'sage' : t.priority === 'High' ? 'coral' : t.priority === 'Low' ? 'blue' : 'amber'
              const dueLabel = t.dueDate?.toDate ? t.dueDate.toDate().toISOString().slice(0, 10) : (t.dueDate ? String(t.dueDate).slice(0, 10) : '')
              return (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
                  style={getMatteCardStyle(tone, dark)}
                >
                  <button
                    type="button"
                    onClick={() => updateTask(uid, t.id, { status: done ? 'pending' : 'completed' })}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 bg-transparent p-0 text-left border-0"
                  >
                    <span className="shrink-0 text-emerald-600 dark:text-emerald-300">
                      {done ? <CheckCircle size={22} weight="fill" /> : <Circle size={22} weight="duotone" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-semibold ${done ? 'line-through opacity-65' : ''}`}
                        style={{ color: dark ? '#f8fafc' : '#0f172a' }}
                      >
                        {t.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge tone={tone}>{t.priority || 'Medium'}</Badge>
                        {dueLabel && <Badge tone="indigo">{dueLabel}</Badge>}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <Button size="icon" variant="neutral" aria-label="Archive task" onClick={() => updateTask(uid, t.id, { isArchived: true })} leftIcon={<Archive size={14} weight="duotone" />} />
                    <Button size="icon" variant="coral" aria-label="Delete task" onClick={() => moveToTrash(uid, 'tasks', t)} leftIcon={<Trash size={14} weight="duotone" />} />
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
