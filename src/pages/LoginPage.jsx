import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Flame,
  Lock,
  ShieldCheck,
  Truck,
  User,
} from 'lucide-react';
import FormField from '../components/common/FormField';
import AnimatedModal from '../components/common/AnimatedModal';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [username, setUsername] = useState('rajesh.kumar');
  const [password, setPassword] = useState('Demo@1234');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSending, setResetSending] = useState(false);

  const validateLogin = () => {
    const next = {};
    if (!username.trim()) {
      next.username = 'Username or email address is required.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAuthError('');
    if (!validateLogin()) return;

    setSubmitting(true);
    setTimeout(() => {
      if (password === 'wrongpass' || username.trim().toLowerCase() === 'invalid') {
        setSubmitting(false);
        setAuthError(
          'Invalid username or password. Check your credentials and try again.',
        );
        return;
      }

      setSubmitting(false);
      showToast({
        type: 'success',
        title: 'Signed In (UI Demo)',
        message: `Welcome back, ${username.trim()}. Redirecting to GCDMS Console.`,
      });
      navigate('/');
    }, 650);
  };

  const handleForgotSubmit = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      setResetError('Enter a valid registered email address.');
      return;
    }
    setResetError('');
    setResetSending(true);
    setTimeout(() => {
      setResetSending(false);
      setForgotOpen(false);
      setResetEmail('');
      showToast({
        type: 'info',
        title: 'Reset Link Preview',
        message: 'Sample password recovery instructions sent to your inbox.',
      });
    }, 500);
  };

  return (
    <div className="gcdms-login-shell">
      {/* Left Brand Visual Column (Desktop & Tablet Landscape) */}
      <aside
        className="gcdms-login-visual d-none d-lg-flex"
        aria-label="GCDMS Platform Overview"
      >
        <svg
          className="gcdms-login-visual__pattern"
          viewBox="0 0 800 800"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="660" cy="140" r="240" stroke="#D1FF42" strokeWidth="2" />
          <circle cx="660" cy="140" r="160" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="140" cy="680" r="210" stroke="#FFFFFF" strokeWidth="1.5" />
          <path
            d="M0 440 Q 260 360 440 520 T 800 420"
            stroke="#D1FF42"
            strokeWidth="2"
          />
        </svg>

        <div className="position-relative">
          <div className="d-inline-flex align-items-center gap-3 mb-4">
            <span
              className="gcdms-brand-mark"
              style={{ width: 44, height: 44 }}
              aria-hidden="true"
            >
              <Flame size={22} strokeWidth={2.2} />
            </span>
            <div>
              <div className="fw-bold fs-4 lh-1 text-white">GCDMS</div>
              <div
                className="fw-semibold mt-1"
                style={{
                  fontSize: '0.72rem',
                  letterSpacing: '0.08em',
                  color: 'var(--gcdms-brand-lime)',
                  textTransform: 'uppercase',
                }}
              >
                Gas Cylinder Delivery Management
              </div>
            </div>
          </div>

          <h2
            className="fw-bold mb-3 text-white"
            style={{
              fontSize: 'clamp(1.75rem, 2.2vw, 2.35rem)',
              lineHeight: 1.18,
              maxWidth: '16ch',
              letterSpacing: '-0.025em',
            }}
          >
            Unified depot dispatch, agency &amp; inventory control.
          </h2>
          <p
            className="mb-0"
            style={{
              color: 'rgba(255, 255, 255, 0.84)',
              maxWidth: '46ch',
              fontSize: 'var(--gcdms-text-md)',
            }}
          >
            Manage multi-agency LPG operations, cylinder stock levels, daily
            route allocations, and shift reconciliations from one workspace.
          </p>
        </div>

        <div className="position-relative d-flex flex-column gap-3 mt-4">
          <div className="gcdms-login-feature">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
              style={{
                width: 34,
                height: 34,
                backgroundColor: 'var(--gcdms-brand-lime)',
                color: 'var(--gcdms-ink)',
              }}
            >
              <Building2 size={17} />
            </span>
            <div>
              <div className="fw-semibold small text-white">
                Agency-Linked User Governance
              </div>
              <div
                style={{
                  fontSize: 'var(--gcdms-text-xs)',
                  color: 'rgba(255, 255, 255, 0.78)',
                }}
              >
                Onboard gas agencies and map depot operators to verified branches.
              </div>
            </div>
          </div>

          <div className="gcdms-login-feature">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
              style={{
                width: 34,
                height: 34,
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: '#FFFFFF',
              }}
            >
              <Truck size={17} />
            </span>
            <div>
              <div className="fw-semibold small text-white">
                Real-Time Cylinder Reconciliation
              </div>
              <div
                style={{
                  fontSize: 'var(--gcdms-text-xs)',
                  color: 'rgba(255, 255, 255, 0.78)',
                }}
              >
                Track full, empty, in-transit, and defective cylinders across shifts.
              </div>
            </div>
          </div>

          <div
            className="d-flex align-items-center justify-content-between pt-2"
            style={{
              fontSize: 'var(--gcdms-text-xs)',
              color: 'rgba(255, 255, 255, 0.72)',
            }}
          >
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={14} />
              <span>Enterprise Operations Console</span>
            </span>
            <span>UI Demo Build</span>
          </div>
        </div>
      </aside>

      {/* Right Login Form Panel */}
      <main className="gcdms-login-panel">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="gcdms-login-card"
        >
          {/* Mobile Brand Header */}
          <div className="d-flex d-lg-none align-items-center gap-2 mb-4 pb-3 border-bottom">
            <span className="gcdms-brand-mark" aria-hidden="true">
              <Flame size={19} strokeWidth={2.2} />
            </span>
            <div>
              <div className="fw-bold lh-1" style={{ color: 'var(--gcdms-primary)' }}>
                GCDMS
              </div>
              <div
                style={{
                  fontSize: 'var(--gcdms-text-xs)',
                  color: 'var(--gcdms-ink-secondary)',
                }}
              >
                Gas Cylinder Delivery Management
              </div>
            </div>
          </div>

          <div className="mb-4">
            <span className="gcdms-badge gcdms-badge--lime mb-2">
              Admin &amp; Agency Portal
            </span>
            <h1
              className="fw-bold mb-1"
              style={{
                fontSize: 'var(--gcdms-text-2xl)',
                color: 'var(--gcdms-ink)',
                letterSpacing: '-0.02em',
              }}
            >
              Sign in to GCDMS
            </h1>
            <p
              className="mb-0"
              style={{
                fontSize: 'var(--gcdms-text-base)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              Enter your operator credentials to access the depot workspace.
            </p>
          </div>

          {authError && (
            <div
              className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 mb-3"
              role="alert"
              style={{ fontSize: 'var(--gcdms-text-sm)' }}
            >
              <AlertCircle size={17} className="flex-shrink-0 mt-1" />
              <div>{authError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <FormField
              id="login-username"
              label="Username or Email"
              required
              error={errors.username}
            >
              <div className="gcdms-search-wrap">
                <User
                  size={16}
                  className="gcdms-search-wrap__icon"
                  aria-hidden="true"
                />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  className={`form-control gcdms-control ${
                    errors.username ? 'is-invalid' : ''
                  }`}
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder="e.g. rajesh.kumar or admin@agency.demo"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) {
                      setErrors((prev) => ({ ...prev, username: '' }));
                    }
                  }}
                />
              </div>
            </FormField>

            <FormField
              id="login-password"
              label="Password"
              required
              error={errors.password}
            >
              <div className="gcdms-password-wrap">
                <Lock
                  size={16}
                  className="gcdms-search-wrap__icon"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-control gcdms-control ${
                    errors.password ? 'is-invalid' : ''
                  }`}
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                />
                <Tooltip
                  content={showPassword ? 'Hide password' : 'Show password'}
                  placement="top"
                >
                  <button
                    type="button"
                    className="gcdms-password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </Tooltip>
              </div>
            </FormField>

            <div className="d-flex align-items-center justify-content-between gap-2 mb-4">
              <div className="form-check mb-0">
                <input
                  id="login-remember"
                  type="checkbox"
                  className="form-check-input"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label
                  htmlFor="login-remember"
                  className="form-check-label"
                  style={{
                    fontSize: 'var(--gcdms-text-sm)',
                    color: 'var(--gcdms-ink-secondary)',
                  }}
                >
                  Remember me
                </label>
              </div>

              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none fw-semibold"
                style={{
                  fontSize: 'var(--gcdms-text-sm)',
                  color: 'var(--gcdms-primary)',
                }}
                onClick={() => {
                  setResetError('');
                  setForgotOpen(true);
                }}
              >
                Forgot password?
              </button>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.99 }}
              className="btn btn-primary gcdms-btn gcdms-btn--lg w-100"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </motion.button>
          </form>

          <div
            className="mt-4 pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2"
            style={{
              fontSize: 'var(--gcdms-text-xs)',
              color: 'var(--gcdms-ink-secondary)',
            }}
          >
            <span>UI Demo · Sample credentials pre-filled</span>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none"
              style={{
                fontSize: 'var(--gcdms-text-xs)',
                color: 'var(--gcdms-danger)',
              }}
              onClick={() => {
                setUsername('invalid');
                setPassword('wrongpass');
                setAuthError(
                  'Invalid username or password. Check your credentials and try again.',
                );
              }}
            >
              Preview error state
            </button>
          </div>
        </motion.div>
      </main>

      {/* Forgot Password Modal */}
      <AnimatedModal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Your Password"
        subtitle="Enter your registered agency email to receive sample recovery instructions."
        size="sm"
        disableClose={resetSending}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setForgotOpen(false)}
              disabled={resetSending}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="forgot-password-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              disabled={resetSending}
            >
              {resetSending ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  />
                  <span>Sending...</span>
                </>
              ) : (
                'Send Recovery Link'
              )}
            </button>
          </>
        }
      >
        <form id="forgot-password-form" onSubmit={handleForgotSubmit} noValidate>
          <FormField
            id="reset-email"
            label="Registered Email Address"
            required
            error={resetError}
            className="mb-0"
          >
            <input
              id="reset-email"
              type="email"
              className={`form-control gcdms-control ${
                resetError ? 'is-invalid' : ''
              }`}
              placeholder="name@agency.demo"
              value={resetEmail}
              onChange={(e) => {
                setResetEmail(e.target.value);
                if (resetError) setResetError('');
              }}
            />
          </FormField>
        </form>
      </AnimatedModal>
    </div>
  );
}
