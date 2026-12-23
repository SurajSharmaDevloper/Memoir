# Memoir — Your Life, Organized

**Memoir** is a modern, calm, dual-mode personal workspace built with **100% pure React 19** and **Firebase**. It brings notes, tasks, calendar scheduling, reminders, private document storage, and media galleries together under a single, WCAG-accessible, matte-glass interface.

---

## Project Value

Most productivity apps scatter your life across disconnected tools. Memoir solves that by providing **one cohesive, distraction-free workspace** where cloud-synced planning meets private on-device storage:

- **Unified daily hub:** Track tasks, notes, calendar events, holidays, and reminders side by side on a live Dashboard.
- **Privacy-first local storage:** Documents (Library) and media (Gallery) stay privately on your device using **IndexedDB** — zero cloud storage costs or unexpected uploads.
- **Calm, accessible UI:** Thoughtfully balanced matte tones, crisp contrast in both **light and dark modes**, softer slate typography, and smooth **Framer Motion** transitions.
- **Zero data loss safety net:** Archive items to declutter or move them to the **Bin** for recovery before permanent deletion.

---

## Project Aims

1. **Maintain a clean, atomic React architecture** (`atoms/`, `molecules/`, `organisms/`, `templates/`, `pages/`) with reusable single-source-of-truth components (such as the unified `<Button />`, `<StatCard />`, `<WidgetCard />`, `<BannerHeader />`, and `<Skeleton />`).
2. **Deliver reliable real-time cloud sync** backed by strict, schema-validated **Firebase Firestore security rules** (`firestore.rules`).
3. **Ensure responsive pixel-level consistency** across mobile, tablet, laptop, and desktop viewports with a fixed, scrollbar-free sidebar and pinned bottom footer.
4. **Prioritize speed and simplicity** using Vite, Tailwind CSS v4, and lightweight browser-native IndexedDB APIs.

---

## Core Features

| Module | Description | Storage |
| :--- | :--- | :--- |
| **Dashboard** | Time-of-day scenic banner, matte stat cards, quick-add task bar, interactive monthly calendar, recent notes, active reminders, and storage summary | Firebase + IndexedDB |
| **My Notes** | Color-coded notes (`cream`, `mustard`, `sage`, `sky`, `blush`), labels (`Work`, `Personal`, `Ideas`), pinning, search, filtering, and archiving | Firestore |
| **To-dos** | Priority-based tasks (`Low`, `Medium`, `High`), due dates, completion status, search, filters, and archiving | Firestore |
| **Calendar** | Monthly grid with **Indian public holidays**, personal events, horizontal scroll support on mobile, and an upcoming schedule panel | Firestore + Nager Holidays API |
| **Reminders** | Scheduled reminders with timestamps, pending/overdue/completed tracking, editing, and instant sidebar notifications | Firestore |
| **My Library** | Private document storage for PDFs, Word docs, and text/Markdown files with drag-and-drop upload, search, and category filters | IndexedDB (`memoir-library`) |
| **Gallery** | Private media vault for photos, videos, and audio with previews, click-to-upload, drag-and-drop, open, and download | IndexedDB (`memoir-media`) |
| **Archived** | Centralized view for archived notes, tasks, events, and reminders with one-click restore or move to Bin | Firestore |
| **Bin & Storage Utility** | Recoverable trash with item snapshots, restore-all/empty-bin actions, and local IndexedDB disk management tools | Firestore + IndexedDB |
| **Profile & Auth** | Email/password & Google Sign-In, Firebase Google avatar support, personal info, location, timezone, bio, social links, and theme toggle | Firebase Auth + Firestore |
| **Contact & Footer** | Compact single-line bottom-pinned footer and dedicated `/contact` page | React |

---

## Tech Stack

### Frontend
- **React 19** — Component-driven UI architecture
- **Vite 8** — Ultra-fast dev server and production bundler
- **React Router DOM 7** — Client-side routing with auth/public guards
- **Redux Toolkit & React Redux** — Centralized app state (auth, notes, todos, calendar, reminders, theme)
- **Tailwind CSS v4** — Utility-first responsive styling
- **Framer Motion** — Smooth page transitions and animated notification drawer
- **Phosphor Icons (`@phosphor-icons/react`)** — Crisp duotone iconography

### Backend & Storage
- **Firebase Authentication** — Email/Password & Google Sign-In
- **Cloud Firestore** — Real-time NoSQL database protected by strict `firestore.rules`
- **IndexedDB** — Private on-device storage for Library documents and Gallery media

### Tooling & Quality
- **oxlint** — Fast JavaScript/JSX linting (0 errors)
- **Custom Atomic Design System** — Unified `<Button />`, `<Badge />`, `<Logo />`, `<Skeleton />`, `<StatCard />`, `<WidgetCard />`, `<BannerHeader />`, `<SearchToolbar />`, and `<EmptyState />`

---

## Project Structure

```text
src/
├── app/                 # Entry point (main.jsx), router (router.jsx), Redux store
├── assets/images/       # Theme-matched trimmed light & dark logos
├── components/
│   ├── atoms/           # Button, Badge, Logo, Skeleton, Input, NoteColor, ThemeToggle
│   ├── molecules/       # BannerHeader, StatCard, WidgetCard, MatteCard tones, SearchToolbar, EmptyState
│   ├── organisms/       # Sidebar (with Notifications drawer), Footer, Header, NoteEditor
│   └── templates/       # AppShell, AuthGuard, PublicOnlyRoute, AuthStateProvider
├── constants/           # App config & route constants
├── features/            # Redux slices (auth, notes, todos, calendar, reminders, theme, etc.)
├── hooks/               # useAuth, useAppTheme, useLocalStorage, useNotes, useTodos
├── pages/               # Dashboard, Notes, Todos, Calendar, Reminders, Library, Gallery, Archived, Bin, Profile, Contact, Login, Register, NotFound
├── services/
│   ├── auth/            # Local/Firebase auth wrapper & error messages
│   ├── firebase/        # Firestore CRUD & subscriptions (notes, tasks, calendar, reminders, trash, profile)
│   └── localStorage/    # IndexedDB services (libraryDb, mediaDb) & local storage helpers
├── styles/              # CSS theme variables & utilities
└── utils/               # Date/file size formatters & validators
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root with your Firebase project credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Publish Firestore Security Rules
Copy the contents of `firestore.rules` into **Firebase Console → Firestore Database → Rules → Publish**.

### 4. Run Locally
```bash
npm run dev
```

### 5. Build & Lint
```bash
npm run lint
npm run build
```

---

## Contact

- **Email:** [surajsharma.devloper@gmail.com](mailto:surajsharma.devloper@gmail.com)
- **Project:** Memoir — Your Life, Organized

---

*Built with care as a clean, scalable React + Firebase productivity workspace.*
