"use client";

import { useState } from "react";
import { Send, AlertCircle, Building2, Info, Users } from "lucide-react";
import Button from "@/components/ui/Button";

export default function SolicitudActivacionForm({
  ciudadNombre,
  provincia,
  tipoSolicitud = "activacion",
  esInstitucion = false,
  solicitudesPendientesLocalidad = 0,
  onSubmitSolicitud,
  enviando = false,
  errorEnvio = "",
}) {
  const [postulaPrincipal, setPostulaPrincipal] = useState(false);

  const esReactivacion = tipoSolicitud === "reactivacion";
  const cantidadSolicitudes = Number(solicitudesPendientesLocalidad || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;
    await onSubmitSolicitud({
      ciudad: ciudadNombre,
      provincia,
      postula_principal: esInstitucion ? postulaPrincipal : false,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border-subtle text-xs text-text-secondary">
        <Users size={15} className="text-primary shrink-0" />
        <span>
          {cantidadSolicitudes > 0 ? (
            <>
              <strong className="text-text-primary">{cantidadSolicitudes}</strong>{" "}
              {cantidadSolicitudes === 1
                ? `persona ya solicitó activar ${ciudadNombre}.`
                : `personas ya solicitaron activar ${ciudadNombre}.`}
            </>
          ) : (
            <>Todavía no hay solicitudes registradas para {ciudadNombre}. ¡Sumá la primera!</>
          )}
        </span>
      </div>

      {esInstitucion && (
        <div className="rounded-xl bg-primary-subtle/70 border border-primary/20 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <Building2 size={18} className="text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-text-secondary leading-relaxed">
              <p className="font-bold text-text-primary m-0">
                ¿Tu organismo puede desempeñarse como institución principal?
              </p>
              <p className="m-0">
                La institución principal (por ejemplo, una municipalidad o comuna local) actúa como
                responsable general de la ciudad y atiende reclamos de categorías sin organismo
                especializado.
              </p>
            </div>
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={postulaPrincipal}
              onChange={(e) => setPostulaPrincipal(e.target.checked)}
              disabled={enviando}
              className="mt-0.5 h-4 w-4 rounded border-border-strong accent-primary"
            />
            <span className="text-xs font-semibold text-text-primary">
              Postular a mi institución como posible institución principal de {ciudadNombre}
            </span>
          </label>

          <p className="text-[11px] text-text-muted flex items-start gap-1.5 m-0">
            <Info size={13} className="shrink-0 mt-0.5 text-primary" />
            <span>
              Esta postulación recibe prioridad de revisión, pero la designación final requiere
              verificación administrativa.
            </span>
          </p>
        </div>
      )}

      {errorEnvio && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 font-medium"
        >
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{errorEnvio}</span>
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={enviando}
        loadingText="Enviando solicitud..."
        leftIcon={<Send size={16} />}
        className="py-3 text-sm"
      >
        {esReactivacion
          ? `Solicitar reactivación de ${ciudadNombre}`
          : `Solicitar activación de ${ciudadNombre}`}
      </Button>
    </form>
  );
}
