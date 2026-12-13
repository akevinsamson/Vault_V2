import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/deposit': 'Deposit Funds',
  '/withdraw': 'Withdraw Funds',
  '/transfer': 'Money Transfer',
  '/transactions': 'Transaction History',
  '/account': 'Accounts',
  '/settings': 'Profile & Settings',
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const title = PAGE_TITLES[location.pathname] || 'VAULT Banking';

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      title: 'Signed out',
      message: 'Your VAULT session has been closed.',
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-50 flex">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={title}
          user={user}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
