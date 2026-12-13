"use client";

import { ArrowRightLeft, AlertTriangle } from "lucide-react";
import { Alert, Button, Modal, Select, Skeleton, Textarea } from "@/components/ui";

export default function ReclamoReassignModal({
  isOpen = false,
  onClose,
  reclamo,
  instituciones = [],
  loadingInstituciones = false,
  institucionDestino = "",
  onInstitucionDestinoChange,
  motivo = "",
  onMotivoChange,
  error = "",
  guardando = false,
  onConfirmar,
}) {
  if (!reclamo) return null;

  // Filtrado territorial para instituciones elegibles: misma ciudad, capacidad de reclamos y distinta a la actual
  const institucionesElegibles = instituciones.filter(
    (inst) =>
      Number(inst.id_ciudad) === Number(reclamo.id_ciudad) &&
      Number(inst.id) !== Number(reclamo.id_institucion) &&
      inst.puede_gestionar_reclamos !== 0 &&
      inst.puede_gestionar_reclamos !== false
  );

  const opcionesDestino = [
    { value: "", label: "Seleccionar institución destino..." },
    ...institucionesElegibles.map((inst) => ({
      value: String(inst.id),
      label: inst.nombre,
    })),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={guardando ? undefined : onClose}
      closeOnBackdrop={!guardando}
      closeOnEscape={!guardando}
      showCloseButton={!guardando}
      title="Reasignar Institución Responsable"
      description="Transferí la responsabilidad técnica de este reclamo respetando la jurisdicción territorial."
      icon={<ArrowRightLeft size={20} />}
      tone="primary"
      maxWidth="md"
      footer={
        <>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={guardando}
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={onConfirmar}
            loading={guardando}
            loadingText="Reasignando..."
            disabled={institucionesElegibles.length === 0 || !institucionDestino}
            leftIcon={<ArrowRightLeft size={15} />}
          >
            Confirmar reasignación
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Ficha resumen del reclamo */}
        <div className="p-3.5 rounded-xl bg-surface-sunken border border-border text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-fg-muted">
              #{String(reclamo.id).padStart(4, "0")}
            </span>
            <span className="text-xs font-medium text-fg-secondary">
              Jurisdicción: <strong>{reclamo.ciudadNombre || "Misma Ciudad"}</strong>
            </span>
          </div>
          <p className="font-semibold text-fg text-sm m-0 line-clamp-1">
            {reclamo.titulo}
          </p>
          <p className="text-fg-secondary m-0">
            Institución actual: <strong>{reclamo.institucionNombre || "Sin asignar"}</strong>
          </p>
        </div>

        {/* Selector de nueva institución */}
        <div>
          {loadingInstituciones ? (
            <div className="space-y-1.5" aria-hidden="true">
              <Skeleton variant="text" className="h-3.5 w-44" />
              <Skeleton variant="rounded" className="h-10 w-full" />
            </div>
          ) : institucionesElegibles.length === 0 ? (
            <div className="p-3 rounded-xl bg-warning-subtle border border-warning-border text-warning text-xs flex items-start gap-2">
              <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              <span>
                No existen otras instituciones verificadas registradas en la misma ciudad para reasignar este reclamo.
              </span>
            </div>
          ) : (
            <Select
              label="Nueva Institución Responsable" required
              value={institucionDestino}
              onChange={(val) => onInstitucionDestinoChange?.(val)}
              options={opcionesDestino}
              placeholder="Seleccionar institución destino..."
            />
          )}
        </div>

        {/* Motivo obligatorio */}
        <div>
          <Textarea
            label="Motivo de la Reasignación" requiredMark
            rows={3}
            placeholder="Explicá el motivo técnico o administrativo de la reasignación (obligatorio para auditoría)..."
            value={motivo}
            onChange={(e) => onMotivoChange?.(e.target.value)}
            helperText="Este motivo quedará asentado de forma indeleble en el historial de eventos del reclamo."
          />
        </div>

        {error && <Alert tone="danger">{error}</Alert>}
      </div>
    </Modal>
  );
}
