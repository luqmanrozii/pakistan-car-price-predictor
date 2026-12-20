export default function FormField({
  icon: Icon, label, name, placeholder, choices, disabled, value, error, onChange, min, max,
}) {
  const id = 'vehicle-' + name
  const props = {
    name, id, value, disabled, required: true,
    onChange: event => onChange(name, event.target.value),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? id + '-error' : undefined,
    className: 'vehicle-control',
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} className="text-muted" aria-hidden /> {label}
      </label>
      {choices ? (
        <select {...props}>
          <option value="" disabled>{placeholder}</option>
          {choices.map(choice => <option key={choice} value={choice}>{choice}</option>)}
        </select>
      ) : (
        <input {...props} type="number" inputMode="numeric" min={min} max={max} step="1" placeholder={placeholder} />
      )}
      {error && <p id={id + '-error'} className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  )
}
