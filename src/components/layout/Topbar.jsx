import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Building2,
  ChevronDown,
  ClipboardCheck,
  LogIn,
  LogOut,
  Menu,
  PackagePlus,
  Plus,
  Settings,
  Truck,
  User,
  UserCog,
  UserPlus,
} from 'lucide-react';
import SearchInput from '../common/SearchInput';
import Tooltip from '../common/Tooltip';
import { useToast } from '../../context/toastStore';

const SAMPLE_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: '4 Day Closings Pending Approval',
    meta: 'Delivery Boys awaiting reconciliation',
    time: '12m ago',
    to: '/day-closing',
  },
  {
    id: 'n-2',
    title: 'Low Stock Alert: 19 kg Commercial',
    meta: '28 full cylinders remaining (threshold: 40)',
    time: '45m ago',
    to: '/cylinder-stock',
  },
  {
    id: 'n-3',
    title: 'Daily Allocation Dispatched',
    meta: 'Challan #AL-2048 assigned to R. Sharma',
    time: '2h ago',
    to: '/daily-allocation',
  },
];

const QUICK_JUMP_ITEMS = [
  { label: 'Admin Dashboard', hint: 'KPIs & dispatch overview', to: '/' },
  {
    label: 'Delivery Boy Management',
    hint: 'Personnel, routes & vehicles',
    to: '/delivery-boys',
  },
  {
    label: 'Cylinder Stock Management',
    hint: 'Full, empty & defective SKUs',
    to: '/cylinder-stock',
  },
  {
    label: 'Daily Allocation',
    hint: 'Issue full cylinders to routes',
    to: '/daily-allocation',
  },
  {
    label: 'Day Closing Approval',
    hint: 'Reconcile returns & variance',
    to: '/day-closing',
  },
  {
    label: 'Cylinder Transactions',
    hint: 'Audit stock movement ledger',
    to: '/transactions',
  },
  {
    label: 'Reports & Analytics',
    hint: 'Daily summaries & exports',
    to: '/reports',
  },
];

const QUICK_ACTIONS = [
  {
    label: 'New Daily Allocation',
    hint: 'Issue full cylinders to route',
    icon: Truck,
    to: '/daily-allocation',
  },
  {
    label: 'Approve Day Closings',
    hint: '4 challans awaiting verification',
    icon: ClipboardCheck,
    to: '/day-closing',
  },
  {
    label: 'Receive Refilled Stock',
    hint: 'Update warehouse full cylinders',
    icon: PackagePlus,
    to: '/cylinder-stock',
  },
  {
    label: 'Add Delivery Boy',
    hint: 'Onboard driver & vehicle',
    icon: UserPlus,
    to: '/delivery-boys',
  },
  {
    label: 'Manage Agencies',
    hint: 'Create & inspect gas agencies',
    icon: Building2,
    to: '/agencies',
  },
  {
    label: 'Create Agency User',
    hint: 'Assign users to an agency',
    icon: UserCog,
    to: '/users',
  },
  {
    label: 'Login Screen Preview',
    hint: 'View operator sign-in page',
    icon: LogIn,
    to: '/login',
  },
];

