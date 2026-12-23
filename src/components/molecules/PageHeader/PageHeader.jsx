import { Plus } from '@phosphor-icons/react'
import Button from '@/components/atoms/Button/Button'

export default function PageHeader({ title, description, actionLabel, onAction }) {
  return (
    <header className="memoir-page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actionLabel && (
        <Button onClick={onAction} leftIcon={<Plus size={18} weight="bold" />}>
          {actionLabel}
        </Button>
      )}
    </header>
  )
}
