import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpFromLine,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import BalanceCard from '../components/BalanceCard';
import QuickActionCard from '../components/QuickActionCard';
import DashboardChart from '../components/DashboardChart';
import TransactionTable from '../components/TransactionTable';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { formatCurrency } from '../utils/formatters';

function buildMonthlySeriesFromTransactions(transactions) {
  if (!transactions.length) return [];
  const buckets = new Map();
  transactions.forEach((txn) => {
    const d = new Date(txn.createdAt || txn.timestamp);
    if (Number.isNaN(d.getTime())) return;
    const key = d.toLocaleString('en-US', { month: 'short' });
    const current = buckets.get(key) || { month: key, income: 0, expenditure: 0 };
    const isCredit =
      (txn.direction || '').toUpperCase() === 'CREDIT' ||
      ((txn.direction || '').toUpperCase() !== 'DEBIT' &&
        (txn.type || '').toUpperCase() === 'DEPOSIT');
    if (isCredit) {
      current.income += Number(txn.amount || 0);
    } else {
      current.expenditure += Number(txn.amount || 0);
    }
    buckets.set(key, current);
  });
  return Array.from(buckets.values());
}

export default function DashboardPage() {
  const {
    user,
    accounts,
    selectedAccount,
    setSelectedAccountId,
    totalBalance,
    loadingAccounts,
    accountLoadError,
    fetchAccounts,
    fetchTransactions,
  } = useAuth();
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [monthlyFlow, setMonthlyFlow] = useState([]);
  const [loadingTxns, setLoadingTxns] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = useCallback(async () => {
    setError('');
    setLoadingTxns(true);
    try {
      const accountList = await fetchAccounts();
      const res = await fetchTransactions({ limit: 25, accountList });
      const list = res.transactions || [];
      setTransactions(list);
      setMonthlyFlow(
        res.monthlyFlow || buildMonthlySeriesFromTransactions(list)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingTxns(false);
    }
  }, [fetchAccounts, fetchTransactions]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const summary = useMemo(() => {
    let totalInflow = 0;
    let totalOutflow = 0;
    transactions.forEach((txn) => {
      if ((txn.status || '').toUpperCase() === 'FAILED') return;
      const isCredit =
        (txn.direction || '').toUpperCase() === 'CREDIT' ||
        ((txn.direction || '').toUpperCase() !== 'DEBIT' &&
          (txn.type || '').toUpperCase() === 'DEPOSIT');
      if (isCredit) {
        totalInflow += Number(txn.amount || 0);
      } else {
        totalOutflow += Number(txn.amount || 0);
      }
    });

    return {
      totalInflow,
      totalOutflow,
      netFlow: totalInflow - totalOutflow,
      count: transactions.length,
    };
  }, [transactions]);

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions]
  );

  const firstName = (user?.fullName || 'Customer').split(' ')[0];

  if (loadingAccounts && !accounts.length) {
    return <LoadingSpinner size="lg" label="Loading your VAULT dashboard..." fullPage />;
  }

  if (!loadingAccounts && !accountLoadError && accounts.length === 0) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl bg-[#151F32] border border-[#23314D] p-8 sm:p-10 shadow-panel text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center"><Activity className="h-5 w-5" /></div>
        <h2 className="text-xl font-semibold text-white">Welcome to VAULT</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">Your customer profile is active, but you do not have a bank account yet. Open one to see balances and make deposits.</p>
        <Link to="/account" className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm">Create your first account</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Welcome back, {firstName}
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Here is an overview of your VAULT balances and recent ledger activity.
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboardData}
          disabled={loadingTxns}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#151F32] border border-[#23314D] hover:border-slate-600 text-xs font-medium text-slate-200 transition-colors disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingTxns ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboardData}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-medium text-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Top Grid: Balance Card + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <BalanceCard
            account={selectedAccount}
            totalBalance={totalBalance}
            accounts={accounts}
            onSelectAccount={setSelectedAccountId}
          />
        </div>

        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-4">
          <QuickActionCard
            title="Deposit Funds"
            description="Credit funds to your savings or current account"
            icon={ArrowDownToLine}
            accent="emerald"
            onClick={() => navigate('/deposit')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-4 sm:col-span-2 xl:col-span-1">
            <QuickActionCard
              title="Withdraw"
            description="Withdraw from an account you own"
              icon={ArrowUpFromLine}
              accent="amber"
              onClick={() => navigate('/withdraw')}
            />
            <QuickActionCard
              title="Transfer"
              description="Send money to an account"
              icon={ArrowLeftRight}
              accent="sky"
              onClick={() => navigate('/transfer')}
            />
          </div>
        </div>
      </div>

      {/* Chart + Account Activity Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8">
          <DashboardChart data={monthlyFlow} loading={loadingTxns} />
        </div>

        <div className="xl:col-span-4 rounded-2xl bg-[#151F32] border border-[#23314D] p-6 shadow-panel flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-white">
              Account Activity Summary
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Aggregated from available ledger records
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-[#0B1120] border border-[#23314D] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                  <ArrowDownLeft className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Inflow</p>
                  <p className="text-sm font-semibold text-white tabular-nums">
                    {formatCurrency(summary.totalInflow)}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-emerald-400">Credits</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B1120] border border-[#23314D] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Outflow</p>
                  <p className="text-sm font-semibold text-white tabular-nums">
                    {formatCurrency(summary.totalOutflow)}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-rose-400">Debits</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B1120] border border-[#23314D] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Net Cash Flow</p>
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      summary.netFlow >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {summary.netFlow >= 0 ? '+' : ''}
                    {formatCurrency(summary.netFlow)}
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-slate-400">
                {summary.count} txns
              </span>
            </div>
          </div>

          <Link
            to="/account"
            className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0B1120] hover:bg-slate-900 border border-[#23314D] text-xs font-medium text-slate-200 transition-colors"
          >
            <span>Manage Accounts</span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
          </Link>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl bg-[#151F32] border border-[#23314D] shadow-panel overflow-hidden">
        <div className="px-6 py-4 border-b border-[#23314D] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Transactions</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Latest activity across your accounts
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <TransactionTable
          transactions={recentTransactions}
          loading={loadingTxns}
          compact
        />
      </div>
    </div>
  );
}
