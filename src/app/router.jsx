import { createBrowserRouter, Navigate } from 'react-router-dom'
import AuthGuard from '@/components/templates/AuthGuard/AuthGuard'
import PublicOnlyRoute from '@/components/templates/PublicOnlyRoute/PublicOnlyRoute'
import AppShell from '@/components/templates/AppShell/AppShell'
import GuestShell from '@/components/templates/GuestShell/GuestShell'
import Dashboard from '@/pages/Dashboard/Dashboard'
import Notes from '@/pages/Notes/Notes'
import Todos from '@/pages/Todos/Todos'
import Calendar from '@/pages/Calendar/Calendar'
import Reminders from '@/pages/Reminders/Reminders'
import Library from '@/pages/Library/Library'
import Gallery from '@/pages/Gallery/Gallery'
import Archived from '@/pages/Archived/Archived'
import Bin from '@/pages/Bin/Bin'
import Profile from '@/pages/Profile/Profile'
import Contact from '@/pages/Contact/Contact'
import Login from '@/pages/Login/Login'
import Register from '@/pages/Register/Register'
import GuestNotes from '@/pages/Guest/GuestNotes'
import GuestTodos from '@/pages/Guest/GuestTodos'
import GuestCalendar from '@/pages/Guest/GuestCalendar'
import NotFound from '@/pages/NotFound/NotFound'

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/login/phone', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/register/phone', element: <Register /> },
      { path: '/import', element: <Navigate to="/guest/notes" replace /> },
    ],
  },
  {
    element: <GuestShell />,
    children: [
      { path: '/guest', element: <Navigate to="/guest/notes" replace /> },
      { path: '/guest/notes', element: <GuestNotes /> },
      { path: '/guest/todos', element: <GuestTodos /> },
      { path: '/guest/calendar', element: <GuestCalendar /> },
    ],
  },
  {
    element: <AuthGuard />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <Dashboard /> },
          { path: '/notes', element: <Notes /> },
          { path: '/todos', element: <Todos /> },
          { path: '/calendar', element: <Calendar /> },
          { path: '/reminders', element: <Reminders /> },
          { path: '/library', element: <Library /> },
          { path: '/books', element: <Navigate to="/library" replace /> },
          { path: '/files', element: <Navigate to="/library" replace /> },
          { path: '/events', element: <Navigate to="/calendar" replace /> },
          { path: '/medias', element: <Gallery /> },
          { path: '/archived', element: <Archived /> },
          { path: '/bin', element: <Bin /> },
          { path: '/profile', element: <Profile /> },
          { path: '/contact', element: <Contact /> },
          { path: '/settings', element: <Navigate to="/profile" replace /> },
          { path: '/maps', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFound /> },
])
