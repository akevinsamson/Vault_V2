import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  icon: Icon,
  prefix,
  disabled = false,
  required = false,
  maxLength,
  inputMode,
  autoComplete,
  className = '',
  allowToggleVisibility = false,
}) {
  const [visible, setVisible] = useState(false);

  const isSecret = type === 'password' || allowToggleVisibility;
  const resolvedType = isSecret && visible ? 'text' : type;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id || name}
          className="block text-sm font-medium text-slate-200"
        >
          {label}
          {required && <span className="text-emerald-400 ml-1">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <Icon className="h-4 w-4 text-slate-400 absolute left-3.5 pointer-events-none" />
        )}
        {prefix && !Icon && (
          <span className="text-sm font-medium text-slate-400 absolute left-3.5 pointer-events-none">
            {prefix}
          </span>
        )}

        <input
          id={id || name}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          inputMode={inputMode}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl bg-[#0B1120] border text-sm text-white placeholder:text-slate-500 transition-colors duration-150 focus:outline-none focus:ring-2 ${
            Icon || prefix ? 'pl-10' : 'pl-3.5'
          } ${isSecret ? 'pr-10' : 'pr-3.5'} py-2.5 ${
            error
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-[#23314D] hover:border-slate-600 focus:border-emerald-500 focus:ring-emerald-500/20'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
        />

        {isSecret && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Hide value' : 'Show value'}
            className="absolute right-3 p-1 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p className="text-xs text-rose-400 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
}
