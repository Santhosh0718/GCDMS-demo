import { useEffect, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import Tooltip from './Tooltip';

let openModalCount = 0;
let previousBodyOverflow = '';

export default function AnimatedModal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  disableClose = false,
  children,
  footer,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;

    if (openModalCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    openModalCount += 1;

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !disableClose) {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [open, disableClose, onClose]);

  const sizeClass =
    size === 'lg'
      ? 'gcdms-modal-dialog--lg'
      : size === 'sm'
        ? 'gcdms-modal-dialog--sm'
        : '';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="gcdms-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            aria-hidden="true"
          />

          <div
            className="gcdms-modal-wrapper"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => {
              if (e.target === e.currentTarget && !disableClose) {
                onClose?.();
              }
            }}
          >
            <motion.div
              className={`gcdms-modal-dialog ${sizeClass}`}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="gcdms-modal-header">
                <div className="min-w-0">
                  <h2
                    className="h5 fw-bold mb-0"
                    id={titleId}
                    style={{ color: 'var(--gcdms-ink)' }}
                  >
                    {title}
                  </h2>
                  {subtitle && (
                    <p
                      className="small mb-0 mt-1"
                      style={{ color: 'var(--gcdms-ink-secondary)' }}
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
                <Tooltip content="Close dialog (Esc)" placement="left">
                  <button
                    type="button"
                    className="gcdms-icon-btn flex-shrink-0"
                    onClick={onClose}
                    disabled={disableClose}
                    aria-label="Close modal"
                  >
                    <X size={17} />
                  </button>
                </Tooltip>
              </div>

              <div className="gcdms-modal-body">{children}</div>

              {footer && <div className="gcdms-modal-footer">{footer}</div>}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
