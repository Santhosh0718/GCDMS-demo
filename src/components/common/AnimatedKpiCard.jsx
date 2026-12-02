import { useEffect, useMemo, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import LoadingSkeleton from './LoadingSkeleton';

const TONE_STYLES = {
  primary: {
    bg: 'var(--gcdms-primary-soft)',
    color: 'var(--gcdms-primary-ink)',
  },
  lime: {
    bg: 'var(--gcdms-brand-lime)',
    color: 'var(--gcdms-ink)',
  },
  tint: {
    bg: 'var(--gcdms-primary-soft)',
    color: 'var(--gcdms-primary)',
  },
  cream: {
    bg: 'var(--gcdms-primary-soft)',
    color: 'var(--gcdms-primary)',
  },
  success: {
    bg: 'var(--gcdms-success-soft)',
    color: 'var(--gcdms-success-ink)',
  },
  warning: {
    bg: 'var(--gcdms-warning-soft)',
    color: 'var(--gcdms-warning-ink)',
  },
  danger: {
    bg: 'var(--gcdms-danger-soft)',
    color: 'var(--gcdms-danger-ink)',
  },
  info: {
    bg: 'var(--gcdms-info-soft)',
    color: 'var(--gcdms-info-ink)',
  },
};

const DELTA_TEXT_COLOR = {
  success: 'var(--gcdms-success-ink)',
  warning: 'var(--gcdms-warning-ink)',
  danger: 'var(--gcdms-danger-ink)',
  info: 'var(--gcdms-info-ink)',
  lime: 'var(--gcdms-brand-lime)',
  neutral: 'var(--gcdms-ink-secondary)',
};

function parseNumericValue(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return { target: raw, prefix: '', suffix: '', decimals: 0 };
  }
  const str = String(raw ?? '').trim();
  const match = str.match(/^([^0-9.-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return null;
  }
  const num = Number(match[2].replace(/,/g, ''));
  if (!Number.isFinite(num)) return null;
  const decimalPart = match[2].split('.')[1];
  return {
    target: num,
    prefix: match[1] || '',
    suffix: match[3] || '',
    decimals: decimalPart ? decimalPart.length : 0,
  };
}

export default function AnimatedKpiCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  hint,
  icon: Icon,
  tone = 'primary',
  surface = 'default',
  loading = false,
  index = 0,
  onClick,
}) {
  const prefersReducedMotion = useReducedMotion();
  const parsed = useMemo(() => parseNumericValue(value), [value]);
  const [animatedNumber, setAnimatedNumber] = useState(0);

  useEffect(() => {
    if (!parsed || prefersReducedMotion) return undefined;

    const controls = animate(0, parsed.target, {
      duration: 0.85,
      delay: index * 0.06,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setAnimatedNumber(latest),
    });

    return () => controls.stop();
  }, [parsed, index, prefersReducedMotion]);

  const displayNumber = prefersReducedMotion
    ? parsed?.target
    : animatedNumber;

  if (loading) {
    return <LoadingSkeleton variant="card" />;
  }

  const iconColors = TONE_STYLES[tone] || TONE_STYLES.primary;
  const isBlueSurface = surface === 'blue' || surface === 'green';
  const deltaColor =
    isBlueSurface && deltaTone === 'lime'
      ? 'var(--gcdms-brand-lime)'
      : DELTA_TEXT_COLOR[deltaTone] || DELTA_TEXT_COLOR.neutral;
  const isClickable = typeof onClick === 'function';
  const surfaceClass =
    surface === 'tint' || surface === 'cream'
      ? 'gcdms-kpi-card--tint'
      : isBlueSurface
        ? 'gcdms-kpi-card--blue'
        : '';

  const formattedValue = parsed
    ? `${parsed.prefix}${Number(displayNumber ?? parsed.target).toLocaleString(
        undefined,
        {
          minimumFractionDigits: parsed.decimals,
          maximumFractionDigits: parsed.decimals,
        },
      )}${parsed.suffix}`
    : value;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: index * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={isClickable ? { y: -3 } : { y: -2 }}
      whileTap={isClickable ? { scale: 0.99 } : undefined}
      className={`gcdms-kpi-card ${surfaceClass} ${
        isClickable ? 'gcdms-kpi-card--clickable' : ''
      }`}
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="d-flex align-items-start justify-content-between gap-2">
        <span className="gcdms-kpi-card__label">{label}</span>
        {Icon && (
          <span
            className="gcdms-kpi-card__icon"
            style={{
              backgroundColor: iconColors.bg,
              color: iconColors.color,
            }}
            aria-hidden="true"
          >
            <Icon size={15} strokeWidth={2} />
          </span>
        )}
      </div>

      <div className="gcdms-kpi-card__value tabular-nums">{formattedValue}</div>

      {(delta || hint) && (
        <div className="gcdms-kpi-card__meta d-flex align-items-center justify-content-between gap-2">
          {delta && (
            <span className="fw-semibold" style={{ color: deltaColor }}>
              {delta}
            </span>
          )}
          {hint && <span className="text-truncate">{hint}</span>}
        </div>
      )}
    </motion.div>
  );
}
