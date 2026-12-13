import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowDownToLine, CheckCircle2, DollarSign } from 'lucide-react';
import FormInput from '../components/FormInput';
import ConfirmationDialog from '../components/ConfirmationDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { formatAccountNumber, formatCurrency, validateAmount } from '../utils/formatters';

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

export default function DepositPage() {
  const {
    accounts,
    selectedAccount,
    submitDeposit,
    loadingAccounts,
    accountLoadError,
    fetchAccounts,
  } = useAuth();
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

  if (accountLoadError && accounts.length === 0) {
    return (
      <div role="alert" className="rounded-2xl bg-[#151F32] border border-rose-500/30 p-6 shadow-panel space-y-4">
        <div className="flex items-start gap-3 text-rose-200"><AlertCircle className="h-5 w-5 text-rose-400 shrink-0" /><div><h2 className="font-semibold">Accounts could not be loaded</h2><p className="text-sm text-slate-400 mt-1">{accountLoadError}</p></div></div>
        <button type="button" onClick={() => fetchAccounts().catch(() => {})} className="px-4 py-2 rounded-xl bg-[#0B1120] border border-[#23314D] text-sm font-medium text-white hover:border-emerald-500">Retry</button>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl bg-[#151F32] border border-[#23314D] p-8 sm:p-10 shadow-panel text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center"><ArrowDownToLine className="h-5 w-5" /></div>
        <h2 className="text-xl font-semibold text-white">No accounts yet</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">Open a Savings or Current account before making a deposit. Accounts you create will appear here automatically.</p>
        <Link to="/account" className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm">Create an account</Link>
      </div>
    );
  }

  const validate = () => {
    const next = {};
    if (!chosenAccount) next.accountId = 'Open or select an account first.';
    const amountError = validateAmount(amount, { min: 0.01, label: 'Deposit amount' });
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
      const result = await submitDeposit({ accountId: chosenAccount.accountNumber, amount });
      setReceipt({ amount: Number(amount), accountNumber: chosenAccount.accountNumber, balance: result.balance });
      showToast({ type: 'success', title: 'Deposit Successful', message: `${formatCurrency(amount)} deposited.` });
      setAmount('');
      setConfirmOpen(false);
    } catch (error) {
      showToast({ type: 'error', title: 'Deposit Failed', message: error.message });
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 sm:p-8 shadow-panel space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center"><ArrowDownToLine className="h-5 w-5" /></div>
          <div><h2 className="text-lg font-semibold text-white">Deposit Funds</h2><p className="text-xs text-slate-400 mt-0.5">Deposit INR into an account you own.</p></div>
        </div>

        {receipt && <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-start gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /><div className="text-xs space-y-1"><p className="font-semibold text-emerald-200 text-sm">Deposit Processed</p><p className="text-slate-300">Added {formatCurrency(receipt.amount)} to {formatAccountNumber(receipt.accountNumber)}. New balance: <strong className="text-white">{formatCurrency(receipt.balance)}</strong></p></div></div>}

        <form onSubmit={handleReview} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="deposit-account" className="block text-sm font-medium text-slate-200">Destination Account <span className="text-emerald-400">*</span></label>
            <select id="deposit-account" value={chosenAccount?.id || ''} onChange={(event) => setAccountId(event.target.value)} disabled={!accounts.length} className="w-full rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 px-3.5 py-2.5 text-sm text-white">
              {accounts.map((account) => <option key={account.id} value={account.id}>{account.accountType} - {formatAccountNumber(account.accountNumber)} ({formatCurrency(account.balance)})</option>)}
            </select>
            {errors.accountId && <p className="text-xs text-rose-400 font-medium">{errors.accountId}</p>}
          </div>

          <div className="space-y-2">
            <FormInput id="deposit-amount" name="amount" label="Deposit Amount (INR)" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => { setAmount(event.target.value); if (errors.amount) setErrors((previous) => ({ ...previous, amount: '' })); }} placeholder="0.00" icon={DollarSign} error={errors.amount} required />
            <div className="flex flex-wrap gap-2">{PRESET_AMOUNTS.map((preset) => <button key={preset} type="button" onClick={() => setAmount(String(preset))} className="px-3 py-1.5 rounded-lg bg-[#0B1120] hover:bg-[#1B273F] border border-[#23314D] text-xs font-medium text-slate-300 hover:text-emerald-400 transition-colors tabular-nums">+{formatCurrency(preset)}</button>)}</div>
          </div>
          <div className="pt-2 flex justify-end"><button type="submit" className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors">Review Deposit</button></div>
        </form>
      </div>

      <ConfirmationDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleConfirm} isLoading={submitting} title="Confirm Deposit" subtitle="Review the destination account and amount." confirmLabel="Confirm Deposit" notice="The backend validates the amount and records the deposit in transaction history." details={[
        { label: 'Account', value: chosenAccount ? `${chosenAccount.accountType} (${formatAccountNumber(chosenAccount.accountNumber)})` : '-'},
        { label: 'Current Balance', value: '-'},
        { label: 'Deposit Amount', value: formatCurrency(amount || 0), highlight: true },
      ]} />
    </div>
  );
}
