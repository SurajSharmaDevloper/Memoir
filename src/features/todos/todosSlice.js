import { createSlice } from '@reduxjs/toolkit'

const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [], lists: [], loading: false, error: null, saving: false },
  reducers: {
    todosLoading(state) {
      state.loading = true
      state.error = null
    },
    todosLoaded(state, action) {
      state.items = action.payload
      state.loading = false
      state.error = null
    },
    taskListsLoaded(state, action) {
      state.lists = action.payload
    },
    todosError(state, action) {
      state.error = action.payload
      state.loading = false
      state.saving = false
    },
    todoSaving(state) {
      state.saving = true
      state.error = null
    },
    todoSaved(state) {
      state.saving = false
    },
  },
})

export const {
  todosLoading,
  todosLoaded,
  taskListsLoaded,
  todosError,
  todoSaving,
  todoSaved,
} = todosSlice.actions

export default todosSlice.reducer
