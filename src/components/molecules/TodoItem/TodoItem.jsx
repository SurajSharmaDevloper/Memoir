import { Check } from '@phosphor-icons/react'

export default function TodoItem({ item, onToggle }) {
  return (
    <label className={`memoir-todo ${item.completed ? 'is-completed' : ''}`}>
      <input
        type="checkbox"
        checked={Boolean(item.completed)}
        onChange={() => onToggle?.(item.id)}
      />
      <span className="memoir-todo__check" aria-hidden="true">
        {item.completed && <Check size={14} weight="bold" />}
      </span>
      <span className="memoir-todo__title">{item.title}</span>
      {item.date && <time>{item.date}</time>}
    </label>
  )
}
