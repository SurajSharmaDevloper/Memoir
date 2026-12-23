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

export function calendarEventsCollection(userId) {
  return collection(db, 'users', userId, 'calendarEvents')
}

export function subscribeToCalendarEvents(userId, onChange, onError) {
  return onSnapshot(calendarEventsCollection(userId), (snapshot) => {
    onChange(snapshot.docs.map((eventDoc) => ({ id: eventDoc.id, ...eventDoc.data() })))
  }, onError)
}

export async function createCalendarEvent(userId, event) {
  const title = event.title.trim()
  if (!title) throw new Error('Enter an event title.')

  return addDoc(calendarEventsCollection(userId), {
    title,
    description: event.description?.trim() || '',
    date: event.date,
    category: event.category || 'Personal',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateCalendarEvent(userId, eventId, changes) {
  return updateDoc(doc(db, 'users', userId, 'calendarEvents', eventId), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteCalendarEvent(userId, eventId) {
  return deleteDoc(doc(db, 'users', userId, 'calendarEvents', eventId))
}

export async function fetchIndianHolidays(year, signal) {
  const response = await fetch(`https://nagerholidays.com/api/v4/Holidays/IN/${year}`, { signal })
  if (!response.ok) throw new Error(`Holiday calendar request failed (${response.status}).`)

  const holidays = await response.json()
  if (!Array.isArray(holidays)) throw new Error('The holiday calendar returned an unexpected response.')

  return holidays.map((holiday) => ({
    id: `holiday-${holiday.date}-${holiday.name}`,
    date: holiday.date,
    title: holiday.name,
    category: 'Holiday',
    nationalHoliday: Boolean(holiday.nationalHoliday),
  }))
}
