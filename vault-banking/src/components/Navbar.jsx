import React from 'react';
import { Bell, Menu, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({
  title,
  user,
  onOpenMenu,
}) {
  const initials = (user?.fullName || 'V')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 bg-[#0B1120]/90 backdrop-blur border-b border-[#23314D] flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl bg-[#151F32] border border-[#23314D] text-slate-300 hover:text-white transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-white truncate">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/settings"
          aria-label="Notification preferences"
          className="p-2 rounded-xl bg-[#151F32] border border-[#23314D] text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
        >
          <Bell className="h-4 w-4" />
        </Link>

        <Link
          to="/settings"
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-[#151F32] border border-[#23314D] hover:border-slate-600 transition-colors"
        >
          <div className="h-7 w-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-center">
            {initials || <User className="h-3.5 w-3.5" />}
          </div>
          <div className="hidden md:block text-left leading-tight">
            <p className="text-xs font-semibold text-white truncate max-w-[140px]">
              {user?.fullName || 'VAULT Customer'}
            </p>
            <p className="text-[11px] text-slate-400 truncate max-w-[140px]">
              {user?.email || 'Account Holder'}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
