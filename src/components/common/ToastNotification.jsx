import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import Tooltip from './Tooltip';

const TOAST_VARIANTS = {
  success: {
    icon: CheckCircle2,
    color: 'var(--gcdms-success)',
    bg: 'var(--gcdms-success-soft)',
    className: 'gcdms-toast--success',
  },
  warning: {
    icon: AlertTriangle,
    color: 'var(--gcdms-warning)',
    bg: 'var(--gcdms-warning-soft)',
    className: 'gcdms-toast--warning',
  },
  error: {
    icon: XCircle,
    color: 'var(--gcdms-danger)',
    bg: 'var(--gcdms-danger-soft)',
    className: 'gcdms-toast--error',
  },
  info: {
    icon: Info,
    color: 'var(--gcdms-info-ink)',
    bg: 'var(--gcdms-info-soft)',
    className: 'gcdms-toast--info',
  },
};

export default function ToastNotification({ toasts = [], onDismiss }) {
  return (
    <div
      className="gcdms-toast-stack"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const config = TOAST_VARIANTS[toast.type] || TOAST_VARIANTS.info;
          const Icon = config.icon;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 36, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 36, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`gcdms-toast ${config.className}`}
              role="status"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                style={{
                  width: 30,
                  height: 30,
                  backgroundColor: config.bg,
                  color: config.color,
                }}
                aria-hidden="true"
              >
                <Icon size={16} />
              </span>
              <div className="min-w-0 flex-grow-1">
                {toast.title && (
                  <div className="fw-semibold small" style={{ color: 'var(--gcdms-ink)' }}>
                    {toast.title}
                  </div>
                )}
                {toast.message && (
                  <div
                    className="mt-1"
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-ink-secondary)',
                    }}
                  >
                    {toast.message}
                  </div>
                )}
              </div>
              {typeof onDismiss === 'function' && (
                <Tooltip content="Dismiss notification" placement="left">
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-secondary p-0 flex-shrink-0"
                    onClick={() => onDismiss(toast.id)}
                    aria-label="Dismiss notification"
                  >
                    <X size={15} />
                  </button>
                </Tooltip>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
