import {
  createTask,
  createTaskList,
  deleteTask,
  ensureDefaultTaskList,
  subscribeToTasks,
  subscribeToTaskLists,
  updateTask,
  updateTaskList,
} from '@/services/firebase/tasks'
import {
  taskListsLoaded,
  todoSaved,
  todosError,
  todosLoaded,
  todosLoading,
  todoSaving,
} from './todosSlice'

export function subscribeTodos(userId) {
  return async (dispatch) => {
    dispatch(todosLoading())
    try {
      await ensureDefaultTaskList(userId)
      const unsubscribeTasks = subscribeToTasks(
        userId,
        (tasks) => dispatch(todosLoaded(tasks)),
        (error) => dispatch(todosError(error.message)),
      )
      const unsubscribeLists = subscribeToTaskLists(
        userId,
        (lists) => dispatch(taskListsLoaded(lists)),
        (error) => dispatch(todosError(error.message)),
      )

      return () => {
        unsubscribeTasks()
        unsubscribeLists()
      }
    } catch (error) {
      dispatch(todosError(error.message))
      return () => {}
    }
  }
}

async function runTodoMutation(dispatch, operation) {
  dispatch(todoSaving())
  try {
    const result = await operation()
    dispatch(todoSaved())
    return result
  } catch (error) {
    dispatch(todosError(error.message))
    throw error
  }
}

export function addTodo(userId, task, dispatch) {
  return runTodoMutation(dispatch, () => createTask(userId, task))
}

export function editTodo(userId, taskId, changes, dispatch) {
  return runTodoMutation(dispatch, () => updateTask(userId, taskId, changes))
}

export function removeTodo(userId, taskId, dispatch) {
  return runTodoMutation(dispatch, () => deleteTask(userId, taskId))
}

export function addTaskList(userId, name, dispatch) {
  return runTodoMutation(dispatch, () => createTaskList(userId, name))
}

export function editTaskList(userId, listId, changes, dispatch) {
  return runTodoMutation(dispatch, () => updateTaskList(userId, listId, changes))
}
