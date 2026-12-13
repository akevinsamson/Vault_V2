import React from 'react';

export default function LoadingSpinner({ size = 'md', label = '', fullPage = false }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div
        className={`${sizes[size] || sizes.md} rounded-full border-slate-700 border-t-emerald-500 animate-spin`}
      />
      {label && <p className="text-sm text-slate-400 font-medium">{label}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[320px] w-full flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return spinner;
}
