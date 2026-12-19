
import React, { useCallback, useEffect, useState } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';

// Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Accounts from './pages/Accounts';
import Medicines from './pages/Medicines';
import Suppliers from './pages/Suppliers';
import Batches from './pages/Batches';
import Departments from './pages/Departments';
import ImportSlips from './pages/ImportSlips';
import ExportSlips from './pages/ExportSlips';
import TerminationSlips from './pages/TerminationSlips';
import Contracts from './pages/Contracts';
import Roles from './pages/Roles';
import RolePermissions from './pages/RolePermissions';
import AccountRoles from './pages/AccountRoles';
import ChangePassword from './pages/ChangePassword';
import {
  clearStoredSession,
  getAccessTokenExpiry,
  hasValidAccessToken,
} from './authUtils';

import './App.css';

// ======================================
// MAIN LAYOUT
// ======================================

function MainLayout({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Page titles
  const pageTitles = {
    '/dashboard': 'Dashboard',
    '/employees': 'Quản lý nhân viên',
    '/accounts': 'Quản lý tài khoản',
    '/medicines': 'Quản lý thuốc',
    '/suppliers': 'Quản lý nhà cung cấp',
    '/batches': 'Quản lý lô thuốc',
    '/departments': 'Quản lý khoa / phòng',
    '/import-slips': 'Quản lý phiếu nhập',
    '/export-slips': 'Quản lý phiếu xuất',
    '/termination-slips': 'Quản lý phiếu hủy',
    '/contracts': 'Quản lý hợp đồng',
    '/roles': 'Quản lý vai trò',
    '/role-permissions': 'Quản lý quyền vai trò',
    '/account-roles': 'Gán vai trò tài khoản',
  };

  const title = pageTitles[location.pathname] || 'Dashboard';

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <Sidebar
        currentPath={location.pathname}
        onNavigate={navigate}
        onLogout={onLogout}
      />

      {/* Main content */}
      <main className="main-content">

        <Header title={title} onNavigate={navigate} />

        <div className="page-content">

          <Routes>

            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/employees" element={<Employees />} />

            <Route path="/accounts" element={<Accounts />} />

            <Route path="/medicines" element={<Medicines />} />

            <Route path="/suppliers" element={<Suppliers />} />

            <Route path="/batches" element={<Batches />} />

            <Route path="/departments" element={<Departments />} />

            <Route path="/import-slips" element={<ImportSlips />} />

            <Route path="/export-slips" element={<ExportSlips />} />

            <Route path="/termination-slips" element={<TerminationSlips />} />

            <Route
              path="/slip-details"
              element={<Navigate to="/import-slips" replace />}
            />

            <Route path="/contracts" element={<Contracts />} />
            <Route path="/roles" element={<Roles />} />
            <Route path="/role-permissions" element={<RolePermissions />} />
            <Route path="/account-roles" element={<AccountRoles />} />
            <Route path="/change-password" element={<ChangePassword />} />

            {/* Unimplemented pages */}
            <Route
              path="*"
              element={
                <div className="coming-soon">
                  {/* <h2>{title}</h2> */}
                  <p>
                    Chức năng này sẽ được xây dựng
                    ở phần tiếp theo.
                  </p>
                </div>
              }
            />

          </Routes>

        </div>
      </main>
    </div>
  );
}

// ======================================
// APP CONTENT
// ======================================

function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const token = localStorage.getItem('access_token');
    const valid = hasValidAccessToken(token);
    if (!valid) clearStoredSession();
    return valid;
  });

  const navigate = useNavigate();

  // Handle successful login
  const handleLogin = () => {
    setIsLoggedIn(true);
    navigate('/dashboard', { replace: true });
  };

  // Handle logout
  const handleLogout = useCallback(() => {
    clearStoredSession();
    setIsLoggedIn(false);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;

    const verifySession = () => {
      const token = localStorage.getItem('access_token');
      if (!hasValidAccessToken(token)) {
        handleLogout();
      }
    };

    const verifyWhenVisible = () => {
      if (document.visibilityState === 'visible') verifySession();
    };

    let expiryTimer;
    const scheduleExpiryCheck = () => {
      const expiry = getAccessTokenExpiry(localStorage.getItem('access_token'));
      if (expiry === null) {
        verifySession();
        return;
      }

      const delay = Math.min(Math.max(expiry - Date.now(), 0), 2147483647);
      expiryTimer = window.setTimeout(() => {
        verifySession();
        if (hasValidAccessToken(localStorage.getItem('access_token'))) {
          scheduleExpiryCheck();
        }
      }, delay);
    };
    scheduleExpiryCheck();

    window.addEventListener('pageshow', verifySession);
    document.addEventListener('visibilitychange', verifyWhenVisible);

    return () => {
      window.removeEventListener('pageshow', verifySession);
      document.removeEventListener('visibilitychange', verifyWhenVisible);
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
    };
  }, [handleLogout, isLoggedIn]);

  return (
    <Routes>

      {/* Login page */}
      <Route
        path="/login"
        element={
          isLoggedIn
            ? <Navigate to="/dashboard" replace />
            : <Login onLogin={handleLogin} />
        }
      />

      {/* Protected application pages */}
      <Route
        path="/*"
        element={
          isLoggedIn
            ? <MainLayout onLogout={handleLogout} />
            : <Navigate to="/login" replace />
        }
      />

    </Routes>
  );
}

// ======================================
// APP
// ======================================

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
