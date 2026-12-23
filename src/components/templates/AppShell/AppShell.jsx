import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { List } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useRouteSeo } from '@/hooks/useRouteSeo'
import Sidebar from '@/components/organisms/Sidebar/Sidebar'
import Footer from '@/components/organisms/Footer/Footer'
import Logo from '@/components/atoms/Logo/Logo'
import Button from '@/components/atoms/Button/Button'

export default function AppShell() {
  const { dark } = useAppTheme()
  const location = useLocation()
  useRouteSeo(location.pathname)
  const [mobileOpen, setMobileOpen] = useState(false)
  const hideFooter = ['/profile', '/settings', '/login', '/register'].includes(location.pathname)

  return (
    <div
      className="min-h-dvh w-full transition-colors duration-200"
      style={{
        backgroundColor: dark ? '#0b1120' : '#f4f6fa',
        color: dark ? '#f8fafc' : '#263244',
      }}
    >
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      {/* Mobile top bar */}
      <header
        className="sticky top-0 z-30 flex h-14 items-center justify-between px-4 lg:hidden"
        style={{
          backgroundColor: dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)',
          borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}`,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Logo size="sm" />
        <Button
          variant="neutral"
          size="icon"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          leftIcon={<List size={18} />}
        />
      </header>

      <main className="flex min-h-dvh min-w-0 flex-col p-4 sm:p-6 lg:ml-64">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${location.pathname}-${dark ? 'dark' : 'light'}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex w-full flex-1 flex-col gap-5"
          >
            <Outlet />
            {!hideFooter && <Footer />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
