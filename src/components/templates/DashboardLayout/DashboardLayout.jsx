import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '@/components/organisms/Sidebar/Sidebar'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="memoir-app">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="memoir-workspace">
        <header className="memoir-mobile-header">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu">☰</button>
          <strong>Memoir</strong>
          <span>☀</span>
        </header>
        <main className="memoir-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
