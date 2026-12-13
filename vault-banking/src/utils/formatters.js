/**
 * Currency formatting and client-side checks for the VAULT frontend.
 * The backend remains responsible for authoritative business-rule validation.
 */
export function formatCurrency(amount, currency = 'INR') {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return 'INR 0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatDateTime(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

export function formatDate(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', { month: 'short', day: '2-digit', year: 'numeric' }).format(date);
}

export function maskAccountNumber(accountNumber, visibleDigits = 4) {
  if (!accountNumber) return '**** ****';
  const str = String(accountNumber).replace(/\s+/g, '');
  if (str.length <= visibleDigits) return str;
  return `**** **** ${str.slice(-visibleDigits)}`;
}

export function formatAccountNumber(accountNumber) {
  if (!accountNumber) return '-';
  return String(accountNumber).replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();
}

export function validateAmount(amount, { min = 0.01, max = null, label = 'Amount' } = {}) {
  if (amount === '' || amount === null || amount === undefined) return `${label} is required.`;
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) return `${label} must be greater than zero.`;
  if (numeric < min) return `${label} must be at least ${formatCurrency(min)}.`;
  if (max !== null && numeric > max) return `${label} exceeds available balance of ${formatCurrency(max)}.`;
  return '';
}

export function validateAccountNumberInput(value) {
  const cleaned = String(value || '').replace(/\s+/g, '').toUpperCase();
  if (!/^VA\d{9}$/.test(cleaned)) return 'Enter a valid account number in the format VA123456789.';
  return '';
}
