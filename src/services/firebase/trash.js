import { collection, deleteDoc, doc, onSnapshot, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore'
import { db } from './firestore'

export function subscribeToTrash(uid, onChange, onError) {
  return onSnapshot(collection(db, 'users', uid, 'trash'), (snapshot) => {
    onChange(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => b.deletedAt?.toMillis?.() - a.deletedAt?.toMillis?.()))
  }, onError)
}

export async function moveToTrash(uid, collectionName, item) {
  const source = doc(db, 'users', uid, collectionName, item.id)
  const trash = doc(collection(db, 'users', uid, 'trash'))
  const deletedAt = serverTimestamp()
  const expiresAt = Timestamp.fromDate(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000))
  const types = { notes: 'note', tasks: 'task', taskLists: 'taskList', calendarEvents: 'calendarEvent', events: 'event', reminders: 'reminder', files: 'file' }
  if (!types[collectionName]) throw new Error('This item type cannot be moved to Bin.')
  const snapshot = { ...item }
  delete snapshot.id
  delete snapshot._collection
  await runTransaction(db, async (transaction) => {
    const current = await transaction.get(source)
    if (!current.exists()) throw new Error('This item no longer exists.')
    transaction.set(trash, { deletedAt, expiresAt, originalCollection: collectionName, originalId: item.id, itemType: types[collectionName], snapshot })
    transaction.delete(source)
  })
}

export async function restoreFromTrash(uid, item) {
  const source = doc(db, 'users', uid, item.originalCollection, item.originalId)
  const trash = doc(db, 'users', uid, 'trash', item.id)
  await runTransaction(db, async (transaction) => {
    const current = await transaction.get(trash)
    if (!current.exists()) throw new Error('This Bin item no longer exists.')
    const snapshot = { ...current.data().snapshot }
    delete snapshot.id
    delete snapshot._collection
    transaction.set(source, { ...snapshot, updatedAt: serverTimestamp() })
    transaction.delete(trash)
  })
}

export function permanentlyDeleteTrashItem(uid, itemId) {
  return deleteDoc(doc(db, 'users', uid, 'trash', itemId))
}
