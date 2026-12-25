import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './layouts/AdminLayout';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { FamiliesPage } from './pages/FamiliesPage';
import { VillagesPage } from './pages/VillagesPage';
import { VerificationsPage } from './pages/VerificationsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { MessagesLogsPage } from './pages/MessagesLogsPage';

const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('sp_admin_token');
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <Protected>
              <AdminLayout />
            </Protected>
          }
        >
          <Route path="/" element={<OverviewPage />} />
          <Route path="/approvals" element={<ApprovalsPage />} />
          <Route path="/families" element={<FamiliesPage />} />
          <Route path="/villages" element={<VillagesPage />} />
          <Route path="/verifications" element={<VerificationsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/messages" element={<MessagesLogsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
