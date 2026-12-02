import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  ClipboardCheck,
  Flame,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Truck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import Tooltip from '../common/Tooltip';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      {
        to: '/',
        label: 'Admin Dashboard',
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    label: 'Operations & Inventory',
    items: [
      {
        to: '/delivery-boys',
        label: 'Delivery Boys',
        icon: Users,
      },
      {
        to: '/cylinder-stock',
        label: 'Cylinder Stock',
        icon: Package,
      },
      {
        to: '/daily-allocation',
        label: 'Daily Allocation',
        icon: Truck,
      },
      {
        to: '/day-closing',
        label: 'Day Closing Approval',
        icon: ClipboardCheck,
        badgeKey: 'pendingClosings',
      },
    ],
  },
  {
    label: 'Agency & Access',
    items: [
      {
        to: '/agencies',
        label: 'Agency Management',
        icon: Building2,
      },
      {
        to: '/users',
        label: 'User Management',
        icon: UserCog,
      },
    ],
  },
  {
    label: 'Ledger & Analytics',
    items: [
      {
        to: '/transactions',
        label: 'Cylinder Transactions',
        icon: ArrowLeftRight,
      },
      {
        to: '/reports',
        label: 'Reports',
        icon: BarChart3,
      },
    ],
  },
];

function SidebarNavContent({
  collapsed,
  onNavigate,
  adminUser,
  badges,
  layoutGroupId,
}) {
  const location = useLocation();

  return (
    <LayoutGroup id={layoutGroupId}>
      <nav className="gcdms-sidebar__nav" aria-label="Main navigation">
        {NAV_SECTIONS.map((section) => (
          <div className="gcdms-nav-section" key={section.label}>
            {!collapsed && (
              <div className="gcdms-nav-section__label">{section.label}</div>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const badgeValue = item.badgeKey ? badges?.[item.badgeKey] : null;
              const isActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);

              const navLinkElement = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={`gcdms-nav-link ${isActive ? 'active' : ''}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="gcdmsSidebarActivePill"
                      className="gcdms-nav-active-bg"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="gcdms-nav-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={2} />
                  </span>
                  {!collapsed && (
                    <span className="text-truncate">{item.label}</span>
                  )}
                  {!collapsed && badgeValue ? (
                    <span className="gcdms-nav-badge tabular-nums">
                      {badgeValue}
                    </span>
                  ) : null}
                  {collapsed && badgeValue ? (
                    <span className="gcdms-nav-badge--dot" aria-hidden="true" />
                  ) : null}
                </NavLink>
              );

              return collapsed ? (
                <Tooltip
                  key={item.to}
                  content={
                    badgeValue ? `${item.label} (${badgeValue} pending)` : item.label
                  }
                  placement="right"
                  className="w-100"
                >
                  {navLinkElement}
                </Tooltip>
              ) : (
                navLinkElement
              );
            })}
          </div>
        ))}
      </nav>

      {!collapsed && badges?.pendingClosings && (
        <div className="gcdms-sidebar__promo">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span
              className="fw-bold"
              style={{ fontSize: '0.74rem', color: '#ffffff' }}
            >
              Shift Reconciliation
            </span>
            <span className="gcdms-badge gcdms-badge--lime">
              {badges.pendingClosings} Due
            </span>
          </div>
          <p
            className="mb-0"
            style={{
              fontSize: '0.73rem',
              color: 'rgba(255,255,255,0.78)',
              lineHeight: 1.4,
            }}
          >
            Review pending delivery boy returns before closing depot shift.
          </p>
        </div>
      )}

      <div className="gcdms-sidebar__footer">
        <div
          className="gcdms-rail-user"
          title={collapsed ? `${adminUser.name} (${adminUser.role})` : undefined}
        >
          <span className="gcdms-avatar gcdms-avatar--rail">
            {adminUser.initials}
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-white fw-semibold small text-truncate">
                {adminUser.name}
              </div>
              <div
                className="text-truncate"
                style={{ fontSize: '0.72rem', color: 'var(--gcdms-rail-muted)' }}
              >
                {adminUser.role}
              </div>
            </div>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  adminUser,
  pendingClosings = 4,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const badges = {
    pendingClosings: pendingClosings > 0 ? String(pendingClosings) : null,
  };

  return (
    <>
      {/* Desktop Sticky Sidebar Rail */}
      <motion.aside
        className="gcdms-sidebar d-none d-lg-flex"
        aria-label="Desktop sidebar"
        initial={false}
        animate={{ width: collapsed ? 80 : 266 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="gcdms-sidebar__brand">
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <span className="gcdms-brand-mark" aria-hidden="true">
              <Flame size={19} strokeWidth={2.2} />
            </span>
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.16 }}
                  className="gcdms-brand-text"
                >
                  <div className="gcdms-brand-title">GCDMS</div>
                  <div className="gcdms-brand-subtitle">Gas Ops Cloud</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Tooltip
            content={collapsed ? 'Expand navigation rail' : 'Collapse sidebar'}
            placement="right"
          >
            <button
              type="button"
              className="gcdms-sidebar__toggle"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen size={16} />
              ) : (
                <PanelLeftClose size={16} />
              )}
            </button>
          </Tooltip>
        </div>

        <SidebarNavContent
          collapsed={collapsed}
          onNavigate={undefined}
          adminUser={adminUser}
          badges={badges}
          layoutGroupId="desktop-sidebar-nav"
        />
      </motion.aside>

      {/* Mobile Animated Offcanvas Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="offcanvas-backdrop show d-lg-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ backgroundColor: '#072959' }}
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.div
              className="offcanvas offcanvas-start gcdms-offcanvas d-lg-none show"
              tabIndex="-1"
              id="gcdmsMobileSidebar"
              aria-labelledby="gcdmsMobileSidebarLabel"
              aria-modal="true"
              role="dialog"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{ visibility: 'visible' }}
            >
              <div
                className="offcanvas-header border-bottom"
                style={{ borderColor: 'var(--gcdms-rail-border)' }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span className="gcdms-brand-mark" aria-hidden="true">
                    <Flame size={19} strokeWidth={2.2} />
                  </span>
                  <div className="gcdms-brand-text" id="gcdmsMobileSidebarLabel">
                    <div className="gcdms-brand-title">GCDMS</div>
                    <div className="gcdms-brand-subtitle">Gas Ops Cloud</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="gcdms-sidebar__toggle"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="offcanvas-body p-0 d-flex flex-column">
                <SidebarNavContent
                  collapsed={false}
                  onNavigate={onCloseMobile}
                  adminUser={adminUser}
                  badges={badges}
                  layoutGroupId="mobile-sidebar-nav"
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
