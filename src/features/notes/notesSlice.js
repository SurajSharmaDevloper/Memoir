import { createSlice } from '@reduxjs/toolkit'
const notesSlice = createSlice({
  name: 'notes',
  initialState: { items: [], loading: false, error: null, saving: false },
  reducers: {
    notesLoading(state) {
      state.loading = true
      state.error = null
    },
    notesLoaded(state, action) {
      state.items = action.payload
      state.loading = false
    },
    notesError(state, action) {
      state.error = action.payload
      state.loading = false
      state.saving = false
    },
    noteSaving(state) {
      state.saving = true
      state.error = null
    },
    noteSaved(state) {
      state.saving = false
    },
  },
})
export const { notesLoading, notesLoaded, notesError, noteSaving, noteSaved } = notesSlice.actions
export default notesSlice.reducer
