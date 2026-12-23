import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firestore'

export function eventsCollection(userId) {
  return collection(db, 'users', userId, 'events')
}

export function subscribeToEvents(userId, onChange, onError) {
  return onSnapshot(eventsCollection(userId), (snapshot) => {
    onChange(snapshot.docs.map((eventDoc) => ({ id: eventDoc.id, ...eventDoc.data() })))
  }, onError)
}

export async function createEvent(userId, event) {
  const title = event.title.trim()
  if (!title) throw new Error('Enter an event name.')

  return addDoc(eventsCollection(userId), {
    title,
    description: event.description?.trim() || '',
    date: event.date,
    category: event.category,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateEvent(userId, eventId, changes) {
  return updateDoc(doc(db, 'users', userId, 'events', eventId), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteEvent(userId, eventId) {
  return deleteDoc(doc(db, 'users', userId, 'events', eventId))
}
