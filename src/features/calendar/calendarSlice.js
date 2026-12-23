import { createSlice } from '@reduxjs/toolkit'

const calendarSlice = createSlice({
  name: 'calendar',
  initialState: { events: [], selectedDate: null, loading: false, error: null },
  reducers: {
    calendarLoading(state) {
      state.loading = true
      state.error = null
    },
    calendarEventsLoaded(state, action) {
      state.events = action.payload
      state.loading = false
      state.error = null
    },
    calendarError(state, action) {
      state.error = action.payload
      state.loading = false
    },
    calendarDateSelected(state, action) {
      state.selectedDate = action.payload
    },
  },
})

export const {
  calendarLoading,
  calendarEventsLoaded,
  calendarError,
  calendarDateSelected,
} = calendarSlice.actions

export default calendarSlice.reducer
