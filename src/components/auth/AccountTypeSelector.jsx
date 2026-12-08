'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, MotionConfig } from 'motion/react';
import { User, Building2, ArrowRight, Check } from 'lucide-react';
import Button from '@/components/ui/Button';
import StepIndicator from '@/components/ui/StepIndicator';
import PublicNavbar from '@/components/layout/PublicNavbar';

const EASE = [0.22, 1, 0.36, 1];

const ACCOUNT_TYPES = [
  {
    id: 'citizen',
    href: '/register/citizen',
    label: 'Ciudadano',
    description:
      'Accedé a servicios de tu localidad, realizá reportes y mantenete informado sobre tu barrio.',
    Icon: User,
  },
  {
    id: 'institution',
    href: '/register/institution',
    label: 'Institución',
    description:
      'Gestioná reclamos ciudadanos y comunicados oficiales para tu municipio, ONG o entidad pública.',
    Icon: Building2,
  },
];

export default function AccountTypeSelector() {
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const [showWarning, setShowWarning] = useState(false);

  const handleContinue = () => {
    const target = ACCOUNT_TYPES.find((t) => t.id === selected);
    if (!target) {
      setShowWarning(true);
      return;
    }
    setShowWarning(false);
    router.push(target.href);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-text-primary">
        {/* Barra pública reutilizable */}
        <PublicNavbar
          forceScrolled
          rightContent={
            <div className="text-xs sm:text-sm text-text-muted flex items-center gap-1.5">
              <span className="hidden sm:inline">¿Ya tenés cuenta?</span>
              <Link
                href="/login"
                className="text-primary hover:text-primary-hover font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                Iniciar sesión
              </Link>
            </div>
          }
        />

        {/* Contenido principal */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-28 pb-12 sm:pt-32 sm:pb-16">
          <div className="w-full max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <StepIndicator currentStep={1} />
            </motion.div>

            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.06 }}
            >
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
                Elegí tu tipo de cuenta
              </h1>
              <p className="mt-3 text-sm sm:text-base text-text-secondary max-w-xl mx-auto leading-relaxed">
                Seleccioná el perfil que mejor se adapte a tus necesidades para comenzar a usar la plataforma.
              </p>
            </motion.div>

            {/* Tarjetas de selección */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.14 }}
              className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
            >
              {ACCOUNT_TYPES.map(({ id, label, description, Icon }) => {
                const isSelected = selected === id;
                return (
                  <motion.button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelected(id);
                      setShowWarning(false);
                    }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    className={`group relative w-full text-left rounded-2xl border p-6 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                      isSelected
                        ? 'bg-primary-subtle/70 border-primary ring-2 ring-primary/15 shadow-sm'
                        : 'bg-surface border-border-subtle hover:border-primary/40 hover:shadow-md shadow-xs'
                    }`}
                  >
                    {/* Indicador de selección */}
                    <span
                      aria-hidden
                      className={`absolute top-5 right-5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-primary border-primary text-white'
                          : 'bg-surface border-border-strong group-hover:border-primary/50'
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </span>

                    {/* Ícono */}
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                        isSelected
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-primary-subtle text-primary'
                      }`}
                    >
                      <Icon size={22} aria-hidden />
                    </div>

                    <h2 className="text-xl font-bold text-text-primary mb-1.5 leading-tight">
                      {label}
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {description}
                    </p>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Acción continuar */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.2 }}
              className="mt-8 flex flex-col items-center"
            >
              <Button
                type="button"
                size="lg"
                onClick={handleContinue}
                rightIcon={<ArrowRight size={17} aria-hidden />}
                className="w-full sm:w-auto sm:min-w-[240px] py-3 text-sm"
              >
                Continuar
              </Button>

              {showWarning && (
                <p role="alert" className="text-rose-600 text-sm mt-3 font-medium">
                  Antes de continuar, elegí un tipo de cuenta.
                </p>
              )}
            </motion.div>
          </div>
        </main>

        {/* Footer limpio */}
        <footer className="w-full px-4 sm:px-8 py-4 border-t border-border-subtle bg-surface/60 text-center text-xs text-text-muted">
          © {new Date().getFullYear()} ReportARG. Todos los derechos reservados.
        </footer>
      </div>
    </MotionConfig>
  );
}
