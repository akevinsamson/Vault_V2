import axios from 'axios';

/**
 * Configure this URL with VITE_API_BASE_URL in the frontend .env file.
 * Vault V2 uses port 8081 locally so it does not call another Vault version.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

const SESSION_KEY = 'vault_auth_session';

function readStoredSession() {
  try {
    return JSON.parse(window.sessionStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

let activeSession = typeof window === 'undefined' ? null : readStoredSession();

export function getAuthSession() {
  return activeSession;
}

export function setAuthSession(session) {
  activeSession = session;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // The active tab can still use the in-memory token if storage is disabled.
  }
}

export function clearAuthSession() {
  activeSession = null;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing else is needed when browser storage is unavailable.
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
  (config) => {
    const isAuthenticationRequest = config.url?.startsWith('/auth/');
    if (activeSession?.accessToken && !isAuthenticationRequest) {
      config.headers.Authorization = `Bearer ${activeSession.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isNetworkError =
      !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED';
    const status = error.response?.status || null;
    const isProtectedRequest =
      !error.config?.url?.startsWith('/auth/') &&
      error.config?.headers?.Authorization?.startsWith('Bearer ');

    if (status === 401 && isProtectedRequest) {
      clearAuthSession();
      window.dispatchEvent(new Event('vault:unauthorized'));
    }

    const message = isNetworkError
      ? `Unable to reach the VAULT V2 API at ${API_BASE_URL}. Check that its backend is running.`
      : error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'An unexpected server error occurred.';

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.isBackendUnavailable = isNetworkError;
    normalizedError.details = error.response?.data || null;
    return Promise.reject(normalizedError);
  }
);

export async function registerUser(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  return data;
}

export async function startLogin(email, password) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data;
}

export async function getAccounts() {
  const { data } = await apiClient.get('/accounts/my');
  return Array.isArray(data) ? data : [];
}

export async function createBankAccount(accountType, openingBalance) {
  const path = accountType === 'SAVINGS' ? '/accounts/savings' : '/accounts/current';
  const { data } = await apiClient.post(path, {
    openingBalance: Number(openingBalance),
  });
  return data;
}

export async function getAccountBalance(accountNumber) {
  const { data } = await apiClient.get(
    `/accounts/${encodeURIComponent(accountNumber)}/balance`
  );
  return data;
}

export async function depositFunds(accountNumber, amount) {
  const { data } = await apiClient.post(
    `/accounts/${encodeURIComponent(accountNumber)}/deposit`,
    { amount: Number(amount) }
  );
  return data;
}

export async function withdrawFunds(accountNumber, amount) {
  const { data } = await apiClient.post(
    `/accounts/${encodeURIComponent(accountNumber)}/withdraw`,
    { amount: Number(amount) }
  );
  return data;
}

export async function transferFunds(fromAccount, toAccount, amount) {
  const { data } = await apiClient.post('/transfer', {
    fromAccount,
    toAccount,
    amount: Number(amount),
  });
  return data;
}

export async function getTransactionHistory(accountNumber) {
  const { data } = await apiClient.get(
    `/accounts/${encodeURIComponent(accountNumber)}/transactions`
  );
  return Array.isArray(data) ? data : [];
}

export default apiClient;
