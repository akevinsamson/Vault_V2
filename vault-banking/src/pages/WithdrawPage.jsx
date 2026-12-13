import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpFromLine, CheckCircle2, DollarSign, Wallet } from 'lucide-react';
import FormInput from '../components/FormInput';
import ConfirmationDialog from '../components/ConfirmationDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { formatAccountNumber, formatCurrency, validateAmount } from '../utils/formatters';

export default function WithdrawPage() {
  const { accounts, selectedAccount, submitWithdrawal, loadingAccounts, accountLoadError, fetchAccounts } = useAuth();
  const { showToast } = useToast();
  const [accountId, setAccountId] = useState(selectedAccount?.id || '');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const chosenAccount = accounts.find((account) => account.id === accountId) || selectedAccount || accounts[0] || null;

  if (loadingAccounts && accounts.length === 0) {
    return <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-8 shadow-panel"><LoadingSpinner size="lg" label="Loading your accounts..." /></div>;
  }

  if (accounts.length === 0) {
    return <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-4">
      {accountLoadError ? <div className="flex items-start gap-3 text-rose-200"><AlertCircle className="h-5 w-5 text-rose-400 shrink-0" /><div><h2 className="font-semibold">Accounts could not be loaded</h2><p className="text-sm text-slate-400 mt-1">{accountLoadError}</p></div></div> : <div><h2 className="font-semibold text-white">No accounts yet</h2><p className="text-sm text-slate-400 mt-1">Open a Savings or Current account before making a withdrawal.</p></div>}
      <div className="flex gap-3">{accountLoadError && <button type="button" onClick={() => fetchAccounts().catch(() => {})} className="px-4 py-2 rounded-xl bg-[#0B1120] border border-[#23314D] text-sm text-white">Retry</button>}<Link to="/account" className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-sm font-semibold">Create an account</Link></div>
    </div>;
  }

  const validate = () => {
    const next = {};
    if (!chosenAccount) next.accountId = 'Open or select an account first.';
    const amountError = validateAmount(amount, { min: 0.01, label: 'Withdrawal amount' });
    if (amountError) next.amount = amountError;
    else if (!/^\d+(\.\d{1,2})?$/.test(amount)) next.amount = 'Use no more than two decimal places.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleReview = (event) => {
    event.preventDefault();
    setReceipt(null);
    if (validate()) setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const result = await submitWithdrawal({ accountId: chosenAccount.accountNumber, amount });
      setReceipt({ amount: Number(amount), accountNumber: chosenAccount.accountNumber, balance: result.balance });
      showToast({ type: 'success', title: 'Withdrawal Successful', message: `${formatCurrency(amount)} withdrawn.` });
      setAmount('');
      setConfirmOpen(false);
    } catch (error) {
      showToast({ type: 'error', title: 'Withdrawal Failed', message: error.message });
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-5 shadow-panel flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5"><div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center"><Wallet className="h-5 w-5" /></div><div><p className="text-xs uppercase tracking-wider text-slate-400">Available Balance</p><p className="text-2xl font-bold text-white tabular-nums mt-0.5">{chosenAccount ? formatCurrency(chosenAccount.balance) : formatCurrency(0)}</p></div></div>
        {chosenAccount && <div className="text-right"><p className="text-xs text-slate-400">{chosenAccount.accountType} Account</p><p className="text-xs font-mono text-slate-200 mt-0.5">{formatAccountNumber(chosenAccount.accountNumber)}</p></div>}
      </div>

      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 sm:p-8 shadow-panel space-y-6">
        <div className="flex items-center gap-3.5"><div className="h-11 w-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center"><ArrowUpFromLine className="h-5 w-5" /></div><div><h2 className="text-lg font-semibold text-white">Withdraw Funds</h2><p className="text-xs text-slate-400 mt-0.5">The backend applies savings minimum and current-account overdraft rules.</p></div></div>
        {receipt && <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-start gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /><div className="text-xs space-y-1"><p className="font-semibold text-emerald-200 text-sm">Withdrawal Completed</p><p className="text-slate-300">Withdrew {formatCurrency(receipt.amount)} from {formatAccountNumber(receipt.accountNumber)}. New balance: <strong className="text-white">{formatCurrency(receipt.balance)}</strong></p></div></div>}
        <form onSubmit={handleReview} className="space-y-5" noValidate>
          <div className="space-y-1.5"><label htmlFor="withdraw-account" className="block text-sm font-medium text-slate-200">Source Account <span className="text-emerald-400">*</span></label><select id="withdraw-account" value={chosenAccount?.id || ''} onChange={(event) => setAccountId(event.target.value)} disabled={!accounts.length} className="w-full rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 px-3.5 py-2.5 text-sm text-white">{!accounts.length ? <option value="">Select an account</option> : accounts.map((account) => <option key={account.id} value={account.id}>{account.accountType} - {formatAccountNumber(account.accountNumber)} ({formatCurrency(account.balance)})</option>)}</select>{errors.accountId && <p className="text-xs text-rose-400 font-medium">{errors.accountId}</p>}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput id="withdraw-amount" name="amount" label="Withdrawal Amount (INR)" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => { setAmount(event.target.value); if (errors.amount) setErrors((previous) => ({ ...previous, amount: '' })); }} placeholder="0.00" icon={DollarSign} error={errors.amount} required />
          </div>
          <div className="pt-2 flex justify-end"><button type="submit" disabled={!accounts.length} className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors disabled:opacity-50">Review Withdrawal</button></div>
        </form>
      </div>

      <ConfirmationDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleConfirm} isLoading={submitting} title="Confirm Withdrawal" subtitle="Review the amount and account before authorizing." confirmLabel="Confirm Withdrawal" notice="Your signed-in session authorizes this request. The backend enforces the account balance rules." details={[
        { label: 'Source Account', value: chosenAccount ? `${chosenAccount.accountType} (${formatAccountNumber(chosenAccount.accountNumber)})` : '-'},
        { label: 'Available Balance', value: '-'},
        { label: 'Withdrawal Amount', value: formatCurrency(amount || 0), highlight: true },
      ]} />
    </div>
  );
}
