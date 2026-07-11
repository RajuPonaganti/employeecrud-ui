import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import EmployeesPage from './components/EmployeesPage';
import DepartmentsPage from './components/DepartmentsPage';
import DesignationsPage from './components/DesignationsPage';
import RolesPage from './components/RolesPage';
import FeaturesPage from './components/FeaturesPage';
import ReportsPage from './components/ReportsPage';
import { authApi } from './api/auth';
import { setLogoutCallback } from './api/client';

function PlaceholderPage({ title }) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3"  y="3"  width="7" height="7" rx="1" strokeWidth="2"/>
            <rect x="14" y="3"  width="7" height="7" rx="1" strokeWidth="2"/>
            <rect x="3"  y="14" width="7" height="7" rx="1" strokeWidth="2"/>
            <rect x="14" y="14" width="7" height="7" rx="1" strokeWidth="2"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
        <p className="text-sm text-gray-400 mt-1">This page is under construction</p>
      </div>
    </div>
  );
}

export default function App() {
  const [user,         setUser]         = useState(() => authApi.getStoredUser());
  const [activeNav,    setActiveNav]    = useState('Dashboard');
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [collapsed,    setCollapsed]    = useState(false);

  // Register auto-logout callback (triggered by 401 in API client)
  useEffect(() => {
    setLogoutCallback(() => {
      setUser(null);
      setActiveNav('Dashboard');
      setSidebarOpen(false);
    });
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setActiveNav('Dashboard');
  };

  const handleLogout = async () => {
    await authApi.logout();
    setUser(null);
    setActiveNav('Dashboard');
    setSidebarOpen(false);
    setCollapsed(false);
  };

  const handleMenuToggle = () => {
    if (window.innerWidth < 1024) setSidebarOpen(v => !v);
    else setCollapsed(v => !v);
  };

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const renderPage = () => {
    switch (activeNav) {
      case 'Dashboard':    return <DashboardPage />;
      case 'Employees':    return <EmployeesPage />;
      case 'Departments':  return <DepartmentsPage />;
      case 'Designations': return <DesignationsPage />;
      case 'Roles':        return <RolesPage />;
      case 'Features':     return <FeaturesPage />;
      case 'Reports':      return <ReportsPage />;
      default:             return <PlaceholderPage title={activeNav} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        onLogout={handleLogout}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onMenuToggle={handleMenuToggle} user={user} onLogout={handleLogout} />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
