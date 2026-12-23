import { useMemo, useState } from 'react'
import { CheckCircle, CheckSquare, Circle, Flame, PlusCircle, Trash } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { guestId, loadGuestData, saveGuestData } from '@/services/localStorage/guestDb'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import SearchToolbar from '@/components/molecules/SearchToolbar/SearchToolbar'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Input from '@/components/atoms/Input/Input'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'

export default function GuestTodos() {
  const { dark } = useAppTheme()
  const [tasks, setTasks] = useState(() => loadGuestData('todos', [
    { id: 'welcome-task', title: 'Try adding your first task in Guest Mode', priority: 'Medium', status: 'pending', dueDate: '' },
  ]))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')

  const persist = (next) => { setTasks(next); saveGuestData('todos', next) }
  const isDone = (t) => t.status === 'completed'
  const completedCount = tasks.filter(isDone).length
  const highCount = tasks.filter((t) => !isDone(t) && t.priority === 'High').length

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks
      .filter((t) => filter === 'All' || (filter === 'Active' ? !isDone(t) : filter === 'Completed' ? isDone(t) : t.priority === 'High'))
      .filter((t) => !q || String(t.title).toLowerCase().includes(q))
  }, [tasks, search, filter])

  const handleAdd = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    persist([{ id: guestId(), title: title.trim(), priority, status: 'pending', dueDate }, ...tasks])
    setTitle('')
    setDueDate('')
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.todos}
        icon={<CheckSquare size={24} weight="duotone" />}
        badge="Guest Mode · Saved in Browser"
        title="To-dos"
        subtitle="Organize your daily tasks privately in browser storage."
        actions={<Button to="/login" variant="amber">Sign In to Sync</Button>}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard sub="TOTAL" label="Tasks" value={tasks.length} hint="Stored locally" icon={<CheckSquare size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="QUEUE" label="Open" value={tasks.length - completedCount} hint="Remaining" icon={<Circle size={28} weight="duotone" />} tone="amber" />
        <StatCard sub="DONE" label="Completed" value={completedCount} hint="Great job" icon={<CheckCircle size={28} weight="duotone" />} tone="sage" />
        <StatCard sub="URGENT" label="High Priority" value={highCount} hint="Focus first" icon={<Flame size={28} weight="duotone" />} tone="coral" />
      </section>

      <form onSubmit={handleAdd} className="flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center" style={getMatteCardStyle('blue', dark)}>
        <Input placeholder="Add a new task…" value={title} onChange={(e) => setTitle(e.target.value)} className="min-w-0 flex-1" />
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
        <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="sm:w-44 sm:flex-none" />
        <Button type="submit" variant="amber" leftIcon={<PlusCircle size={16} weight="duotone" />}>Add Task</Button>
      </form>

      <SearchToolbar value={search} onChange={setSearch} placeholder="Search guest tasks…" filters={['All', 'Active', 'Completed', 'High']} activeFilter={filter} onFilter={setFilter} tone="sage" />

      <div className="flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <EmptyState icon={<CheckSquare size={28} weight="duotone" />} title="No tasks here" description="Add a task above to save it locally in your browser." tone="sage" />
        ) : (
          filtered.map((t) => {
            const done = isDone(t)
            const tone = done ? 'sage' : t.priority === 'High' ? 'coral' : t.priority === 'Low' ? 'blue' : 'amber'
            return (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3" style={getMatteCardStyle(tone, dark)}>
                <button
                  type="button"
                  onClick={() => persist(tasks.map((x) => (x.id === t.id ? { ...x, status: done ? 'pending' : 'completed' } : x)))}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left"
                >
                  <span className="shrink-0 text-emerald-600 dark:text-emerald-300">
                    {done ? <CheckCircle size={22} weight="fill" /> : <Circle size={22} weight="duotone" />}
                  </span>
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-semibold ${done ? 'line-through opacity-65' : ''}`}>{t.title}</p>
                    <div className="mt-1 flex gap-1.5">
                      <Badge tone={tone}>{t.priority}</Badge>
                      {t.dueDate && <Badge tone="indigo">{t.dueDate}</Badge>}
                    </div>
                  </div>
                </button>
                <Button size="icon" variant="coral" aria-label="Delete task" onClick={() => persist(tasks.filter((x) => x.id !== t.id))} leftIcon={<Trash size={14} />} />
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
