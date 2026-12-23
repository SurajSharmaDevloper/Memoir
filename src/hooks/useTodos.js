import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  ensureDefaultTaskList,
  subscribeToTasks,
  subscribeToTaskLists,
} from '@/services/firebase/tasks'
import { taskListsLoaded, todosError, todosLoaded, todosLoading } from '@/features/todos/todosSlice'

export function useTodos(userId) {
  const dispatch = useDispatch()
  const todos = useSelector((state) => state.todos)

  useEffect(() => {
    if (!userId) return undefined

    let active = true
    let unsubscribeTasks
    let unsubscribeLists
    dispatch(todosLoading())

    ensureDefaultTaskList(userId)
      .then(() => {
        if (!active) return
        unsubscribeTasks = subscribeToTasks(
          userId,
          (items) => dispatch(todosLoaded(items)),
          (error) => dispatch(todosError(error.message)),
        )
        unsubscribeLists = subscribeToTaskLists(
          userId,
          (lists) => dispatch(taskListsLoaded(lists)),
          (error) => dispatch(todosError(error.message)),
        )
      })
      .catch((error) => {
        if (active) dispatch(todosError(error.message))
      })

    return () => {
      active = false
      unsubscribeTasks?.()
      unsubscribeLists?.()
    }
  }, [dispatch, userId])

  return todos
}
