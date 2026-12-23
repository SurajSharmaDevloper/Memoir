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

export function remindersCollection(userId) {
  return collection(db, 'users', userId, 'reminders')
}

export function subscribeToReminders(userId, onChange, onError) {
  return onSnapshot(remindersCollection(userId), (snapshot) => {
    const reminders = snapshot.docs.map((reminderDoc) => ({ id: reminderDoc.id, ...reminderDoc.data() }))
    reminders.sort((a, b) => (a.reminderDate?.toMillis?.() ?? 0) - (b.reminderDate?.toMillis?.() ?? 0))
    onChange(reminders)
  }, onError)
}

export async function createReminder(userId, reminder) {
  const title = reminder.title.trim()
  if (!title) throw new Error('Enter a reminder title.')

  return addDoc(remindersCollection(userId), {
    title,
    description: reminder.description?.trim() || '',
    reminderDate: reminder.reminderDate,
    reminderTime: reminder.reminderTime,
    daysBefore: Number(reminder.daysBefore) || 0,
    repeatType: reminder.repeatType,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateReminder(userId, reminderId, changes) {
  const updates = { ...changes }
  if (typeof updates.daysBefore !== 'undefined') updates.daysBefore = Number(updates.daysBefore) || 0

  return updateDoc(doc(db, 'users', userId, 'reminders', reminderId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteReminder(userId, reminderId) {
  return deleteDoc(doc(db, 'users', userId, 'reminders', reminderId))
}
