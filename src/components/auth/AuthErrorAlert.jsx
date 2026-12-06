'use client';

import { AlertCircle } from 'lucide-react';

export default function AuthErrorAlert({ message, children, className = '' }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium space-y-2 ${className}`.trim()}
    >
      <div className="flex items-start gap-2">
        <AlertCircle size={15} className="shrink-0 mt-0.5" aria-hidden />
        <span>{message}</span>
      </div>
      {children}
    </div>
  );
}

