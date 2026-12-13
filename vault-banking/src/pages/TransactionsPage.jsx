import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Search,
} from 'lucide-react';
import TransactionTable from '../components/TransactionTable';
import useAuth from '../hooks/useAuth';

const PAGE_SIZE = 6;

export default function TransactionsPage() {
  const { accounts, fetchTransactions } = useAuth();

  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [accountFilter, setAccountFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const loadHistory = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetchTransactions();
      setAllTransactions(res.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchTransactions]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((txn) => {
      if (typeFilter !== 'ALL' && (txn.type || '').toUpperCase() !== typeFilter) {
        return false;
      }
      if (
        statusFilter !== 'ALL' &&
        (txn.status || '').toUpperCase() !== statusFilter
      ) {
        return false;
      }
      if (accountFilter !== 'ALL' && txn.accountId !== accountFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const haystack = [
          txn.id,
          txn.description,
          txn.counterparty,
          txn.type,
          txn.accountNumber,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allTransactions, typeFilter, statusFilter, accountFilter, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / PAGE_SIZE)
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, statusFilter, accountFilter]);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTransactions.slice(start, start + PAGE_SIZE);
  }, [filteredTransactions, currentPage]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('ALL');
    setStatusFilter('ALL');
    setAccountFilter('ALL');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] p-5 shadow-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Filter className="h-4 w-4 text-emerald-400" />
            <span>Search &amp; Filter Ledger</span>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, note, counterparty..."
              aria-label="Search transactions"
              className="w-full rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 pl-10 pr-3.5 py-2 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by transaction type"
            className="rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none px-3.5 py-2 text-sm text-white"
          >
            <option value="ALL">All Types</option>
            <option value="DEPOSIT">Deposit</option>
            <option value="WITHDRAWAL">Withdrawal</option>
            <option value="TRANSFER">Transfer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none px-3.5 py-2 text-sm text-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            aria-label="Filter by account"
            className="rounded-xl bg-[#0B1120] border border-[#23314D] focus:border-emerald-500 focus:outline-none px-3.5 py-2 text-sm text-white"
          >
            <option value="ALL">All Accounts</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.accountType} (•••• {String(acc.accountNumber).slice(-4)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadHistory}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-xs font-medium text-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table Card */}
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] shadow-panel overflow-hidden">
        <div className="px-6 py-4 border-b border-[#23314D] flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Ledger Entries</h2>
          <span className="text-xs text-slate-400 tabular-nums">
            {filteredTransactions.length}{' '}
            {filteredTransactions.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        <TransactionTable
          transactions={paginatedTransactions}
          loading={loading}
          emptyTitle="No matching transactions"
          emptyDescription="Try clearing your search query or adjusting the type and status filters."
        />

        {/* Pagination */}
        {!loading && filteredTransactions.length > 0 && (
          <div className="px-6 py-4 border-t border-[#23314D] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <span>
              Page <strong className="text-white">{currentPage}</strong> of{' '}
              <strong className="text-white">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1120] border border-[#23314D] text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1120] border border-[#23314D] text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
