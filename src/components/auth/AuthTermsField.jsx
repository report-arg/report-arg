'use client';

import { AlertCircle } from 'lucide-react';

export default function AuthTermsField({ registration, error, onOpenTerms }) {
  return (
    <div className="pt-1">
      <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm text-fg-secondary">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-border-strong accent-primary cursor-pointer"
          {...registration}
        />
        <span>
          Acepto los{' '}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpenTerms();
            }}
            className="text-primary-fg hover:text-primary-hover font-semibold underline underline-offset-2 cursor-pointer"
          >
            términos y condiciones
          </button>{' '}
          <span className="text-danger font-bold">*</span>
        </span>
      </label>
      <div className="min-h-[18px] mt-1">
        {error && (
          <p className="text-xs font-medium text-danger flex items-center gap-1 leading-tight">
            <AlertCircle size={12} className="shrink-0" aria-hidden />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}

