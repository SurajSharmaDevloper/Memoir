import { useEffect, useMemo, useState } from 'react'
import { BellRinging, CheckCircle, Clock, PencilSimple, PlusCircle, Trash } from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { createReminder, deleteReminder, subscribeToReminders, updateReminder } from '@/services/firebase/reminders'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import { SkeletonGrid } from '@/components/atoms/Skeleton/Skeleton'

function toDate(value) {
  if (!value) return null
  if (typeof value?.toDate === 'function') return value.toDate()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export default function Reminders() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [dateStr, setDateStr] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!uid) return undefined
    const unsub = subscribeToReminders(uid, (rows) => { setReminders(rows); setLoading(false) }, () => setLoading(false))
    return () => unsub?.()
  }, [uid])

  const active = useMemo(() => reminders.filter((r) => !r.isArchived), [reminders])
  const completedCount = active.filter((r) => r.status === 'completed').length
  const pendingCount = active.length - completedCount
  const overdueCount = active.filter((r) => {
    if (r.status === 'completed') return false
    const d = toDate(r.reminderDate)
    return d && d.getTime() < Date.now()
  }).length

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!uid || !title.trim() || !dateStr) return
    setSaving(true)
    try {
      const dt = new Date(dateStr)
      const timeStr = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
      if (editingId) {
        await updateReminder(uid, editingId, { title: title.trim(), reminderDate: dt, reminderTime: timeStr })
      } else {
        await createReminder(uid, {
          title: title.trim(),
          description: '',
          reminderDate: dt,
          reminderTime: timeStr,
          daysBefore: 0,
          repeatType: 'none',
        })
      }
      setEditingId(null)
      setTitle('')
      setDateStr('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.reminders}
        icon={<BellRinging size={24} weight="duotone" />}
        title="Reminders"
        subtitle="Gentle alerts so nothing important slips through the cracks."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard sub="SCHEDULED" label="Pending" value={pendingCount} hint="Active alerts" icon={<Clock size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="OVERDUE" label="Due Now" value={overdueCount} hint={overdueCount ? 'Needs attention' : 'All clear'} icon={<BellRinging size={28} weight="duotone" />} tone="amber" />
        <StatCard sub="FINISHED" label="Completed" value={completedCount} hint="Checked off" icon={<CheckCircle size={28} weight="duotone" />} tone="sage" />
      </section>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-12" style={getMatteCardStyle('indigo', dark)}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Remind me to…"
          className="h-10 rounded-xl px-3.5 text-sm outline-none sm:col-span-6"
          style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
        />
        <input
          type="datetime-local"
          value={dateStr}
          onChange={(e) => setDateStr(e.target.value)}
          className="h-10 rounded-xl px-3 text-sm outline-none sm:col-span-4"
          style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
        />
        <Button type="submit" variant="amber" className="sm:col-span-2" loading={saving} loadingText="Saving…" leftIcon={<PlusCircle size={16} weight="duotone" />}>
          {editingId ? 'Update' : 'Add'}
        </Button>
      </form>

      {loading ? (
        <SkeletonGrid count={4} cols="grid-cols-1" itemClass="h-16 rounded-2xl" />
      ) : (
        <div className="flex flex-col gap-2.5">
          {active.length === 0 ? (
            <EmptyState
              icon={<BellRinging size={28} weight="duotone" />}
              title="No reminders yet"
              description="Create your first reminder above to get started."
              tone="blue"
            />
          ) : (
            active.map((item) => {
              const d = toDate(item.reminderDate)
              const completed = item.status === 'completed'
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
                  style={getMatteCardStyle(completed ? 'sage' : 'blue', dark)}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-semibold ${completed ? 'line-through opacity-65' : ''}`}>
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge tone={completed ? 'sage' : 'amber'}>
                        {d ? d.toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'No date'}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="icon"
                      variant="neutral"
                      aria-label="Edit reminder"
                      onClick={() => {
                        setEditingId(item.id)
                        setTitle(item.title || '')
                        setDateStr(d ? d.toISOString().slice(0, 16) : '')
                      }}
                      leftIcon={<PencilSimple size={14} weight="duotone" />}
                    />
                    <Button
                      size="xs"
                      variant={completed ? 'neutral' : 'sage'}
                      onClick={() => updateReminder(uid, item.id, { status: completed ? 'active' : 'completed' })}
                    >
                      {completed ? 'Restore' : 'Done'}
                    </Button>
                    <Button
                      size="icon"
                      variant="coral"
                      aria-label="Delete reminder"
                      onClick={() => deleteReminder(uid, item.id)}
                      leftIcon={<Trash size={14} weight="duotone" />}
                    />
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
