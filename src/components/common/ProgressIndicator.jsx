import { motion } from 'framer-motion';

const BAR_COLORS = {
  primary: 'var(--gcdms-primary)',
  success: 'var(--gcdms-success)',
  warning: 'var(--gcdms-warning)',
  danger: 'var(--gcdms-danger)',
  info: 'var(--gcdms-info)',
  lime: 'var(--gcdms-brand-lime)',
  neutral: 'var(--gcdms-neutral)',
};

export default function ProgressIndicator({
  value = 0,
  max = 100,
  label,
  valueText,
  tone = 'primary',
  color,
  size = 'md',
  showPercent = false,
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));
  const resolvedColor = color || BAR_COLORS[tone] || BAR_COLORS.primary;
  const sizeClass =
    size === 'sm' ? 'gcdms-meter--sm' : size === 'lg' ? 'gcdms-meter--lg' : '';

  return (
    <div className={className}>
      {(label || valueText || showPercent) && (
        <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
          {label && (
            <span
              className="small fw-medium"
              style={{ color: 'var(--gcdms-ink)' }}
            >
              {label}
            </span>
          )}
          {(valueText || showPercent) && (
            <span
              className="small fw-semibold tabular-nums"
              style={{ color: 'var(--gcdms-ink-secondary)' }}
            >
              {valueText || `${pct}%`}
            </span>
          )}
        </div>
      )}
      <div
        className={`gcdms-meter ${sizeClass}`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || `Progress ${pct}%`}
      >
        <motion.div
          className="gcdms-meter__bar"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundColor: resolvedColor }}
        />
      </div>
    </div>
  );
}
