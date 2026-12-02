import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  message = 'Try adjusting your active filters or create a new entry.',
  action,
  className = '',
}) {
  return (
    <div className={`gcdms-empty-state ${className}`}>
      <span className="gcdms-empty-state__icon" aria-hidden="true">
        <Icon size={24} strokeWidth={1.9} />
      </span>
      <h3 className="h6 fw-bold mb-1" style={{ color: 'var(--gcdms-ink)' }}>
        {title}
      </h3>
      <p
        className="small mb-0"
        style={{ color: 'var(--gcdms-ink-secondary)', maxWidth: '38ch' }}
      >
        {message}
      </p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
