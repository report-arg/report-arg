"use client";

import { useState } from "react";
import { Send, AlertCircle, Building2, Info } from "lucide-react";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";

export default function SolicitudActivacionForm({
  ciudadNombre,
  provincia,
  tipoSolicitud = "activacion",
  esInstitucion = false,
  onSubmitSolicitud,
  enviando = false,
  errorEnvio = "",
}) {
  const [comentario, setComentario] = useState("");
  const [postulaPrincipal, setPostulaPrincipal] = useState(false);

  const esReactivacion = tipoSolicitud === "reactivacion";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;
    await onSubmitSolicitud({
      ciudad: ciudadNombre,
      provincia,
      comentario: comentario.trim(),
      postula_principal: esInstitucion ? postulaPrincipal : false,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-surface border border-border-subtle shadow-xs p-5 sm:p-6 space-y-4"
    >
      <div className="space-y-1">
        <h2 className="text-sm sm:text-base font-bold text-text-primary m-0">
          {esReactivacion
            ? `Solicitar reactivación de ${ciudadNombre}`
            : `Solicitar activación de ${ciudadNombre}`}
        </h2>
        <p className="text-xs sm:text-sm text-text-secondary m-0 leading-relaxed">
          {esReactivacion
            ? "Tu solicitud será revisada por el equipo administrador para verificar las condiciones operativas y volver a habilitar la localidad."
            : "Enviá tu solicitud para que el equipo de ReportARG evalúe la incorporación operativa de tu localidad."}
        </p>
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
                responsable general de la ciudad y atiende reclamos de las categorías sin organismo
                especializado asignado.
              </p>
            </div>
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={postulaPrincipal}
              onChange={(e) => setPostulaPrincipal(e.target.checked)}
              disabled={enviando}
              className="mt-0.5 h-4 w-4 rounded border-border-strong text-primary focus:ring-primary"
            />
            <span className="text-xs font-semibold text-text-primary">
              Deseo postular a mi institución como posible institución principal de {ciudadNombre}
            </span>
          </label>

          <p className="text-[11px] text-text-muted flex items-start gap-1.5 m-0">
            <Info size={13} className="shrink-0 mt-0.5 text-primary" />
            <span>
              Esta postulación recibe prioridad de revisión, pero la designación final requiere
              verificación y aprobación del administrador.
            </span>
          </p>
        </div>
      )}

      <Textarea
        label="Mensaje o contexto adicional (opcional)"
        placeholder={
          esInstitucion
            ? "Ej. Representamos al área de servicios públicos y queremos coordinar la puesta en marcha local..."
            : "Ej. Somos vecinos interesados en reportar incidencias de alumbrado y calles en la localidad..."
        }
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        maxLength={600}
        showCount
        rows={3}
        disabled={enviando}
      />

      {errorEnvio && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 font-medium"
        >
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{errorEnvio}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-[11px] text-text-muted">
          El envío de esta solicitud no habilita la ciudad automáticamente.
        </span>
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={enviando}
          loadingText="Enviando solicitud..."
          leftIcon={<Send size={14} />}
        >
          {esReactivacion ? "Solicitar reactivación" : "Enviar solicitud de activación"}
        </Button>
      </div>
    </form>
  );
}

