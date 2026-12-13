import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Transaction',
  subtitle = 'Please review the details carefully before proceeding.',
  details = [],
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  isLoading = false,
  notice,
}) {
  const isDanger = variant === 'danger';

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? undefined : onClose}
      title={title}
      subtitle={subtitle}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-[#0B1120] border border-[#23314D] hover:border-slate-600 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors inline-flex items-center gap-2 disabled:opacity-60 ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
            }`}
          >
            {isLoading && <LoadingSpinner size="sm" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0B1120] border border-[#23314D]">
          <div
            className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-rose-500/15 text-rose-400'
                : 'bg-emerald-500/15 text-emerald-400'
            }`}
          >
            {isDanger ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {notice ||
              'This action will be submitted to the VAULT transaction processor for verification.'}
          </p>
        </div>

        {details.length > 0 && (
          <dl className="divide-y divide-[#23314D] rounded-xl bg-[#0B1120] border border-[#23314D] px-4">
            {details.map((item) => (
              <div
                key={item.label}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <dt className="text-slate-400">{item.label}</dt>
                <dd
                  className={`font-medium text-right ${
                    item.highlight ? 'text-emerald-400 font-semibold tabular-nums' : 'text-white'
                  }`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Modal>
  );
}
