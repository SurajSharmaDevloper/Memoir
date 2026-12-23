import { MagnifyingGlass } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import Button from '@/components/atoms/Button/Button'
import Input from '@/components/atoms/Input/Input'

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
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1"
        icon={<MagnifyingGlass size={16} weight="duotone" />}
      />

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
