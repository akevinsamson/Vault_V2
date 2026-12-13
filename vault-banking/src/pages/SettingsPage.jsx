import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Server, UserCheck } from 'lucide-react';
import ConfirmationDialog from '../components/ConfirmationDialog';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

const PREFERENCE_ITEMS = [
  { key: 'transactionAlerts', title: 'Transaction Alerts', description: 'Local preference for transaction confirmations.' },
  { key: 'securityAlerts', title: 'Security Alerts', description: 'Local preference for security-related reminders.' },
  { key: 'loginNotifications', title: 'Sign-In Notifications', description: 'Local preference for sign-in reminders.' },
  { key: 'monthlyStatements', title: 'Monthly Statement Digest', description: 'Local preference for account summary reminders.' },
];

export default function SettingsPage() {
  const { user, apiBaseUrl, preferences, updatePreferences, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handleTogglePreference = (key) => {
    updatePreferences({ ...preferences, [key]: !preferences[key] });
    showToast({ type: 'success', title: 'Preference Saved', message: 'Saved in this browser only.', duration: 2500 });
  };

  const handleLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
    showToast({ type: 'info', title: 'Signed Out', message: 'Your in-memory banking session was cleared.' });
    navigate('/login');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-5">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center"><UserCheck className="h-5 w-5" /></div><div><h2 className="text-base font-semibold text-white">Profile Information</h2><p className="text-xs text-slate-400">Customer profile fields available from this backend</p></div></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#0B1120] border border-[#23314D]"><p className="text-xs text-slate-400">Full Name</p><p className="text-sm font-semibold text-white mt-1">{user?.fullName || '-'}</p></div>
          <div className="p-4 rounded-xl bg-[#0B1120] border border-[#23314D]"><p className="text-xs text-slate-400">Email</p><p className="text-sm font-semibold text-white mt-1">{user?.email || '-'}</p></div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-5">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400 flex items-center justify-center"><Bell className="h-5 w-5" /></div><div><h2 className="text-base font-semibold text-white">Interface Preferences</h2><p className="text-xs text-slate-400">These preferences are stored locally and are not sent to the backend.</p></div></div>
        <div className="divide-y divide-[#23314D] rounded-xl bg-[#0B1120] border border-[#23314D]">
          {PREFERENCE_ITEMS.map((item) => {
            const enabled = Boolean(preferences[item.key]);
            return <div key={item.key} className="p-4 flex items-center justify-between gap-4"><div><p className="text-sm font-medium text-white">{item.title}</p><p className="text-xs text-slate-400 mt-0.5">{item.description}</p></div><button type="button" role="switch" aria-checked={enabled} aria-label={item.title} onClick={() => handleTogglePreference(item.key)} className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-150 ${enabled ? 'bg-emerald-500 border-emerald-400' : 'bg-slate-800 border-[#23314D]'}`}><span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-150 ${enabled ? 'translate-x-5' : 'translate-x-0'}`} /></button></div>;
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-5">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 flex items-center justify-center"><Server className="h-5 w-5" /></div><div><h2 className="text-base font-semibold text-white">Backend Connection &amp; Session</h2><p className="text-xs text-slate-400">Protected API calls use a short-lived Bearer token.</p></div></div>
        <div className="p-4 rounded-xl bg-[#0B1120] border border-[#23314D] flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs text-slate-400">Configured API Base URL</p><p className="text-sm font-mono text-emerald-400 mt-0.5">{apiBaseUrl}</p></div><span className="px-3 py-1 rounded-full text-xs font-medium border bg-emerald-500/10 text-emerald-400 border-emerald-500/30">Session Authenticated</span></div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1"><p className="text-xs text-slate-400">Your token is stored for this browser tab and cleared when you sign out or it expires.</p><button type="button" onClick={() => setLogoutConfirmOpen(true)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-sm font-semibold text-rose-300 transition-colors"><LogOut className="h-4 w-4" />Sign Out</button></div>
      </div>

      <ConfirmationDialog isOpen={logoutConfirmOpen} onClose={() => setLogoutConfirmOpen(false)} onConfirm={handleLogout} variant="danger" title="Sign Out of VAULT" subtitle="Confirm that you want to end your current banking session." confirmLabel="Sign Out" notice="You will need to sign in again with your email, password, and email code." />
    </div>
  );
}
