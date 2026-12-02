export default function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  children,
  className = 'mb-3',
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="form-label gcdms-form-label">
          {label}
          {required && (
            <span className="gcdms-form-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <div className="invalid-feedback d-block fw-medium">{error}</div>
      ) : hint ? (
        <div
          className="form-text"
          style={{ color: 'var(--gcdms-ink-secondary)' }}
        >
          {hint}
        </div>
      ) : null}
    </div>
  );
}
