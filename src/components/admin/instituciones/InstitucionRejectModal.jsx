"use client";

import { useState } from "react";
import { XCircle } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Textarea from "@/components/ui/Textarea";
import HelpTooltip from "@/components/ui/HelpTooltip";
import InstitucionResumenCard from "./InstitucionResumenCard";

export default function InstitucionRejectModal({
  isOpen = false,
  onClose,
  onConfirm,
  onVerDetalle = null,
  institucion,
  loading = false,
}) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");

  if (!institucion) return null;

  const handleConfirm = async () => {
    if (!motivo.trim()) {
      setError("El motivo de rechazo es obligatorio para notificar formalmente a la entidad.");
      return;
    }
    setError("");
    const res = await onConfirm?.(motivo.trim());
    if (res?.ok) {
      setMotivo("");
      setError("");
    }
  };

  const handleClose = () => {
    setMotivo("");
    setError("");
    onClose?.();
  };

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={handleClose}
      onConfirm={handleConfirm}
      title="Rechazar solicitud institucional"
      variant="danger"
      confirmText="Confirmar rechazo"
      cancelText="Cancelar"
      loading={loading}
      loadingText="Rechazando..."
      confirmDisabled={!motivo.trim()}
      maxWidth="lg"
      icon={<XCircle size={20} />}
    >
      <div className="space-y-4 text-left">
        <InstitucionResumenCard
          institucion={institucion}
          onVerDetalle={onVerDetalle}
          variant="danger"
        />

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="motivo-rechazo-institucion"
              className="text-xs font-semibold text-text-primary"
            >
              Motivo del rechazo <span className="text-rose-500">*</span>
            </label>
            <HelpTooltip
              align="left"
              ariaLabel="Información sobre el rechazo institucional"
              content="El solicitante verá este motivo durante 7 días (sin permisos operativos) para corregir sus datos o convertir su cuenta a ciudadano. La decisión queda registrada en auditoría."
            />
          </div>

          <Textarea
            id="motivo-rechazo-institucion"
            value={motivo}
            onChange={(e) => {
              setMotivo(e.target.value);
              setError("");
            }}
            placeholder="Ej. La documentación adjunta no coincide con la entidad o la localidad declarada..."
            rows={3}
            error={error}
          />
        </div>
      </div>
    </ConfirmModal>
  );
}
