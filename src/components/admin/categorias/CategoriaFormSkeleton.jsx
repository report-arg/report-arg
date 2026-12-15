import { Card, Skeleton } from "@/components/ui";

/** Campo de formulario en skeleton: etiqueta y control. */
function CampoSkeleton({ className = "", controlClass = "h-10" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Skeleton variant="text" className="h-4 w-28" />
      <Skeleton variant="rounded" className={`${controlClass} w-full`} />
    </div>
  );
}

/**
 * Skeleton de los formularios de alta y edición de categorías.
 * Replica la geometría de `FormPageLayout` (encabezado, botón Volver y tarjeta)
 * para que la carga de la ruta y la del dato se vean como un único estado.
 * Con `conCodigo={false}` omite el campo "Código" (formulario de alta).
 */
export default function CategoriaFormSkeleton({ conCodigo = true }) {
  return (
    <div
      className="w-full max-w-3xl mx-auto space-y-6 pb-8"
      aria-busy="true"
      aria-label="Cargando formulario de categoría"
    >
      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton variant="text" className="h-7 w-64 max-w-full" />
          <Skeleton variant="text" className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton variant="rounded" className="h-9 w-44 shrink-0" />
      </header>

      <Card padding="md" className="p-5 sm:p-7 border-border-strong shadow-raised" aria-hidden="true">
        <div className="space-y-4">
          {conCodigo ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <CampoSkeleton />
              <CampoSkeleton className="sm:col-span-2" />
            </div>
          ) : (
            <CampoSkeleton />
          )}
          <CampoSkeleton controlClass="h-24" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CampoSkeleton />
            <CampoSkeleton />
          </div>
          <Skeleton variant="text" className="h-4 w-80 max-w-full" />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-4 border-t border-border">
            <Skeleton variant="rounded" className="h-10 w-full sm:w-28" />
            <Skeleton variant="rounded" className="h-10 w-full sm:w-40" />
          </div>
        </div>
      </Card>
    </div>
  );
}
