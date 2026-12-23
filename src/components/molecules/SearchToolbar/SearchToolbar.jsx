import { MagnifyingGlass } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import Button from '@/components/atoms/Button/Button'

export default function SearchToolbar({
  value,
  onChange,
  placeholder = 'Search…',
  filters = [],
  activeFilter,
  onFilter,
  tone = 'blue',
  rightSlot,
}) {
  const { dark } = useAppTheme()

  return (
    <div
      className="flex flex-col justify-between gap-3 rounded-2xl p-3 lg:flex-row lg:items-center"
      style={getMatteCardStyle(tone, dark)}
    >
      <div className="relative min-w-0 flex-1">
        <MagnifyingGlass
          size={16}
          weight="duotone"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{ color: dark ? '#94a3b8' : '#64748b' }}
        />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl pl-10 pr-3.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-amber-400"
          style={{
            backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#ffffff',
            color: dark ? '#f8fafc' : '#0f172a',
            border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}`,
          }}
        />
      </div>

      {(filters.length > 0 || rightSlot) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.map((f) => {
            const key = typeof f === 'string' ? f : f.value
            const label = typeof f === 'string' ? f : f.label
            const isActive = activeFilter === key
            return (
              <Button
                key={key}
                size="xs"
                variant={isActive ? 'amber' : 'neutral'}
                onClick={() => onFilter?.(key)}
              >
                {label}
              </Button>
            )
          })}
          {rightSlot}
        </div>
      )}
    </div>
  )
}
