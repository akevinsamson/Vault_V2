import React, { useState } from 'react';
import { Check, Copy, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import {
  formatAccountNumber,
  formatCurrency,
  maskAccountNumber,
} from '../utils/formatters';

export default function BalanceCard({
  account,
  totalBalance,
  accounts = [],
  onSelectAccount,
}) {
  const [showNumber, setShowNumber] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeBalance = account ? account.balance : totalBalance;
  const currency = account?.currency || 'INR';

  const handleCopy = async () => {
    if (!account?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel flex flex-col justify-between gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {account ? `${account.accountType} Account Balance` : 'Total Portfolio Balance'}
            </span>
          </div>
          <div className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
            {formatCurrency(activeBalance, currency)}
          </div>
          {accounts.length > 1 && account && (
            <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
              Combined across {accounts.length} accounts:{' '}
              <span className="text-slate-200 font-medium">
                {formatCurrency(totalBalance, currency)}
              </span>
            </p>
          )}
        </div>

        {accounts.length > 1 && onSelectAccount && (
          <div className="flex items-center gap-1.5 bg-[#0B1120] p-1 rounded-xl border border-[#23314D]">
            {accounts.map((acc) => {
              const active = acc.id === account?.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onSelectAccount(acc.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {acc.accountType}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#23314D] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Account Number
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-sm font-medium text-slate-100 tracking-wide">
                {account
                  ? showNumber
                    ? formatAccountNumber(account.accountNumber)
                    : maskAccountNumber(account.accountNumber)
                  : '—'}
              </span>
              {account?.accountNumber && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowNumber((prev) => !prev)}
                    aria-label={showNumber ? 'Hide account number' : 'Reveal account number'}
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                  >
                    {showNumber ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy account number"
                    className="p-1 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-slate-800/70 transition-colors"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Account Type
            </p>
            <p className="mt-1 text-sm font-medium text-slate-100">
              {account?.accountType || '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-medium">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{account?.status || 'ACTIVE'}</span>
        </div>
      </div>
    </div>
  );
}
