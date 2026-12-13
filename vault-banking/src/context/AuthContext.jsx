import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  API_BASE_URL,
  clearAuthSession,
  createBankAccount,
  depositFunds,
  getAccountBalance,
  getAccounts,
  getAuthSession,
  getTransactionHistory,
  registerUser,
  setAuthSession,
  startLogin,
  transferFunds,
  withdrawFunds,
} from '../services/api';

const AuthContext = createContext(null);
const PREFERENCES_KEY = 'vault_notification_prefs';

const DEFAULT_PREFERENCES = {
  transactionAlerts: true,
  securityAlerts: true,
  loginNotifications: true,
  monthlyStatements: false,
  marketingUpdates: false,
};

function readPreferences() {
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    return stored
      ? { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) }
      : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function mapAccount(account) {
  return {
    ...account,
    id: account.accountNumber,
    currency: 'INR',
  };
}

function mapTransaction(transaction) {
  const backendType = transaction.transactionType || '';
  const type = backendType.startsWith('TRANSFER')
    ? 'TRANSFER'
    : backendType === 'ACCOUNT_OPENING'
      ? 'DEPOSIT'
      : backendType;
  const isCredit = ['DEPOSIT', 'ACCOUNT_OPENING', 'TRANSFER_IN'].includes(backendType);
  const related = transaction.relatedAccountNumber;

  return {
    ...transaction,
    id: String(transaction.id),
    accountId: transaction.accountNumber,
    type,
    direction: isCredit ? 'CREDIT' : 'DEBIT',
    status: 'COMPLETED',
    description:
      backendType === 'ACCOUNT_OPENING'
        ? 'Account opening balance'
        : backendType === 'TRANSFER_IN'
          ? 'Transfer received'
          : backendType === 'TRANSFER_OUT'
            ? 'Transfer sent'
            : backendType.replaceAll('_', ' ').toLowerCase(),
    counterparty: related
      ? `${backendType === 'TRANSFER_IN' ? 'From' : 'To'} ${related}`
      : '',
    accountNumber: transaction.accountNumber,
    createdAt: transaction.timestamp,
  };
}

