import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firestore'

export function notesCollection(userId) {
  return collection(db, 'users', userId, 'notes')
}

export function subscribeToNotes(userId, onChange, onError) {
  const notesQuery = query(notesCollection(userId), orderBy('updatedAt', 'desc'))
  return onSnapshot(notesQuery, (snapshot) => {
    onChange(snapshot.docs.map((noteDoc) => ({
      id: noteDoc.id,
      ...noteDoc.data(),
    })))
  }, onError)
}

export async function createNote(userId, note) {
  return addDoc(notesCollection(userId), {
    title: note.title.trim(),
    content: note.content.trim(),
    label: note.label,
    color: note.color,
    isPinned: Boolean(note.isPinned),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateNote(userId, noteId, changes) {
  return updateDoc(doc(db, 'users', userId, 'notes', noteId), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteNote(userId, noteId) {
  return deleteDoc(doc(db, 'users', userId, 'notes', noteId))
}
