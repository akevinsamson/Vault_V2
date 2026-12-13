import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeftRight, CheckCircle2, DollarSign, Hash } from 'lucide-react';
import FormInput from '../components/FormInput';
import ConfirmationDialog from '../components/ConfirmationDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { formatAccountNumber, formatCurrency, validateAccountNumberInput, validateAmount } from '../utils/formatters';

export default function TransferPage() {
  const { accounts, selectedAccount, submitTransfer, loadingAccounts, accountLoadError, fetchAccounts } = useAuth();
  const { showToast } = useToast();
  const [sourceAccountId, setSourceAccountId] = useState(selectedAccount?.id || '');
  const [recipientAccountNumber, setRecipientAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const sourceAccount = accounts.find((account) => account.id === sourceAccountId) || selectedAccount || accounts[0] || null;

  if (loadingAccounts && accounts.length === 0) {
    return <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-8 shadow-panel"><LoadingSpinner size="lg" label="Loading your accounts..." /></div>;
  }

  if (accounts.length === 0) {
    return <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-4">
      {accountLoadError ? <div className="flex items-start gap-3 text-rose-200"><AlertCircle className="h-5 w-5 text-rose-400 shrink-0" /><div><h2 className="font-semibold">Accounts could not be loaded</h2><p className="text-sm text-slate-400 mt-1">{accountLoadError}</p></div></div> : <div><h2 className="font-semibold text-white">No accounts yet</h2><p className="text-sm text-slate-400 mt-1">Open an account before sending a transfer.</p></div>}
      <div className="flex gap-3">{accountLoadError && <button type="button" onClick={() => fetchAccounts().catch(() => {})} className="px-4 py-2 rounded-xl bg-[#0B1120] border border-[#23314D] text-sm text-white">Retry</button>}<Link to="/account" className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-sm font-semibold">Create an account</Link></div>
    </div>;
  }

  const validate = () => {
    const next = {};
    if (!sourceAccount) next.sourceAccountId = 'Open or select a source account.';
    const recipientError = validateAccountNumberInput(recipientAccountNumber);
    if (recipientError) next.recipientAccountNumber = recipientError;
    else if (sourceAccount && recipientAccountNumber.replace(/\s/g, '').toUpperCase() === sourceAccount.accountNumber) next.recipientAccountNumber = 'Recipient account must differ from the source account.';
    const amountError = validateAmount(amount, { min: 0.01, label: 'Transfer amount' });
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
      const result = await submitTransfer({ sourceAccountId: sourceAccount.accountNumber, recipientAccountNumber, amount });
      setReceipt({ amount: Number(amount), recipientAccountNumber: recipientAccountNumber.replace(/\s/g, '').toUpperCase(), message: result.message });
      showToast({ type: 'success', title: 'Transfer Successful', message: `${formatCurrency(amount)} transferred.` });
      setRecipientAccountNumber('');
      setAmount('');
      setConfirmOpen(false);
    } catch (error) {
      showToast({ type: 'error', title: 'Transfer Failed', message: error.message });
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 sm:p-8 shadow-panel space-y-6">
        <div className="flex items-start justify-between gap-4"><div className="flex items-center gap-3.5"><div className="h-11 w-11 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center"><ArrowLeftRight className="h-5 w-5" /></div><div><h2 className="text-lg font-semibold text-white">Money Transfer</h2><p className="text-xs text-slate-400 mt-0.5">Transfer INR to another VAULT account using your signed-in session.</p></div></div>{sourceAccount && <div className="text-right hidden sm:block"><p className="text-[11px] uppercase tracking-wider text-slate-400">Available</p><p className="text-sm font-semibold text-emerald-400 tabular-nums mt-1">{formatCurrency(sourceAccount.balance)}</p></div>}</div>

        {receipt && <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-start gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /><div className="text-xs space-y-1"><p className="font-semibold text-emerald-200 text-sm">Transfer Completed</p><p className="text-slate-300">Sent {formatCurrency(receipt.amount)} to <span className="font-mono text-white">{formatAccountNumber(receipt.recipientAccountNumber)}</span>. {receipt.message}</p></div></div>}

        <form onSubmit={handleReview} className="space-y-5" noValidate>
          <div className="space-y-1.5"><label htmlFor="transfer-source" className="block text-sm font-medium text-slate-200">From Account <span className="text-emerald-400">*</span></label><select id="transfer-source" value={sourceAccount?.id || ''} onChange={(event) => setSourceAccountId(event.target.value)} disabled={!accounts.length} className="w-full rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 px-3.5 py-2.5 text-sm text-white">{!accounts.length ? <option value="">Select an account</option> : accounts.map((account) => <option key={account.id} value={account.id}>{account.accountType} - {formatAccountNumber(account.accountNumber)} ({formatCurrency(account.balance)})</option>)}</select>{errors.sourceAccountId && <p className="text-xs text-rose-400 font-medium">{errors.sourceAccountId}</p>}</div>
          <FormInput id="recipient-account" name="recipientAccountNumber" label="Recipient Account Number" value={recipientAccountNumber} onChange={(event) => { setRecipientAccountNumber(event.target.value.toUpperCase()); if (errors.recipientAccountNumber) setErrors((previous) => ({ ...previous, recipientAccountNumber: '' })); }} placeholder="VA123456789" icon={Hash} error={errors.recipientAccountNumber} helperText="Enter the full account number shown by the recipient." required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput id="transfer-amount" name="amount" label="Transfer Amount (INR)" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => { setAmount(event.target.value); if (errors.amount) setErrors((previous) => ({ ...previous, amount: '' })); }} placeholder="0.00" icon={DollarSign} error={errors.amount} required />
          </div>
          <div className="pt-2 flex justify-end"><button type="submit" disabled={!accounts.length} className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors disabled:opacity-50">Continue to Review</button></div>
        </form>
      </div>

      <ConfirmationDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleConfirm} isLoading={submitting} title="Confirm Money Transfer" subtitle="Verify the recipient account and transfer amount." confirmLabel="Send Transfer" notice="The backend checks account ownership and balance rules, then records both sides of the transfer atomically." details={[
        { label: 'From Account', value: sourceAccount ? `${sourceAccount.accountType} (${formatAccountNumber(sourceAccount.accountNumber)})` : '-'},
        { label: 'To Account', value: formatAccountNumber(recipientAccountNumber) },
        { label: 'Transfer Amount', value: formatCurrency(amount || 0), highlight: true },
      ]} />
    </div>
  );
}
