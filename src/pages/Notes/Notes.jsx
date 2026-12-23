import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  Feather,
  NotePencil,
  PencilSimple,
  PushPin,
  Tag,
  Trash,
  X,
} from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { createNote, subscribeToNotes, updateNote } from '@/services/firebase/notes'
import { moveToTrash } from '@/services/firebase/trash'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import SearchToolbar from '@/components/molecules/SearchToolbar/SearchToolbar'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import { SkeletonGrid } from '@/components/atoms/Skeleton/Skeleton'

const NOTE_COLOR_MAP = {
  cream: 'amber',
  mustard: 'amber',
  sky: 'blue',
  sage: 'sage',
  blush: 'coral',
}
const NOTE_COLORS = ['cream', 'mustard', 'sage', 'sky', 'blush']
const NOTE_LABELS = ['Work', 'Personal', 'Ideas']

export default function Notes() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState('All')

  const [composerOpen, setComposerOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [label, setLabel] = useState('Personal')
  const [color, setColor] = useState('cream')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!uid) return undefined
    const unsub = subscribeToNotes(uid, (rows) => { setNotes(rows); setLoading(false) }, () => setLoading(false))
    return () => unsub?.()
  }, [uid])

  const activeNotes = useMemo(() => notes.filter((n) => !n.isArchived), [notes])
  const tags = useMemo(() => ['All', ...NOTE_LABELS], [])
  const pinnedCount = activeNotes.filter((n) => n.isPinned).length

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activeNotes
      .filter((n) => (tagFilter === 'All' || (n.label || n.tag) === tagFilter))
      .filter((n) => !q || String(n.title || '').toLowerCase().includes(q) || String(n.content || '').toLowerCase().includes(q))
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)))
  }, [activeNotes, search, tagFilter])

  const openNew = () => {
    setEditingId(null)
    setTitle('')
    setContent('')
    setLabel('Personal')
    setColor('cream')
    setComposerOpen(true)
  }

  const openEdit = (note) => {
    setEditingId(note.id)
    setTitle(note.title || '')
    setContent(note.content || '')
    setLabel(NOTE_LABELS.includes(note.label) ? note.label : 'Personal')
    setColor(NOTE_COLORS.includes(note.color) ? note.color : 'cream')
    setComposerOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!uid || (!title.trim() && !content.trim())) return
    setSaving(true)
    try {
      const payload = {
        title: title.trim() || 'Untitled',
        content: content.trim(),
        label: NOTE_LABELS.includes(label) ? label : 'Personal',
        color: NOTE_COLORS.includes(color) ? color : 'cream',
        isPinned: editingId ? Boolean(notes.find((n) => n.id === editingId)?.isPinned) : false,
      }
      if (editingId) {
        await updateNote(uid, editingId, payload)
      } else {
        await createNote(uid, payload)
      }
      setComposerOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.notes}
        icon={<NotePencil size={24} weight="duotone" />}
        title="My Notes"
        subtitle="Capture ideas, journal entries, and quick thoughts in one calm space."
        actions={
          <Button variant="amber" leftIcon={<Feather size={16} weight="duotone" />} onClick={openNew}>
            New Note
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard sub="NOTEBOOK" label="Notes" value={activeNotes.length} hint={`${activeNotes.length - pinnedCount} unpinned`} icon={<NotePencil size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="HIGHLIGHTED" label="Pinned" value={pinnedCount} hint={pinnedCount ? 'Kept on top' : 'Pin key notes'} icon={<PushPin size={28} weight="duotone" />} tone="amber" />
        <StatCard sub="CATEGORIES" label="Tags" value={Math.max(0, tags.length - 1)} hint="Organized" icon={<Tag size={28} weight="duotone" />} tone="indigo" />
      </section>

      {composerOpen && (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-3 rounded-2xl p-5"
          style={getMatteCardStyle(NOTE_COLOR_MAP[color] || 'amber', dark)}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{editingId ? 'Edit Note' : 'Create Note'}</h2>
            <Button size="icon" variant="ghost" onClick={() => setComposerOpen(false)} aria-label="Close composer" leftIcon={<X size={16} />} />
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title…"
            className="h-10 rounded-xl px-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
          />
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts…"
            className="rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="h-9 rounded-xl px-3 text-xs outline-none"
                style={{ backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
              >
                {NOTE_LABELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {NOTE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-6 w-6 cursor-pointer rounded-full transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c === 'cream' ? '#fef3c7' : c === 'mustard' ? '#fcd34d' : c === 'sky' ? '#93c5fd' : c === 'sage' ? '#6ee7b7' : '#fca5a5',
                    border: color === c ? '2px solid #0f172a' : '1px solid rgba(15,23,42,0.2)',
                  }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="neutral" size="sm" onClick={() => setComposerOpen(false)}>Cancel</Button>
              <Button type="submit" variant="amber" size="sm" loading={saving} loadingText="Saving…">
                {editingId ? 'Save Changes' : 'Create Note'}
              </Button>
            </div>
          </div>
        </form>
      )}

      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder="Search notes…"
        filters={tags}
        activeFilter={tagFilter}
        onFilter={setTagFilter}
        tone="indigo"
      />

      {loading ? (
        <SkeletonGrid count={6} cols="grid-cols-1 md:grid-cols-2 xl:grid-cols-3" itemClass="h-48 rounded-2xl" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<NotePencil size={28} weight="duotone" />}
              title={activeNotes.length ? 'No matching notes' : 'No notes yet'}
              description={activeNotes.length ? 'Try a different search or tag filter.' : 'Click "New Note" above to write your first note.'}
              tone="indigo"
              action={!activeNotes.length && <Button variant="amber" onClick={openNew}>New Note</Button>}
            />
          ) : (
            filtered.map((n, idx) => {
              const cardTone = NOTE_COLOR_MAP[n.color] || ['amber', 'blue', 'sage', 'indigo', 'coral'][idx % 5]
              const pinned = Boolean(n.isPinned)
              return (
                <article
                  key={n.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                  style={getMatteCardStyle(cardTone, dark)}
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <Badge tone={cardTone}>{n.label || n.tag || 'Personal'}</Badge>
                      <Button
                        size="icon"
                        variant={pinned ? 'amber' : 'neutral'}
                        aria-label={pinned ? 'Unpin note' : 'Pin note'}
                        onClick={() => updateNote(uid, n.id, { isPinned: !pinned })}
                        leftIcon={<PushPin size={14} weight={pinned ? 'fill' : 'duotone'} />}
                      />
                    </div>
                    <h3 className="text-base font-bold leading-snug" style={{ color: dark ? '#f8fafc' : '#0f172a' }}>
                      {n.title || 'Untitled note'}
                    </h3>
                    <p className="line-clamp-4 whitespace-pre-wrap text-sm" style={{ color: dark ? '#cbd5e1' : '#334155' }}>
                      {n.content || 'Empty note'}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-3" style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}` }}>
                    <Button size="icon" variant="neutral" aria-label="Edit note" onClick={() => openEdit(n)} leftIcon={<PencilSimple size={14} weight="duotone" />} />
                    <Button size="icon" variant="neutral" aria-label="Archive note" onClick={() => updateNote(uid, n.id, { isArchived: true })} leftIcon={<Archive size={14} weight="duotone" />} />
                    <Button size="icon" variant="coral" aria-label="Delete note" onClick={() => moveToTrash(uid, 'notes', n)} leftIcon={<Trash size={14} weight="duotone" />} />
                  </div>
                </article>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
