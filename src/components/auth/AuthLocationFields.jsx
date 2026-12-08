'use client';

import Select from '@/components/ui/Select';
import Combobox from '@/components/ui/Combobox';
import AuthErrorAlert from '@/components/auth/AuthErrorAlert';
import { PROVINCIAS_AR } from '@/utils/constants';

export default function AuthLocationFields({
  provincia,
  ciudad,
  onProvinciaChange,
  onCiudadChange,
  localidades = [],
  loadingLocalidades = false,
  localidadesError = '',
  onRetryLocalidades,
  ciudadLabel = 'Ciudad de residencia',
  errors = {},
  reserveErrorSpace = true,
}) {
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
        <Select
          id="provincia"
          label="Provincia"
          required
          value={provincia}
          onChange={onProvinciaChange}
          options={PROVINCIAS_AR}
          placeholder="Seleccioná una provincia"
          error={errors.provincia?.message}
          reserveErrorSpace={reserveErrorSpace}
          className="h-10 text-xs sm:text-sm"
        />

        <Combobox
          id="ciudad"
          label={ciudadLabel}
          required
          value={ciudad}
          onChange={onCiudadChange}
          options={localidades}
          placeholder={provincia ? 'Seleccionar o buscar localidad...' : 'Primero elegí provincia'}
          searchPlaceholder="Escribí para buscar localidad..."
          disabled={!provincia}
          loading={loadingLocalidades}
          error={errors.ciudad?.message}
          reserveErrorSpace={reserveErrorSpace}
        />
      </div>

      <AuthErrorAlert
        variant="warning"
        message={localidadesError}
        actionLabel={onRetryLocalidades ? 'Reintentar' : undefined}
        onAction={onRetryLocalidades}
        actionLoading={loadingLocalidades}
        className="mb-2"
      />
    </div>
  );
}
