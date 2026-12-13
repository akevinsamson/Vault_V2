import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import VaultLogo from '../components/VaultLogo';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-50 flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between gap-4">
          <VaultLogo size="md" showTagline />
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"><ArrowLeft className="h-4 w-4" />Back to Sign In</Link>
        </div>
        <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 sm:p-8 shadow-panel space-y-5">
          <div className="h-11 w-11 rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Password recovery</h1>
            <p className="text-sm text-slate-400 mt-1.5">Password recovery is not available yet. If you cannot sign in, contact your VAULT administrator.</p>
          </div>
          <Link to="/login" className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-600">Return to Sign In</Link>
        </div>
      </div>
    </div>
  );
}