export function AuthProvider({ children }) {
  const savedSession = getAuthSession();
  const [user, setUser] = useState(savedSession?.customer || null);
  const [accounts, setAccounts] = useState([]);
  const accountsRef = useRef(accounts);
  accountsRef.current = accounts;
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [loadingAccounts, setLoadingAccounts] = useState(Boolean(savedSession?.accessToken));
  const [accountLoadError, setAccountLoadError] = useState('');
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const [preferences, setPreferences] = useState(readPreferences);

  const isAuthenticated = Boolean(user && savedSession?.accessToken);
  const selectedAccount = useMemo(
    () => accounts.find((account) => account.id === selectedAccountId)
      || accounts[0]
      || null,
    [accounts, selectedAccountId]
  );
  const totalBalance = useMemo(
    () => accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0),
    [accounts]
  );

  const fetchAccounts = useCallback(async () => {
    setLoadingAccounts(true);
    try {
      const list = (await getAccounts()).map(mapAccount);
      setAccounts(list);
      setSelectedAccountId((current) =>
        list.some((account) => account.id === current)
          ? current
          : list[0]?.id || null
      );
      setAccountLoadError('');
      setBackendUnavailable(false);
      return list;
    } catch (error) {
      setAccountLoadError(error.message);
      if (error.isBackendUnavailable) setBackendUnavailable(true);
      throw error;
    } finally {
      setLoadingAccounts(false);
    }
  }, []);

  const startAuthenticationSession = useCallback((authResponse) => {
    const session = {
      accessToken: authResponse.accessToken,
      customer: authResponse.customer,
    };
    setAuthSession(session);
    setUser(authResponse.customer);
    setAccounts([]);
    setSelectedAccountId(null);
    setLoadingAccounts(true);
    setAccountLoadError('');
    setBackendUnavailable(false);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const response = await startLogin(email.trim(), password);
    startAuthenticationSession(response);
    return response;
  }, [startAuthenticationSession]);

  const register = useCallback((formValues) => {
    return registerUser({
      fullName: formValues.fullName.trim(),
      email: formValues.email.trim(),
      password: formValues.password,
      confirmPassword: formValues.confirmPassword,
      phoneNumber: formValues.phoneNumber.trim(),
    });
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setAccounts([]);
    setSelectedAccountId(null);
    setAccountLoadError('');
    setBackendUnavailable(false);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('vault:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('vault:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (user?.email && getAuthSession()?.accessToken) {
      fetchAccounts().catch(() => {});
    }
  }, [user?.email, fetchAccounts]);

  const createAccount = useCallback(async ({ accountType, openingBalance }) => {
    const account = mapAccount(await createBankAccount(accountType, openingBalance));
    setAccounts((current) => [
      ...current.filter((item) => item.id !== account.id),
      account,
    ]);
    setSelectedAccountId(account.id);
    setAccountLoadError('');
    fetchAccounts().catch(() => {});
    return account;
  }, [fetchAccounts]);

  const fetchAccountDetails = useCallback(async (accountNumber) => {
    const balance = await getAccountBalance(accountNumber);
    const existing = accounts.find(
      (account) => account.accountNumber === accountNumber
    );
    return existing ? { ...existing, balance: balance.balance } : balance;
  }, [accounts]);

  const fetchTransactions = useCallback(async ({ accountId, accountList } = {}) => {
    const availableAccounts = accountList || accountsRef.current;
    const selectedAccounts = accountId && accountId !== 'ALL'
      ? availableAccounts.filter((account) => account.id === accountId)
      : availableAccounts;
    const histories = await Promise.all(
      selectedAccounts.map((account) => getTransactionHistory(account.accountNumber))
    );
    const transactions = histories.flatMap((history) => history.map(mapTransaction));
    transactions.sort(
      (left, right) => new Date(right.createdAt).getTime()
        - new Date(left.createdAt).getTime()
    );
    return { transactions };
  }, []);

  const submitDeposit = useCallback(async ({ accountId, amount }) => {
    const result = await depositFunds(accountId, amount);
    setAccounts((current) => current.map((account) =>
      account.id === accountId ? { ...account, ...mapAccount(result) } : account
    ));
    fetchAccounts().catch(() => {});
    return result;
  }, [fetchAccounts]);

  const submitWithdrawal = useCallback(async ({ accountId, amount }) => {
    const result = await withdrawFunds(accountId, amount);
    setAccounts((current) => current.map((account) =>
      account.id === accountId ? { ...account, ...mapAccount(result) } : account
    ));
    fetchAccounts().catch(() => {});
    return result;
  }, [fetchAccounts]);

  const submitTransfer = useCallback(async ({
    sourceAccountId,
    recipientAccountNumber,
    amount,
  }) => {
    const result = await transferFunds(
      sourceAccountId,
      recipientAccountNumber.replace(/\s+/g, ''),
      amount
    );
    fetchAccounts().catch(() => {});
    return result;
  }, [fetchAccounts]);

  const updatePreferences = useCallback((nextPreferences) => {
    setPreferences(nextPreferences);
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(nextPreferences));
  }, []);

  const value = {
    apiBaseUrl: API_BASE_URL,
    user,
    accounts,
    selectedAccount,
    selectedAccountId,
    setSelectedAccountId,
    totalBalance,
    isAuthenticated,
    backendUnavailable,
    loadingAccounts,
    accountLoadError,
    preferences,
    login,
    register,
    logout,
    createAccount,
    fetchAccounts,
    fetchAccountDetails,
    fetchTransactions,
    submitDeposit,
    submitWithdrawal,
    submitTransfer,
    updatePreferences,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
