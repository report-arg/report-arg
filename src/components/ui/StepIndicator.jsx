import Link from 'next/link';
import { Check } from 'lucide-react';

const STEPS = [
  { number: 1, label: 'Cuenta', href: '/auth' },
  { number: 2, label: 'Registro' },
  { number: 3, label: 'Verificación' },
];

export default function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-3 mb-8" aria-label="Progreso de registro">
      {STEPS.map((step, index) => {
        const isActive = currentStep === step.number;
        const isCompleted = currentStep > step.number;

        const content = (
          <>
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-xs'
                  : isCompleted
                    ? 'bg-success-solid text-white'
                    : 'bg-surface border border-border-strong text-fg-muted'
              }`}
            >
              {isCompleted ? <Check size={14} strokeWidth={2.5} aria-hidden /> : step.number}
            </span>
            <span>{step.label}</span>
          </>
        );

        const itemClass = `flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold transition-colors ${
          isActive
            ? 'text-primary-fg'
            : isCompleted
              ? 'text-success'
              : 'text-fg-muted'
        }`;

        return (
          <div key={step.number} className="flex items-center gap-1.5 sm:gap-3">
            {isCompleted && step.href ? (
              <Link
                href={step.href}
                title="Volver a elegir tipo de cuenta"
                className={`${itemClass} hover:text-primary-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md`}
              >
                {content}
              </Link>
            ) : (
              <div className={itemClass}>{content}</div>
            )}

            {index < STEPS.length - 1 && (
              <div
                className={`w-4 sm:w-10 h-0.5 rounded-full transition-colors ${
                  currentStep > step.number ? 'bg-success-solid' : 'bg-border-strong'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
