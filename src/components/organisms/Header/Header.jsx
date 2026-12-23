import { List, MagnifyingGlass, Bell } from '@phosphor-icons/react'
import ThemeToggle from '@/components/atoms/ThemeToggle/ThemeToggle'
import Logo from '@/components/atoms/Logo/Logo'

export default function Header({ onMenu }) {
  return (
    <header className="memoir-header">
      <button className="memoir-icon-button memoir-header__menu" onClick={onMenu} aria-label="Open menu">
        <List size={22} />
      </button>
      <div className="memoir-header__mobile-logo"><Logo compact /></div>
      <label className="memoir-search">
        <MagnifyingGlass size={18} />
        <input type="search" placeholder="Search your workspace" aria-label="Search workspace" />
        <kbd>⌘ K</kbd>
      </label>
      <div className="memoir-header__actions">
        <button className="memoir-icon-button" aria-label="Notifications">
          <Bell size={20} weight="duotone" />
        </button>
        <ThemeToggle />
      </div>
    </header>
  )
}
