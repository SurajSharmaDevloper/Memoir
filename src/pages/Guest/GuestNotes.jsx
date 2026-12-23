import { useMemo, useState } from 'react'
import { Feather, NotePencil, PencilSimple, PushPin, Tag, Trash, X } from '@phosphor-icons/react'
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

const LABELS = ['Work', 'Personal', 'Ideas']
const COLORS = ['cream', 'mustard', 'sage', 'sky', 'blush']
const COLOR_MAP = { cream: 'amber', mustard: 'amber', sky: 'blue', sage: 'sage', blush: 'coral' }

export default function GuestNotes() {
  const { dark } = useAppTheme()
  const [notes, setNotes] = useState(() => loadGuestData('notes', [
    {
      id: 'welcome-note',
      title: 'Welcome to Memoir (Guest Mode)',
      content: 'Your notes, tasks, and events are saved privately in this browser. Sign in anytime to sync across all your devices!',
      label: 'Personal',
      color: 'cream',
      isPinned: true,
    },
  ]))
  const [search, setSearch] = useState('')
  const [labelFilter, setLabelFilter] = useState('All')
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [label, setLabel] = useState('Personal')
  const [color, setColor] = useState('cream')

  const persist = (next) => { setNotes(next); saveGuestData('notes', next) }

  const pinnedCount = notes.filter((n) => n.isPinned).length
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return notes
      .filter((n) => labelFilter === 'All' || n.label === labelFilter)
      .filter((n) => !q || String(n.title).toLowerCase().includes(q) || String(n.content).toLowerCase().includes(q))
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)))
  }, [notes, search, labelFilter])

  const openNew = () => { setEditingId(null); setTitle(''); setContent(''); setLabel('Personal'); setColor('cream'); setOpen(true) }
  const openEdit = (n) => { setEditingId(n.id); setTitle(n.title); setContent(n.content); setLabel(n.label); setColor(n.color); setOpen(true) }

  const handleSave = (e) => {
    e.preventDefault()
    if (!title.trim() && !content.trim()) return
    if (editingId) {
      persist(notes.map((n) => (n.id === editingId ? { ...n, title: title.trim() || 'Untitled', content: content.trim(), label, color } : n)))
    } else {
      persist([{ id: guestId(), title: title.trim() || 'Untitled', content: content.trim(), label, color, isPinned: false }, ...notes])
    }
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.notes}
        icon={<NotePencil size={24} weight="duotone" />}
        badge="Guest Mode · Saved in Browser"
        title="My Notes"
        subtitle="Capture ideas and quick thoughts right in your browser. Sign in to sync to the cloud."
        actions={
          <>
            <Button variant="amber" leftIcon={<Feather size={16} weight="duotone" />} onClick={openNew}>New Note</Button>
            <Button to="/login" variant="outline">Sign In to Sync</Button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard sub="NOTEBOOK" label="Notes" value={notes.length} hint="Stored locally" icon={<NotePencil size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="HIGHLIGHTED" label="Pinned" value={pinnedCount} hint={pinnedCount ? 'Kept on top' : 'Pin key notes'} icon={<PushPin size={28} weight="duotone" />} tone="amber" />
        <StatCard sub="LABELS" label="Categories" value={LABELS.length} hint="Work · Personal · Ideas" icon={<Tag size={28} weight="duotone" />} tone="indigo" />
      </section>

      {open && (
        <form onSubmit={handleSave} className="flex flex-col gap-3 rounded-2xl p-5" style={getMatteCardStyle(COLOR_MAP[color] || 'amber', dark)}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{editingId ? 'Edit Note' : 'New Guest Note'}</h2>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setOpen(false)} leftIcon={<X size={16} />} />
          </div>
          <Input placeholder="Note title…" value={title} onChange={(e) => setTitle(e.target.value)} inputClassName="font-semibold" />
          <textarea
            rows={4}
            placeholder="Write your thoughts…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <select
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="h-9 rounded-xl px-3 text-xs outline-none"
                style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
              >
                {LABELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-6 w-6 cursor-pointer rounded-full"
                  style={{
                    backgroundColor: c === 'cream' ? '#fef3c7' : c === 'mustard' ? '#fcd34d' : c === 'sky' ? '#93c5fd' : c === 'sage' ? '#6ee7b7' : '#fca5a5',
                    border: color === c ? '2px solid #0f172a' : '1px solid rgba(15,23,42,0.2)',
                  }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="neutral" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant="amber" size="sm">{editingId ? 'Save Changes' : 'Create Note'}</Button>
            </div>
          </div>
        </form>
      )}

      <SearchToolbar value={search} onChange={setSearch} placeholder="Search guest notes…" filters={['All', ...LABELS]} activeFilter={labelFilter} onFilter={setLabelFilter} tone="indigo" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 ? (
          <EmptyState icon={<NotePencil size={28} weight="duotone" />} title="No notes found" description="Create a note to save it locally in your browser." tone="indigo" action={<Button variant="amber" onClick={openNew}>New Note</Button>} />
        ) : (
          filtered.map((n) => {
            const tone = COLOR_MAP[n.color] || 'amber'
            return (
              <article key={n.id} className="flex flex-col justify-between gap-4 rounded-2xl p-5" style={getMatteCardStyle(tone, dark)}>
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone={tone}>{n.label}</Badge>
                    <Button size="icon" variant={n.isPinned ? 'amber' : 'neutral'} aria-label="Pin note" onClick={() => persist(notes.map((x) => (x.id === n.id ? { ...x, isPinned: !x.isPinned } : x)))} leftIcon={<PushPin size={14} weight={n.isPinned ? 'fill' : 'duotone'} />} />
                  </div>
                  <h3 className="text-base font-bold">{n.title}</h3>
                  <p className="line-clamp-4 whitespace-pre-wrap text-sm opacity-85">{n.content}</p>
                </div>
                <div className="flex justify-end gap-1.5 pt-3" style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}` }}>
                  <Button size="icon" variant="neutral" aria-label="Edit" onClick={() => openEdit(n)} leftIcon={<PencilSimple size={14} />} />
                  <Button size="icon" variant="coral" aria-label="Delete" onClick={() => persist(notes.filter((x) => x.id !== n.id))} leftIcon={<Trash size={14} />} />
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
