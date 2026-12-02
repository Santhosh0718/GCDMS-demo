import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import DeliveryBoysPage from '../pages/DeliveryBoysPage';
import DailyAllocationPage from '../pages/DailyAllocationPage';
import DayClosingPage from '../pages/DayClosingPage';
import TransactionsPage from '../pages/TransactionsPage';
import ReportsPage from '../pages/ReportsPage';
import AgenciesPage from '../pages/AgenciesPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AdminLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/delivery-boys" element={<DeliveryBoysPage />} />
          <Route
            path="/cylinder-stock"
            element={<Navigate to="/daily-allocation" replace />}
          />
          <Route path="/daily-allocation" element={<DailyAllocationPage />} />
          <Route path="/day-closing" element={<DayClosingPage />} />
          <Route path="/agencies" element={<AgenciesPage />} />
          <Route
            path="/users"
            element={<Navigate to="/delivery-boys?tab=users" replace />}
          />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
