const colors = [
  ['cream', '#FFFFFF'],
  ['mustard', '#FEF9C3'],
  ['sage', '#E2F7EE'],
  ['sky', '#E6F0FE'],
  ['blush', '#FFE8F0'],
]

export default function NoteColor({ value, onChange }) {
  return (
    <div className="memoir-note-colors" role="radiogroup" aria-label="Note color">
      {colors.map(([name, hex]) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={value === name}
          aria-label={name}
          className={value === name ? 'selected' : ''}
          style={{ '--note-preview': hex }}
          onClick={() => onChange(name)}
        />
      ))}
    </div>
  )
}