export default function Topbar({
  pageTitle,
  onOpenMobileMenu,
  adminUser,
}) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [openMenu, setOpenMenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [unreadCount, setUnreadCount] = useState(SAMPLE_NOTIFICATIONS.length);
  const menusRef = useRef(null);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menusRef.current && !menusRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(event.target)
      ) {
        setSearchFocused(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setSearchFocused(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const quickMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return QUICK_JUMP_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    ).slice(0, 5);
  }, [searchQuery]);

  const toggleMenu = (name) => {
    setOpenMenu((current) => (current === name ? null : name));
  };

  const handleQuickJump = (to) => {
    setSearchQuery('');
    setSearchFocused(false);
    navigate(to);
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter' && quickMatches.length > 0) {
      event.preventDefault();
      handleQuickJump(quickMatches[0].to);
    }
  };

  const showQuickResults = searchFocused && searchQuery.trim().length > 0;

  return (
    <header className="gcdms-topbar">
      {/* Left: Mobile Trigger + Active Page Label */}
      <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
        <Tooltip content="Open navigation menu" placement="bottom">
          <button
            type="button"
            className="gcdms-icon-btn d-lg-none"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={19} />
          </button>
        </Tooltip>

        {/* <div className="min-w-0">
          <div
            className="fw-semibold text-truncate"
            style={{
              fontSize: 'var(--gcdms-text-md)',
              color: 'var(--gcdms-ink)',
            }}
          >
            {pageTitle}
          </div>
        </div> */}
      </div>

      {/* Right: Global Search, Quick Action, Shift Pill, Notifications, Profile */}
      <div
        className="d-flex align-items-center gap-2 gap-md-3"
        ref={menusRef}
      >
        {/* <div
          className="gcdms-topbar__search d-none d-md-block"
          ref={searchWrapRef}
        >
          <SearchInput
            ref={searchInputRef}
            size="sm"
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setSearchFocused(true);
            }}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Jump to module or route..."
            ariaLabel="Quick navigation search"
            shortcutHint="Ctrl K"
          />

          <AnimatePresence>
            {showQuickResults && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="gcdms-topbar__search-results"
                role="listbox"
              >
                {quickMatches.length === 0 ? (
                  <div className="px-2 py-2 small text-secondary">
                    No matching modules for &ldquo;{searchQuery.trim()}&rdquo;
                  </div>
                ) : (
                  quickMatches.map((item) => (
                    <button
                      key={item.to}
                      type="button"
                      role="option"
                      className="dropdown-item rounded-2 py-2 px-2 d-flex align-items-center justify-content-between gap-2 text-start"
                      onClick={() => handleQuickJump(item.to)}
                    >
                      <div className="min-w-0">
                        <div className="fw-semibold small text-truncate">
                          {item.label}
                        </div>
                        <div
                          className="text-secondary text-truncate"
                          style={{ fontSize: 'var(--gcdms-text-xs)' }}
                        >
                          {item.hint}
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className="text-secondary flex-shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div> */}

        <span className="gcdms-shift-pill d-none d-xl-inline-flex">
          <span className="gcdms-live-dot" aria-hidden="true" />
          <span>Shift Active · Depot #01</span>
        </span>

        {/* Quick Actions Dropdown */}
        <div className="position-relative d-none d-sm-block">
          <Tooltip content="Start a depot operation" placement="bottom">
            <button
              type="button"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              aria-expanded={openMenu === 'quick'}
              onClick={() => toggleMenu('quick')}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Quick Action</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          </Tooltip>

          <AnimatePresence>
            {openMenu === 'quick' && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="dropdown-menu dropdown-menu-end gcdms-dropdown-menu show"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 8px)',
                  width: '270px',
                }}
              >
                <div className="px-2 py-1 mb-1 border-bottom">
                  <span className="fw-bold small">Quick Depot Workflows</span>
                </div>
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      className="dropdown-item d-flex align-items-center gap-2 py-2 px-2 text-start"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate(action.to);
                      }}
                    >
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                        style={{
                          width: 30,
                          height: 30,
                          backgroundColor: 'var(--gcdms-primary-soft)',
                          color: 'var(--gcdms-primary)',
                        }}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0">
                        <div className="fw-semibold small text-truncate">
                          {action.label}
                        </div>
                        <div
                          className="text-secondary text-truncate"
                          style={{ fontSize: '0.72rem' }}
                        >
                          {action.hint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Dropdown */}
        <div className="position-relative">
          <Tooltip
            content={
              unreadCount > 0
                ? `${unreadCount} operational alerts`
                : 'Operational notifications'
            }
            placement="bottom"
          >
            <button
              type="button"
              className="gcdms-icon-btn"
              aria-label="Notifications"
              aria-expanded={openMenu === 'notifications'}
              onClick={() => toggleMenu('notifications')}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="gcdms-unread-dot" aria-hidden="true" />
              )}
            </button>
          </Tooltip>

          <AnimatePresence>
            {openMenu === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="dropdown-menu dropdown-menu-end gcdms-dropdown-menu show"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 8px)',
                  width: '325px',
                }}
              >
                <div className="d-flex align-items-center justify-content-between px-2 py-1 mb-1 border-bottom">
                  <span className="fw-bold small">Operational Alerts</span>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--gcdms-primary)',
                      }}
                      onClick={() => setUnreadCount(0)}
                    >
                      Mark all read
                    </button>
                  ) : (
                    <span className="gcdms-badge gcdms-badge--success">
                      All caught up
                    </span>
                  )}
                </div>
                {SAMPLE_NOTIFICATIONS.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="dropdown-item py-2 px-2 text-wrap"
                    onClick={() => {
                      setUnreadCount((c) => Math.max(0, c - 1));
                      setOpenMenu(null);
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <span className="fw-semibold small">{item.title}</span>
                      <span
                        className="text-secondary flex-shrink-0"
                        style={{ fontSize: '0.7rem' }}
                      >
                        {item.time}
                      </span>
                    </div>
                    <div
                      className="text-secondary"
                      style={{ fontSize: '0.77rem' }}
                    >
                      {item.meta}
                    </div>
                  </Link>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Admin Profile Dropdown */}
        <div className="position-relative">
          <Tooltip content="Account & depot preferences" placement="bottom">
            <button
              type="button"
              className="gcdms-profile-trigger"
              aria-expanded={openMenu === 'profile'}
              onClick={() => toggleMenu('profile')}
            >
              <span className="gcdms-avatar">{adminUser.initials}</span>
              <span className="d-none d-sm-flex flex-column text-start lh-sm">
                <span
                  className="fw-semibold"
                  style={{
                    fontSize: 'var(--gcdms-text-sm)',
                    color: 'var(--gcdms-ink)',
                  }}
                >
                  {adminUser.name}
                </span>
                <span
                  className="text-secondary"
                  style={{ fontSize: 'var(--gcdms-text-xs)' }}
                >
                  {adminUser.role}
                </span>
              </span>
              <ChevronDown
                size={15}
                className="text-secondary d-none d-sm-inline"
              />
            </button>
          </Tooltip>

          <AnimatePresence>
            {openMenu === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="dropdown-menu dropdown-menu-end gcdms-dropdown-menu show"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 8px)',
                  minWidth: '220px',
                }}
              >
                <div className="px-2 py-2 border-bottom mb-1">
                  <div className="fw-semibold small">{adminUser.name}</div>
                  <div
                    className="text-secondary"
                    style={{ fontSize: 'var(--gcdms-text-xs)' }}
                  >
                    {adminUser.email}
                  </div>
                </div>
                <button
                  type="button"
                  className="dropdown-item d-flex align-items-center gap-2 small py-2"
                  onClick={() => {
                    setOpenMenu(null);
                    showToast({
                      type: 'info',
                      title: 'Admin Profile',
                      message: `Signed in as ${adminUser.name} (${adminUser.role}).`,
                    });
                  }}
                >
                  <User size={15} />
                  <span>Admin Profile</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item d-flex align-items-center gap-2 small py-2"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/reports');
                  }}
                >
                  <Settings size={15} />
                  <span>Depot Reports & Setup</span>
                </button>
                <hr className="dropdown-divider my-1" />
                <button
                  type="button"
                  className="dropdown-item d-flex align-items-center gap-2 small py-2 text-danger"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/login');
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
