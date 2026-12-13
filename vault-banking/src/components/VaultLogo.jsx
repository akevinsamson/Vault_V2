import React from 'react';

export default function VaultLogo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8', icon: 'h-4 w-4', text: 'text-base' },
    md: { box: 'h-9 w-9', icon: 'h-5 w-5', text: 'text-lg' },
    lg: { box: 'h-11 w-11', icon: 'h-6 w-6', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${s.box} rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`${s.icon} text-emerald-400`}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2L4 5.5v6.2c0 5.1 3.4 9.6 8 10.8 4.6-1.2 8-5.7 8-10.8V5.5L12 2z" />
          <path d="M9 12l2.2 2.2L15.5 9.8" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`${s.text} font-bold tracking-tight text-white flex items-center gap-1.5`}>
          VAULT
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
        </div>
        {showTagline && (
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-medium">
            Digital Banking
          </p>
        )}
      </div>
    </div>
  );
}
