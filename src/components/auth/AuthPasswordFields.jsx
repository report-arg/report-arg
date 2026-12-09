'use client';

import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import Input from '@/components/ui/Input';

export default function AuthPasswordFields({
  register,
  errors = {},
  helperText = 'Mín. 8 caracteres, 1 mayúscula y 1 número.',
  reserveErrorSpace = true,
  columns = 2,
  passwordLabel = 'Contraseña',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className={`grid grid-cols-1 ${columns === 2 ? 'sm:grid-cols-2' : ''} gap-x-4 gap-y-1.5`}>
      <Input
        id="password"
        type={showPassword ? 'text' : 'password'}
        label={passwordLabel}
        required
        placeholder="••••••••"
        leftIcon={<Lock size={16} />}
        error={errors.password?.message}
        helperText={helperText}
        reserveErrorSpace={reserveErrorSpace}
        className="h-10"
        rightElement={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="text-fg-muted hover:text-primary-fg transition-colors cursor-pointer p-0.5"
          >
            {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          </button>
        }
        {...register('password')}
      />

      <Input
        id="confirmPassword"
        type={showConfirm ? 'text' : 'password'}
        label="Confirmar contraseña"
        required
        placeholder="••••••••"
        leftIcon={<Lock size={16} />}
        error={errors.confirmPassword?.message}
        reserveErrorSpace={reserveErrorSpace}
        className="h-10"
        rightElement={
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={showConfirm ? 'Ocultar confirmación' : 'Mostrar confirmación'}
            className="text-fg-muted hover:text-primary-fg transition-colors cursor-pointer p-0.5"
          >
            {showConfirm ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          </button>
        }
        {...register('confirmPassword')}
      />
    </div>
  );
}
