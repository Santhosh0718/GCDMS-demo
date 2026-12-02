import { useEffect, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import Tooltip from './Tooltip';

export default function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  headerExtra,
  children,
  footer,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="offcanvas-backdrop show"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{
              zIndex: 'calc(var(--gcdms-z-drawer) - 1)',
              backgroundColor: '#072959',
            }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            className="offcanvas offcanvas-end gcdms-drawer show"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ visibility: 'visible', zIndex: 'var(--gcdms-z-drawer)' }}
          >
            <div
              className="offcanvas-header border-bottom align-items-start gap-2"
              style={{ borderColor: 'var(--gcdms-border-subtle)' }}
            >
              <div className="min-w-0 flex-grow-1">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h2 className="h6 fw-bold mb-0" id={titleId}>
                    {title}
                  </h2>
                  {headerExtra}
                </div>
                {subtitle && (
                  <p className="small text-secondary mb-0 mt-1">{subtitle}</p>
                )}
              </div>
              <Tooltip content="Close panel (Esc)" placement="left">
                <button
                  type="button"
                  className="gcdms-icon-btn flex-shrink-0"
                  onClick={onClose}
                  aria-label="Close detail panel"
                >
                  <X size={17} />
                </button>
              </Tooltip>
            </div>

            <div className="offcanvas-body">{children}</div>

            {footer && (
              <div
                className="border-top p-3 d-flex flex-wrap justify-content-end gap-2"
                style={{
                  borderColor: 'var(--gcdms-border-subtle)',
                  backgroundColor: 'var(--gcdms-surface-subtle)',
                }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
