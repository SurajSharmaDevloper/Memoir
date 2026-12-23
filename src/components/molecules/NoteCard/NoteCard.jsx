import { PushPin, Trash, PencilSimple } from '@phosphor-icons/react'

const formatDate = (value) => {
  const date = value?.toDate ? value.toDate() : value ? new Date(value) : null
  if (!date) return ''
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date)
}

export default function NoteCard({ note, onEdit, onTogglePin, onDelete }) {
  return (
    <article className={`memoir-note-card memoir-note-card--${note.color || 'cream'}`}>
      <div className="memoir-note-card__top">
        <span>{note.label || 'Personal'}</span>
        <div className="memoir-note-card__actions">
          <button type="button" aria-label={note.isPinned ? 'Unpin note' : 'Pin note'} onClick={() => onTogglePin(note)}>
            <PushPin size={17} weight={note.isPinned ? 'fill' : 'duotone'} />
          </button>
          <button type="button" aria-label="Edit note" onClick={() => onEdit(note)}>
            <PencilSimple size={17} weight="duotone" />
          </button>
          <button type="button" aria-label="Delete note" onClick={() => onDelete(note)}>
            <Trash size={17} weight="duotone" />
          </button>
        </div>
      </div>
      <h3>{note.title}</h3>
      <p>{note.content}</p>
      <time>{formatDate(note.updatedAt || note.createdAt)}</time>
    </article>
  )
}
