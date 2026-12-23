import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import notesReducer from '../features/notes/notesSlice'
import todosReducer from '../features/todos/todosSlice'
import calendarReducer from '../features/calendar/calendarSlice'
import themeReducer from '../features/theme/themeSlice'
import filesReducer from '../features/files/filesSlice'
import profileReducer from '../features/profile/profileSlice'
import remindersReducer from '../features/reminders/remindersSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    notes: notesReducer,
    todos: todosReducer,
    calendar: calendarReducer,
    theme: themeReducer,
    files: filesReducer,
    profile: profileReducer,
    reminders: remindersReducer,
  },
})
