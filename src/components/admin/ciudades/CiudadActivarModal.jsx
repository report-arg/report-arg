"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import ConfirmModal from "@/components/ui/ConfirmModal";

/**
 * Modal reutilizable para activar una ciudad seleccionando su institución principal verificada.
 * Compartido entre Administración Territorial (/admin/ciudades) y la Bandeja de Solicitudes (/admin/solicitudes).
 */
export default function CiudadActivarModal({
  isOpen = false,
  onClose = () => {},
  onConfirm = () => {},
  ciudad = null,
  instPrincipalSeleccionada = "",
  setInstPrincipalSeleccionada = () => {},
  loading = false,
  showSolicitudesLink = true,
  onIrAVerificar = null,
}) {
  const elegibles = Array.isArray(ciudad?.instituciones_elegibles)
    ? ciudad.instituciones_elegibles
    : [];

  return (
    <ConfirmModal
      isOpen={Boolean(isOpen && ciudad)}
      onClose={onClose}
      onConfirm={onConfirm}
      title={ciudad ? `Activar ciudad: ${ciudad.nombre}` : "Activar ciudad"}
      description={
        ciudad
          ? `Para habilitar operativamente ${ciudad.nombre} (${ciudad.provincia}), debe contar con una institución verificada designada como responsable general de la localidad.`
          : ""
      }
      variant="success"
      confirmText="Activar ciudad"
      loading={loading}
      loadingText="Activando..."
      confirmDisabled={!instPrincipalSeleccionada || elegibles.length === 0}
    >
      {ciudad && (
        <div className="space-y-3 pt-2">
          {elegibles.length === 0 ? (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-300 space-y-2">
              <p className="font-bold m-0">
                No hay instituciones verificadas en {ciudad.nombre}
              </p>
              <p className="m-0 leading-relaxed">
                Una ciudad no puede activarse sin una institución principal verificada. Verificá primero la solicitud de la municipalidad o entidad principal de esta localidad.
              </p>
              {(onIrAVerificar || showSolicitudesLink) && (
                <div className="pt-1">
                  {onIrAVerificar ? (
                    <Button variant="outline" size="sm" onClick={onIrAVerificar}>
                      Ir a Verificación de Instituciones
                    </Button>
                  ) : (
                    <Link href="/admin/solicitudes">
                      <Button variant="outline" size="sm">
                        Ir a Bandeja de Solicitudes
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </div>
          ) : (
            <Select
              label="Institución Principal de la Ciudad"
              value={instPrincipalSeleccionada}
              onChange={(val) => setInstPrincipalSeleccionada(String(val))}
              options={elegibles.map((inst) => ({
                value: String(inst.id),
                label: `${inst.nombre}${inst.tipo ? ` (${inst.tipo})` : ""}${
                  inst.postula_principal ? " · Postulada como principal" : ""
                }`,
              }))}
              placeholder="Seleccioná la institución principal..."
            />
          )}
        </div>
      )}
    </ConfirmModal>
  );
}

