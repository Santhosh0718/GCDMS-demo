const STATUS_VARIANTS = {
  active: { tone: 'success', label: 'Active' },
  approved: { tone: 'success', label: 'Approved' },
  healthy: { tone: 'success', label: 'Healthy' },
  full: { tone: 'success', label: 'Full' },
  closed: { tone: 'success', label: 'Closed' },
  completed: { tone: 'success', label: 'Completed' },

  pending: { tone: 'warning', label: 'Pending Approval' },
  low_stock: { tone: 'warning', label: 'Low Stock' },
  in_progress: { tone: 'info', label: 'In Progress' },
  allocated: { tone: 'info', label: 'Allocated' },
  on_duty: { tone: 'primary', label: 'On Duty' },
  in_transit: { tone: 'info', label: 'In Transit' },
  empty: { tone: 'neutral', label: 'Empty' },

  rejected: { tone: 'danger', label: 'Rejected' },
  defective: { tone: 'danger', label: 'Defective' },
  out_of_stock: { tone: 'danger', label: 'Out of Stock' },
  discrepancy: { tone: 'danger', label: 'Variance' },
  off_duty: { tone: 'neutral', label: 'Off Duty' },
  inactive: { tone: 'neutral', label: 'Inactive' },
};

export default function StatusBadge({
  status,
  label,
  tone,
  showDot = true,
  className = '',
}) {
  const normalizedKey = String(status || '').toLowerCase().trim();
  const mapped = STATUS_VARIANTS[normalizedKey];
  const resolvedTone = tone || mapped?.tone || 'neutral';
  const resolvedLabel = label || mapped?.label || status || 'Unknown';

  return (
    <span className={`gcdms-badge gcdms-badge--${resolvedTone} ${className}`}>
      {showDot && <span className="gcdms-badge__dot" aria-hidden="true" />}
      <span>{resolvedLabel}</span>
    </span>
  );
}
