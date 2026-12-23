import { useEffect, useState } from 'react'
import { X } from '@phosphor-icons/react'
import NoteColor from '@/components/atoms/NoteColor/NoteColor'
import Button from '@/components/atoms/Button/Button'

const emptyNote = {
  title: '',
  content: '',
  label: 'Personal',
  color: 'cream',
  isPinned: false,
}

export default function NoteEditor({ note, onSave, onCancel, saving }) {
  const [draft, setDraft] = useState(emptyNote)

  useEffect(() => {
    setDraft(note ? {
      ...emptyNote,
      ...note,
    } : emptyNote)
  }, [note])

  const submit = (event) => {
    event.preventDefault()
    if (!draft.title.trim() || !draft.content.trim()) return
    onSave(draft)
  }

  return (
    <form className="memoir-note-editor" onSubmit={submit}>
      <div className="memoir-note-editor__header">
        <h2>{note?.id ? 'Edit note' : 'New note'}</h2>
        <button type="button" className="memoir-note-editor__close" onClick={onCancel} aria-label="Close editor">
          <X size={20} />
        </button>
      </div>

      <label>
        <span>Note title</span>
        <input
          value={draft.title}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          placeholder="Enter a title"
          autoFocus
        />
      </label>

      <label>
        <span>Note content</span>
        <textarea
          value={draft.content}
          onChange={(event) => setDraft({ ...draft, content: event.target.value })}
          placeholder="Write your note..."
          rows={7}
        />
      </label>

      <div className="memoir-note-editor__options">
        <label>
          <span>Label</span>
          <select value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })}>
            <option>Work</option>
            <option>Personal</option>
            <option>Ideas</option>
          </select>
        </label>
        <div>
          <span>Color</span>
          <NoteColor value={draft.color} onChange={(color) => setDraft({ ...draft, color })} />
        </div>
      </div>

      <div className="memoir-note-editor__footer">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving} disabled={!draft.title.trim() || !draft.content.trim()}>
          Save Note
        </Button>
      </div>
    </form>
  )
}
