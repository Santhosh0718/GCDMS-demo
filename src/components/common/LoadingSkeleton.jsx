export default function LoadingSkeleton({
  variant = 'text',
  rows = 4,
  height,
  width = '100%',
  className = '',
}) {
  if (variant === 'card') {
    return (
      <div className={`gcdms-card p-4 ${className}`} aria-busy="true">
        <div
          className="gcdms-skeleton mb-3"
          style={{ height: 14, width: '42%' }}
        />
        <div
          className="gcdms-skeleton mb-2"
          style={{ height: 32, width: '58%' }}
        />
        <div
          className="gcdms-skeleton"
          style={{ height: 12, width: '76%' }}
        />
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={`p-3 ${className}`} aria-busy="true">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="d-flex align-items-center gap-3 py-2"
            style={{
              borderBottom:
                index < rows - 1 ? '1px solid var(--gcdms-border-subtle)' : 'none',
            }}
          >
            <div className="gcdms-skeleton" style={{ height: 14, width: '14%' }} />
            <div className="gcdms-skeleton" style={{ height: 14, width: '26%' }} />
            <div className="gcdms-skeleton" style={{ height: 14, width: '22%' }} />
            <div className="gcdms-skeleton" style={{ height: 14, width: '16%' }} />
            <div className="gcdms-skeleton ms-auto" style={{ height: 22, width: '12%' }} />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div
        className={`gcdms-skeleton w-100 ${className}`}
        style={{ height: height || 260 }}
        aria-label="Loading chart"
        aria-busy="true"
      />
    );
  }

  return (
    <div
      className={`gcdms-skeleton ${className}`}
      style={{ height: height || 16, width }}
      aria-busy="true"
    />
  );
}
