import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import DeliveryBoysPage from '../pages/DeliveryBoysPage';
import CylinderStockPage from '../pages/CylinderStockPage';
import DailyAllocationPage from '../pages/DailyAllocationPage';
import DayClosingPage from '../pages/DayClosingPage';
import TransactionsPage from '../pages/TransactionsPage';
import ReportsPage from '../pages/ReportsPage';
import AgenciesPage from '../pages/AgenciesPage';
import UsersPage from '../pages/UsersPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AdminLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/delivery-boys" element={<DeliveryBoysPage />} />
        <Route path="/cylinder-stock" element={<CylinderStockPage />} />
        <Route path="/daily-allocation" element={<DailyAllocationPage />} />
        <Route path="/day-closing" element={<DayClosingPage />} />
        <Route path="/agencies" element={<AgenciesPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
