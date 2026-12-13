import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  ReceiptText,
} from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import LoadingSpinner from './LoadingSpinner';

const STATUS_BADGE = {
  COMPLETED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  SUCCESS: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  PENDING: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  FAILED: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
};

function getTransactionMeta(txn) {
  const typeUpper = (txn.type || '').toUpperCase();
  const directionUpper = (txn.direction || '').toUpperCase();

  const isCredit =
    directionUpper === 'CREDIT' ||
    (directionUpper !== 'DEBIT' && typeUpper === 'DEPOSIT');

  let Icon = ArrowLeftRight;
  if (isCredit) {
    Icon = ArrowDownLeft;
  } else if (typeUpper === 'WITHDRAWAL' || typeUpper === 'TRANSFER') {
    Icon = ArrowUpRight;
  }

  return { isCredit, Icon, typeUpper };
}

export default function TransactionTable({
  transactions = [],
  loading = false,
  emptyTitle = 'No transactions found',
  emptyDescription = 'Transactions recorded on your account will appear here.',
  compact = false,
}) {
  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center">
        <LoadingSpinner size="md" label="Loading transactions..." />
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-2">
        <div className="h-11 w-11 rounded-xl bg-[#0B1120] border border-[#23314D] flex items-center justify-center text-slate-400">
          <ReceiptText className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-white mt-1">{emptyTitle}</p>
        <p className="text-xs text-slate-400 max-w-sm">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#23314D] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <th className="py-3 px-4">Transaction</th>
            {!compact && <th className="py-3 px-4">Transaction ID</th>}
            <th className={`py-3 px-4 ${compact ? 'hidden md:table-cell' : ''}`}>Type</th>
            <th className={`py-3 px-4 ${compact ? 'hidden sm:table-cell' : ''}`}>Date &amp; Time</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#23314D]/70 text-sm">
          {transactions.map((txn) => {
            const { isCredit, Icon, typeUpper } = getTransactionMeta(txn);
            const statusUpper = (txn.status || 'COMPLETED').toUpperCase();
            const badgeClass =
              STATUS_BADGE[statusUpper] ||
              'bg-slate-700/40 text-slate-300 border-slate-600/40';

            return (
              <tr
                key={txn.id}
                className="hover:bg-[#1B273F]/60 transition-colors"
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                          : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate max-w-[150px] sm:max-w-[200px] xl:max-w-[260px]">
                        {txn.description || `${typeUpper} Transaction`}
                      </p>
                      <p className="text-xs text-slate-400 truncate max-w-[150px] sm:max-w-[200px]">
                        {txn.counterparty || txn.accountNumber || 'VAULT Ledger'}
                      </p>
                    </div>
                  </div>
                </td>

                {!compact && (
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-300 whitespace-nowrap">
                    {txn.id}
                  </td>
                )}

                <td className={`py-3.5 px-4 whitespace-nowrap ${compact ? 'hidden md:table-cell' : ''}`}>
                  <span className="text-xs font-medium text-slate-300">
                    {typeUpper || 'TRANSACTION'}
                  </span>
                </td>

                <td className={`py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap ${compact ? 'hidden sm:table-cell' : ''}`}>
                  {formatDateTime(txn.createdAt || txn.timestamp)}
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badgeClass}`}
                  >
                    {statusUpper}
                  </span>
                </td>

                <td
                  className={`py-3.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                    isCredit ? 'text-emerald-400' : 'text-slate-100'
                  }`}
                >
                  {isCredit ? '+' : '−'}
                  {formatCurrency(txn.amount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
