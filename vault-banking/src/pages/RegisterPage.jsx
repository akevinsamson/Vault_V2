import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, User } from 'lucide-react';
import VaultLogo from '../components/VaultLogo';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: '' }));
  };

  const validateRegistration = () => {
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8 || form.password.length > 72) next.password = 'Use a password between 8 and 72 characters.';
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.';
    if (!/^[+0-9][0-9 ()-]{6,22}$/.test(form.phoneNumber.trim())) next.phoneNumber = 'Enter a valid phone number.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validateRegistration()) return;

    setSubmitting(true);
    try {
      await register(form);
      showToast({ type: 'success', title: 'Account created', message: 'You can now sign in with your email and password.' });
      navigate('/login', { replace: true, state: { registeredEmail: form.email.trim() } });
    } catch (error) {
      setServerError(error.message);
      showToast({ type: 'error', title: 'Registration Failed', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-50 flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <VaultLogo size="md" showTagline />
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"><ArrowLeft className="h-4 w-4" />Back to Sign In</Link>
        </div>
        <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 sm:p-8 shadow-panel space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Create your VAULT account</h1>
            <p className="text-sm text-slate-400 mt-1">Create a secure customer profile, then sign in to manage your bank accounts.</p>
          </div>

          {serverError && <div role="alert" className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-start gap-3"><AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" /><p className="text-xs text-rose-200 leading-relaxed">{serverError}</p></div>}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormInput id="fullName" name="fullName" label="Full name" value={form.fullName} onChange={(event) => updateField('fullName', event.target.value)} placeholder="Maya Rao" icon={User} error={errors.fullName} autoComplete="name" required />
              <FormInput id="phoneNumber" name="phoneNumber" label="Phone number" type="tel" value={form.phoneNumber} onChange={(event) => updateField('phoneNumber', event.target.value)} placeholder="+1 555 123 4567" autoComplete="tel" error={errors.phoneNumber} required />
            </div>
            <FormInput id="email" name="email" label="Email address" type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} placeholder="maya@example.com" icon={Mail} autoComplete="email" error={errors.email} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormInput id="password" name="password" label="Password" type="password" value={form.password} onChange={(event) => updateField('password', event.target.value)} placeholder="At least 8 characters" autoComplete="new-password" error={errors.password} helperText="Use 8 to 72 characters." allowToggleVisibility required />
              <FormInput id="confirmPassword" name="confirmPassword" label="Confirm password" type="password" value={form.confirmPassword} onChange={(event) => updateField('confirmPassword', event.target.value)} placeholder="Enter password again" autoComplete="new-password" error={errors.confirmPassword} allowToggleVisibility required />
            </div>

            <button type="submit" disabled={submitting} className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {submitting
                ? <><LoadingSpinner size="sm" /><span>Creating account...</span></>
                : <><CheckCircle2 className="h-4 w-4" /><span>Create account</span></>}
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-500">Passwords are hashed by the backend using BCrypt. Email verification is not enabled in this version.</p>
        </div>
      </div>
    </div>
  );
}
