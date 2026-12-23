import { createSlice } from '@reduxjs/toolkit'

const remindersSlice = createSlice({
  name: 'reminders',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    remindersLoading(state) {
      state.loading = true
      state.error = null
    },
    remindersLoaded(state, action) {
      state.items = action.payload
      state.loading = false
      state.error = null
    },
    remindersError(state, action) {
      state.error = action.payload
      state.loading = false
    },
  },
})

export const { remindersLoading, remindersLoaded, remindersError } = remindersSlice.actions
export default remindersSlice.reducer
