import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import AnimatedModal from './AnimatedModal';

const TONE_BUTTON = {
  danger: 'btn-danger',
  warning: 'btn-warning',
  primary: 'btn-primary',
  success: 'btn-success',
};

export default function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const confirmBtnClass = TONE_BUTTON[tone] || TONE_BUTTON.primary;
  const isAlert = tone === 'danger' || tone === 'warning';

  return (
    <AnimatedModal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      disableClose={loading}
      footer={
        <>
          <button
            type="button"
            className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${confirmBtnClass} gcdms-btn gcdms-btn--sm`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && (
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              />
            )}
            <span>{loading ? 'Processing...' : confirmLabel}</span>
          </button>
        </>
      }
    >
      <div className="d-flex align-items-start gap-3">
        <span
          className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
          style={{
            width: 40,
            height: 40,
            backgroundColor: isAlert
              ? tone === 'danger'
                ? 'var(--gcdms-danger-soft)'
                : 'var(--gcdms-warning-soft)'
              : 'var(--gcdms-primary-soft)',
            color: isAlert
              ? tone === 'danger'
                ? 'var(--gcdms-danger)'
                : 'var(--gcdms-warning-ink)'
              : 'var(--gcdms-primary)',
          }}
          aria-hidden="true"
        >
          {isAlert ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
        </span>
        <p
          className="mb-0 small lh-base"
          style={{ color: 'var(--gcdms-ink-secondary)' }}
        >
          {message}
        </p>
      </div>
    </AnimatedModal>
  );
}
