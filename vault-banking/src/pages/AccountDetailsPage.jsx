import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, CreditCard, DollarSign, ShieldCheck, User } from 'lucide-react';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { formatAccountNumber, formatCurrency, validateAmount } from '../utils/formatters';

export default function AccountDetailsPage() {
  const {
    user,
    accounts,
    selectedAccount,
    setSelectedAccountId,
    loadingAccounts,
    accountLoadError,
    fetchAccounts,
    fetchAccountDetails,
    createAccount,
  } = useAuth();
  const { showToast } = useToast();
  const [detailedAccount, setDetailedAccount] = useState(selectedAccount);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [copied, setCopied] = useState(false);
  const [accountType, setAccountType] = useState('SAVINGS');
  const [openingBalance, setOpeningBalance] = useState('1000');
  const [accountError, setAccountError] = useState('');
  const [creatingAccount, setCreatingAccount] = useState(false);

  useEffect(() => {
    if (!selectedAccount?.accountNumber) {
      setDetailedAccount(null);
      return undefined;
    }
    let active = true;
    setLoadingDetail(true);
    fetchAccountDetails(selectedAccount.accountNumber)
      .then((data) => { if (active) setDetailedAccount(data); })
      .catch(() => { if (active) setDetailedAccount(selectedAccount); })
      .finally(() => { if (active) setLoadingDetail(false); });
    return () => { active = false; };
  }, [selectedAccount, fetchAccountDetails]);

  const activeAccount = detailedAccount || selectedAccount;

  if (loadingAccounts && accounts.length === 0) {
    return <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-8 shadow-panel"><LoadingSpinner size="lg" label="Loading your accounts..." /></div>;
  }

  const handleCopy = async () => {
    if (!activeAccount?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(activeAccount.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast({ type: 'error', title: 'Copy Failed', message: 'Clipboard access is unavailable.' });
    }
  };

  const handleCreateAccount = async (event) => {
    event.preventDefault();
    setAccountError('');
    const amountError = validateAmount(openingBalance, { min: accountType === 'SAVINGS' ? 1000 : 0, label: 'Opening balance' });
    if (amountError && !(accountType === 'CURRENT' && Number(openingBalance) === 0)) {
      setAccountError(amountError);
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(openingBalance)) {
      setAccountError('Use no more than two decimal places.');
      return;
    }

    setCreatingAccount(true);
    try {
      const account = await createAccount({ accountType, openingBalance });
      setSelectedAccountId(account.id);
      setAccountType('SAVINGS');
      setOpeningBalance('1000');
      showToast({ type: 'success', title: 'Account Opened', message: `${account.accountType} account ${account.accountNumber} was created.` });
    } catch (error) {
      setAccountError(error.message);
    } finally {
      setCreatingAccount(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {accounts.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {accounts.map((account) => {
            const active = account.id === activeAccount?.id;
            return <button key={account.id} type="button" onClick={() => setSelectedAccountId(account.id)} className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${active ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' : 'bg-[#151F32] border-[#23314D] text-slate-300 hover:text-white'}`}>{account.accountType} - **** {String(account.accountNumber).slice(-4)}</button>;
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-5">
            <div className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center"><CreditCard className="h-5 w-5" /></div><div><h2 className="text-base font-semibold text-white">Account Information</h2><p className="text-xs text-slate-400">Details returned by the VAULT API</p></div></div>{loadingDetail && <LoadingSpinner size="sm" />}</div>
            {accountLoadError && accounts.length === 0 ? <div role="alert" className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 space-y-3"><div className="flex items-start gap-2 text-rose-200"><AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" /><p className="text-sm">Accounts could not be loaded: {accountLoadError}</p></div><button type="button" onClick={() => fetchAccounts().catch(() => {})} className="px-3 py-1.5 rounded-lg bg-[#0B1120] border border-[#23314D] text-xs font-medium text-white">Retry account listing</button></div> : activeAccount ? <dl className="divide-y divide-[#23314D] rounded-xl bg-[#0B1120] border border-[#23314D] px-4 text-sm">
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Account Number</dt><dd className="flex items-center gap-2 font-mono text-white"><span>{formatAccountNumber(activeAccount.accountNumber)}</span><button type="button" onClick={handleCopy} aria-label="Copy account number" className="p-1 text-slate-400 hover:text-emerald-400">{copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}</button></dd></div>
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Account Type</dt><dd className="font-medium text-white">{activeAccount.accountType}</dd></div>
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Current Balance</dt><dd className="font-semibold text-emerald-400 tabular-nums">{formatCurrency(activeAccount.balance)}</dd></div>
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Account Holder</dt><dd className="font-medium text-white">{activeAccount.holderName || user?.fullName || user?.email}</dd></div>
            </dl> : <div className="rounded-xl bg-[#0B1120] border border-[#23314D] p-5 text-sm text-slate-400">No account is open yet. Use the form to create your first account.</div>}
          </div>

          <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-5">
            <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400 flex items-center justify-center"><User className="h-5 w-5" /></div><div><h2 className="text-base font-semibold text-white">Customer Information</h2><p className="text-xs text-slate-400">Profile fields currently stored by the backend</p></div></div>
            <dl className="divide-y divide-[#23314D] rounded-xl bg-[#0B1120] border border-[#23314D] px-4 text-sm">
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Full Name</dt><dd className="font-medium text-white">{user?.fullName || '-'}</dd></div>
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Email</dt><dd className="text-slate-200">{user?.email || '-'}</dd></div>
              <div className="py-3.5 flex items-center justify-between gap-4"><dt className="text-slate-400">Phone</dt><dd className="text-slate-200">{user?.phoneNumber || '-'}</dd></div>
            </dl>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel space-y-5">
            <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 flex items-center justify-center"><DollarSign className="h-5 w-5" /></div><div><h2 className="text-base font-semibold text-white">Open Another Account</h2><p className="text-xs text-slate-400">Savings minimum INR 1,000; current accounts may start at zero.</p></div></div>
            <form onSubmit={handleCreateAccount} className="space-y-4" noValidate>
              <div className="space-y-1.5"><label htmlFor="new-account-type" className="block text-sm font-medium text-slate-200">Account Type</label><select id="new-account-type" value={accountType} onChange={(event) => setAccountType(event.target.value)} className="w-full rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none px-3.5 py-2.5 text-sm text-white"><option value="SAVINGS">Savings</option><option value="CURRENT">Current</option></select></div>
              <FormInput id="opening-balance" name="openingBalance" label="Opening Balance (INR)" type="number" min={accountType === 'SAVINGS' ? '1000' : '0'} step="0.01" value={openingBalance} onChange={(event) => setOpeningBalance(event.target.value)} icon={DollarSign} error={accountError} helperText={accountType === 'SAVINGS' ? 'At least INR 1,000.00' : 'May start at INR 0.00'} required />
              <button type="submit" disabled={creatingAccount} className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60">{creatingAccount ? <><LoadingSpinner size="sm" /><span>Opening Account...</span></> : <><ShieldCheck className="h-4 w-4" /><span>Open Account</span></>}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
