import { useId } from 'react';

// Labelled form control with error/help text and aria wiring.
// <Field label="Email" type="email" name="email" value={v} onChange={fn} error="..." required help="..." />
// as="select" | "textarea" supported; pass <option> children for select.
export default function Field({ label, as = 'input', error, help, required, className = '', testId, children, ...rest }) {
  const id = useId();
  const Tag = as;
  const describedBy = [error ? `${id}-err` : null, help ? `${id}-help` : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${error ? ' field--error' : ''} ${className}`}>
      <label htmlFor={id} className="field__label">{label}{required && <span aria-hidden="true" className="field__req"> *</span>}</label>
      <Tag id={id} className="field__control" aria-invalid={error ? 'true' : undefined} aria-describedby={describedBy} aria-required={required || undefined}
        data-testid={testId || (rest.name ? `field-${rest.name}` : undefined)} required={required} {...rest}>{children}</Tag>
      {help && <p className="field__help" id={`${id}-help`}>{help}</p>}
      {error && <p className="field__error" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  );
}
