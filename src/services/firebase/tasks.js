import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firestore'

export function tasksCollection(userId) {
  return collection(db, 'users', userId, 'tasks')
}

export function taskListsCollection(userId) {
  return collection(db, 'users', userId, 'taskLists')
}

export async function ensureDefaultTaskList(userId) {
  const listRef = doc(db, 'users', userId, 'taskLists', 'default')
  const listSnapshot = await getDoc(listRef)

  if (!listSnapshot.exists()) {
    await setDoc(listRef, {
      name: 'My Tasks',
      isArchived: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  return listRef.id
}

export function subscribeToTasks(userId, onChange, onError) {
  return onSnapshot(tasksCollection(userId), (snapshot) => {
    const tasks = snapshot.docs
      .map((taskDoc) => ({ id: taskDoc.id, ...taskDoc.data() }))
      .filter((task) => !task.isArchived)
      .sort((a, b) => {
        const aDate = a.dueDate?.toMillis?.() ?? Number.MAX_SAFE_INTEGER
        const bDate = b.dueDate?.toMillis?.() ?? Number.MAX_SAFE_INTEGER
        return aDate - bDate
      })
    onChange(tasks)
  }, onError)
}

export function subscribeToTaskLists(userId, onChange, onError) {
  return onSnapshot(taskListsCollection(userId), (snapshot) => {
    onChange(snapshot.docs.map((listDoc) => ({ id: listDoc.id, ...listDoc.data() })))
  }, onError)
}

export async function createTaskList(userId, name) {
  const cleanName = name.trim()
  if (!cleanName) throw new Error('Enter a task list name.')

  return addDoc(taskListsCollection(userId), {
    name: cleanName,
    isArchived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateTaskList(userId, listId, changes) {
  return updateDoc(doc(db, 'users', userId, 'taskLists', listId), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function createTask(userId, task) {
  const listId = task.listId || await ensureDefaultTaskList(userId)
  const dueDate = task.dueDate
    ? new Date(`${task.dueDate}T00:00:00`)
    : null

  return addDoc(tasksCollection(userId), {
    title: task.title.trim(),
    description: task.description?.trim() || '',
    priority: task.priority,
    status: 'pending',
    dueDate,
    listId,
    isArchived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateTask(userId, taskId, changes) {
  const updates = { ...changes }
  if (typeof updates.dueDate === 'string') {
    updates.dueDate = updates.dueDate ? new Date(`${updates.dueDate}T00:00:00`) : null
  }

  return updateDoc(doc(db, 'users', userId, 'tasks', taskId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteTask(userId, taskId) {
  return deleteDoc(doc(db, 'users', userId, 'tasks', taskId))
}
