export default function Input({ label, icon, className = '', ...props }) {
  return (
    <label className={`memoir-field ${className}`}>
      {label && <span className="memoir-field__label">{label}</span>}
      <span className="memoir-field__control">
        {icon && <span className="memoir-field__icon">{icon}</span>}
        <input {...props} />
      </span>
    </label>
  )
}
