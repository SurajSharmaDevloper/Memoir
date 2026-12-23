const KEYS = {
  notes: 'memoir-guest-notes',
  todos: 'memoir-guest-todos',
  events: 'memoir-guest-events',
}

export function loadGuestData(type, fallback = []) {
  try {
    const raw = localStorage.getItem(KEYS[type])
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function saveGuestData(type, items) {
  try {
    localStorage.setItem(KEYS[type], JSON.stringify(items))
  } catch {
    // ignore storage quota errors
  }
}

export function guestId() {
  return `g-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
