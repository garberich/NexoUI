import { useId } from 'react'

export function Field({ label, hint, htmlFor, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      {label && (
        <label className="field-label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  )
}

export function Input({ label, hint, id, ...props }) {
  const generatedId = useId()
  const fieldId = id || generatedId

  return (
    <Field label={label} hint={hint} htmlFor={fieldId}>
      <input id={fieldId} className="input" {...props} />
    </Field>
  )
}

export function Select({ label, hint, id, children, ...props }) {
  const generatedId = useId()
  const fieldId = id || generatedId

  return (
    <Field label={label} hint={hint} htmlFor={fieldId}>
      <select id={fieldId} className="input select" {...props}>
        {children}
      </select>
    </Field>
  )
}
