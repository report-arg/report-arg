"use client";

import { AlertTriangle, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import Modal from "./Modal";
import Button from "./Button";

/**
 * Modal de confirmación y acciones unificado para toda la aplicación ReportARG.
 * Garantiza consistencia visual absoluta en botones de Cancelar / Confirmar,
 * estados de carga (`loading`), variantes semánticas y accesibilidad.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Visibilidad del modal
 * @param {Function} props.onClose - Callback al cancelar o cerrar
 * @param {Function} props.onConfirm - Callback al confirmar la acción
 * @param {string} props.title - Título principal
 * @param {string|React.ReactNode} [props.description] - Subtítulo o texto explicativo
 * @param {'primary'|'danger'|'success'|'warning'} [props.variant='primary'] - Variante semántica
 * @param {string} [props.confirmText='Confirmar'] - Texto del botón de confirmación
 * @param {string} [props.cancelText='Cancelar'] - Texto del botón de cancelación
 * @param {boolean} [props.loading=false] - Estado de carga durante la operación
 * @param {string} [props.loadingText] - Texto alternativo al estar en loading
 * @param {boolean} [props.confirmDisabled=false] - Deshabilita el botón de confirmación
 * @param {React.ReactNode} [props.icon] - Ícono personalizado (sobrescribe el de la variante)
 * @param {'sm'|'md'|'lg'} [props.maxWidth='md'] - Ancho del modal
 * @param {React.ReactNode} [props.children] - Contenido interactivo adicional (inputs, textareas, etc.)
 */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  variant = "primary",
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  loading = false,
  loadingText,
  confirmDisabled = false,
  icon,
  maxWidth = "md",
  children,
}) {
  const variantConfig = {
    primary: { button: "primary", iconBg: "bg-primary-subtle text-primary-fg", defaultIcon: <RefreshCw size={20} /> },
    danger: { button: "danger", iconBg: "bg-danger-subtle text-danger", defaultIcon: <XCircle size={20} /> },
    success: { button: "success", iconBg: "bg-success-subtle text-success", defaultIcon: <CheckCircle2 size={20} /> },
    warning: { button: "primary", iconBg: "bg-warning-subtle text-warning", defaultIcon: <AlertTriangle size={20} /> },
  }[variant] || { button: "primary", iconBg: "bg-primary-subtle text-primary-fg", defaultIcon: <RefreshCw size={20} /> };

  const handleConfirm = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!loading && !confirmDisabled) {
      onConfirm?.(e);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      title={title}
      description={description}
      icon={icon || variantConfig.defaultIcon}
      iconBgClass={variantConfig.iconBg}
      maxWidth={maxWidth}
      showCloseButton={!loading}
      closeOnBackdrop={!loading}
      closeOnEscape={!loading}
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        {/* Contenido adicional opcional (inputs, textareas, alertas) */}
        {children && <div className="space-y-3 pt-1">{children}</div>}

        {/* Barra de acciones estandarizada */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-4 border-t border-border mt-4">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button type="submit" variant={variantConfig.button} loading={loading} loadingText={loadingText || "Procesando..."} disabled={confirmDisabled}>
            {confirmText}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
