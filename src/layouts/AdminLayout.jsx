import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

const ROUTE_META = {
  '/': {
    title: 'Admin Dashboard',
  },
  '/delivery-boys': {
    title: 'Delivery Boys & User Management',
  },
  '/daily-allocation': {
    title: 'Daily Allocation & Godown Stock',
  },
  '/day-closing': {
    title: 'Day Closing Approval',
  },
  '/transactions': {
    title: 'Cylinder Transactions',
  },
  '/reports': {
    title: 'Reports',
  },
  '/agencies': {
    title: 'Agency Management',
  },
};

const SAMPLE_ADMIN_USER = {
  name: 'Rajesh Kumar',
  role: 'Operations Admin',
  initials: 'RK',
  email: 'admin@gcdms.local',
};

const SIDEBAR_STORAGE_KEY = 'gcdms_sidebar_collapsed';

export default function AdminLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpenForPath, setMobileOpenForPath] = useState(null);
  const mobileOpen = mobileOpenForPath === location.pathname;
  const mainRef = useRef(null);

  const scrollWorkspaceToTop = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    mainRef.current?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    scrollWorkspaceToTop();
  }, [location.pathname, scrollWorkspaceToTop]);

  const routeMeta = useMemo(
    () =>
      ROUTE_META[location.pathname] || {
        title: 'Admin Console',
      },
    [location.pathname],
  );

  useEffect(() => {
    document.title = `${routeMeta.title} · GCDMS`;
  }, [routeMeta.title]);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  return (
    <div
      className={`gcdms-shell ${collapsed ? 'gcdms-shell--collapsed' : ''}`}
    >
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpenForPath(null)}
        adminUser={SAMPLE_ADMIN_USER}
        pendingClosings={4}
      />

      <div className="gcdms-workspace">
        <Topbar
          pageTitle={routeMeta.title}
          onOpenMobileMenu={() => setMobileOpenForPath(location.pathname)}
          adminUser={SAMPLE_ADMIN_USER}
        />

        <main className="gcdms-main" ref={mainRef}>
          <div className="gcdms-main__inner">
            <AnimatePresence mode="wait" onExitComplete={scrollWorkspaceToTop}>
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
