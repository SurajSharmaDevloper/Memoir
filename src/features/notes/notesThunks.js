import { notesLoaded, notesError, noteSaving, noteSaved } from './notesSlice'
import { subscribeToNotes, createNote, updateNote, deleteNote } from '@/services/firebase/notes'

export function subscribeNotes(userId) {
  return (dispatch) => subscribeToNotes(
    userId,
    (notes) => dispatch(notesLoaded(notes)),
    (error) => dispatch(notesError(error.message)),
  )
}

export async function saveNote(userId, note, dispatch) {
  dispatch(noteSaving())
  try {
    if (note.id) {
      await updateNote(userId, note.id, {
        title: note.title.trim(),
        content: note.content.trim(),
        label: note.label,
        color: note.color,
        isPinned: Boolean(note.isPinned),
      })
    } else {
      await createNote(userId, note)
    }
    dispatch(noteSaved())
  } catch (error) {
    dispatch(notesError(error.message))
  }
}

export async function removeNote(userId, noteId, dispatch) {
  dispatch(noteSaving())
  try {
    await deleteNote(userId, noteId)
    dispatch(noteSaved())
  } catch (error) {
    dispatch(notesError(error.message))
  }
}
