import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function QuickActionCard({
  title,
  description,
  icon: Icon,
  onClick,
  accent = 'emerald',
}) {
  const accentStyles = {
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25 group-hover:bg-emerald-500/25',
    sky: 'bg-sky-500/15 text-sky-400 border-sky-500/25 group-hover:bg-sky-500/25',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/25 group-hover:bg-amber-500/25',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left rounded-2xl bg-[#151F32] border border-[#23314D] hover:border-emerald-500/40 p-5 shadow-panel transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-colors ${
            accentStyles[accent] || accentStyles.emerald
          }`}
        >
          {Icon && <Icon className="h-5 w-5" />}
        </div>
        <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
      {description && (
        <p className="mt-1 text-xs text-slate-400 leading-relaxed">{description}</p>
      )}
    </button>
  );
}
