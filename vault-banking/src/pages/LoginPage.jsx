import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import VaultLogo from '../components/VaultLogo';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

export default function LoginPage() {
  const { isAuthenticated, login, apiBaseUrl } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await login({ email, password });
      showToast({
        type: 'success',
        title: 'Welcome to VAULT',
        message: 'Your account data was loaded from the banking API.',
      });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(error.message);
      showToast({ type: 'error', title: 'Sign In Failed', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-50 flex flex-col lg:flex-row">
      <div className="hidden lg:flex lg:w-[46%] bg-[#101829] border-r border-[#23314D] p-12 flex-col justify-between">
        <VaultLogo size="lg" showTagline />
        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-medium">
            <ShieldCheck className="h-3.5 w-3.5" /><span>Secure email sign in</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white leading-snug">Modern digital banking built for clarity, control, and security.</h1>
          <p className="text-sm text-slate-400 leading-relaxed">Sign in with the email address and password connected to your VAULT customer profile.</p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl bg-[#151F32] border border-[#23314D] p-4"><p className="text-xs text-slate-400">Authentication</p><p className="text-sm font-semibold text-white mt-1">Email + password</p></div>
            <div className="rounded-xl bg-[#151F32] border border-[#23314D] p-4"><p className="text-xs text-slate-400">API Target</p><p className="text-xs font-mono text-emerald-400 mt-1.5 truncate">{apiBaseUrl}</p></div>
          </div>
        </div>
        <p className="text-xs text-slate-500">VAULT Digital Banking Platform · Academic Java &amp; React Architecture</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden"><VaultLogo size="lg" showTagline /></div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Sign in to your account</h2>
            <p className="text-sm text-slate-400 mt-1.5">Use your email address and password to continue.</p>
          </div>

          {serverError && <div role="alert" className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-start gap-3"><AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" /><p className="text-xs text-rose-200 leading-relaxed">{serverError}</p></div>}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <FormInput id="email" name="email" label="Email address" type="email" value={email} onChange={(event) => { setEmail(event.target.value); if (errors.email) setErrors((previous) => ({ ...previous, email: '' })); }} placeholder="maya@example.com" autoComplete="email" error={errors.email} required />
            <FormInput id="password" name="password" label="Password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); if (errors.password) setErrors((previous) => ({ ...previous, password: '' })); }} placeholder="Your password" autoComplete="current-password" error={errors.password} allowToggleVisibility required />
            <div className="flex justify-end -mt-2"><Link to="/forgot-password" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">Forgot Password?</Link></div>

            <button type="submit" disabled={submitting} className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {submitting
                ? <><LoadingSpinner size="sm" /><span>Signing in...</span></>
                : <><Lock className="h-4 w-4" /><span>Sign In</span><ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <div className="text-center text-sm text-slate-400">
            New to VAULT? <Link to="/register" className="font-medium text-emerald-400 hover:text-emerald-300">Create Account</Link>
          </div>
          <div className="rounded-xl bg-[#151F32] border border-[#23314D] p-3 text-center text-[11px] text-slate-400">
            Your password is stored as a BCrypt hash. Banking requests require a signed access token.
          </div>
        </div>
      </div>
    </div>
  );
}
