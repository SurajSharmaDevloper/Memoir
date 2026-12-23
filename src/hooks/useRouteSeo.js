import { useEffect } from 'react'

const BASE_URL = 'https://memoir-pm22.vercel.app'

const ROUTE_SEO = {
  '/': {
    title: 'Dashboard — Memoir',
    description: 'Your unified Memoir dashboard for tasks, notes, calendar events, reminders, and local storage.',
  },
  '/notes': {
    title: 'My Notes — Memoir',
    description: 'Capture ideas, journal entries, and quick thoughts with color-coded labels and pinning.',
  },
  '/todos': {
    title: 'To-dos — Memoir',
    description: 'Stay focused on daily tasks with priorities, due dates, and calm progress tracking.',
  },
  '/calendar': {
    title: 'Calendar — Memoir',
    description: 'Schedule personal events alongside built-in Indian public holidays in a clean monthly grid.',
  },
  '/reminders': {
    title: 'Reminders — Memoir',
    description: 'Set gentle reminders so important deadlines and alerts never slip through the cracks.',
  },
  '/library': {
    title: 'My Library — Memoir',
    description: 'Keep PDFs, Word docs, and text notes organized privately on your device.',
  },
  '/medias': {
    title: 'Gallery — Memoir',
    description: 'Store photos, videos, and audio privately on your device with instant previews.',
  },
  '/archived': {
    title: 'Archived — Memoir',
    description: 'Browse, restore, or manage archived notes, tasks, events, and reminders.',
  },
  '/bin': {
    title: 'Bin & Storage Utility — Memoir',
    description: 'Recover deleted workspace items or manage local browser storage usage.',
  },
  '/profile': {
    title: 'Profile — Memoir',
    description: 'Manage your Memoir profile, preferences, and account settings.',
  },
  '/contact': {
    title: 'Contact — Memoir',
    description: 'Reach out with questions, feedback, or support inquiries for Memoir.',
  },
  '/login': {
    title: 'Sign In — Memoir',
    description: 'Sign in to access your cloud-synced Memoir workspace.',
  },
  '/register': {
    title: 'Create Account — Memoir',
    description: 'Create a free Memoir account to sync notes, tasks, calendar, and reminders.',
  },
  '/guest/notes': {
    title: 'My Notes (Guest) — Memoir',
    description: 'Try Memoir Notes instantly in Guest Mode — saved privately in your browser.',
  },
  '/guest/todos': {
    title: 'To-dos (Guest) — Memoir',
    description: 'Try Memoir To-dos instantly in Guest Mode — saved privately in your browser.',
  },
  '/guest/calendar': {
    title: 'Calendar (Guest) — Memoir',
    description: 'Try Memoir Calendar instantly in Guest Mode — saved privately in your browser.',
  },
}

export function useRouteSeo(pathname) {
  useEffect(() => {
    const meta = ROUTE_SEO[pathname] || {
      title: 'Memoir — Your Life, Organized',
      description: 'A calm, modern personal workspace for notes, to-dos, calendar, and reminders.',
    }
    document.title = meta.title

    const descEl = document.querySelector('meta[name="description"]')
    if (descEl) descEl.setAttribute('content', meta.description)

    const canonicalEl = document.querySelector('link[rel="canonical"]')
    if (canonicalEl) canonicalEl.setAttribute('href', `${BASE_URL}${pathname === '/' ? '/' : pathname}`)
  }, [pathname])
}
