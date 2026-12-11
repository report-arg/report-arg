"use client";

import { useState, useEffect } from "react";
import { ShieldAlert, Shield, User as UserIcon, AlertTriangle } from "lucide-react";
import { Alert, Button, Modal, Select } from "@/components/ui";

const OPCIONES_ROL = [
  { value: "ciudadano", label: "Ciudadano" },
  { value: "admin", label: "Administrador" },
];

export default function UsuarioRoleModal({
  isOpen = false,
  onClose,
  usuario = null,
  currentUserId = null,
  onRoleChanged,
}) {
  const [nuevoRol, setNuevoRol] = useState("ciudadano");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (usuario && isOpen) {
      setNuevoRol((usuario.rol || "ciudadano").toLowerCase());
      setError("");
    }
  }, [usuario, isOpen]);

  if (!usuario) return null;

  const esMiCuenta = Number(usuario.id) === Number(currentUserId);
  const esInstitucion = (usuario.rol || "").toLowerCase() === "institucion";
  const mismoRol = nuevoRol === (usuario.rol || "").toLowerCase();

  const handleConfirm = async () => {
    if (mismoRol) {
      onClose();
      return;
    }
    if (esMiCuenta && nuevoRol !== "admin") {
      setError("No podés quitarte los permisos de administrador a tu propia cuenta.");
      return;
    }
    if (esInstitucion) {
      setError(
        "No se puede cambiar el rol de una cuenta institucional para preservar la trazabilidad de los reclamos asignados."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onRoleChanged?.(usuario.id, nuevoRol);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.mensaje || err?.message || "Error al actualizar el rol del usuario.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      closeOnBackdrop={!loading}
      closeOnEscape={!loading}
      showCloseButton={!loading}
      title="Cambiar rol de usuario"
      description={`Modificá el nivel de acceso en la plataforma para "${usuario.nombre || usuario.email}".`}
      icon={<Shield size={20} />}
      maxWidth="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            loading={loading}
            loadingText="Actualizando..."
            disabled={esInstitucion || (esMiCuenta && nuevoRol !== "admin") || mismoRol}
            leftIcon={<Shield size={15} />}
          >
            Confirmar cambio de rol
          </Button>
        </>
      }
    >
      <div className="space-y-4 pt-2">
        {esInstitucion ? (
          <div className="p-3.5 rounded-xl bg-warning-subtle border border-warning-border text-warning text-xs flex items-start gap-2.5">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-warning" />
            <div>
              <p className="font-bold m-0">Cuenta Institucional</p>
              <p className="m-0 mt-0.5 text-xs leading-relaxed">
                Las cuentas institucionales no admiten cambio de rol directo para preservar la trazabilidad histórica de los reclamos atendidos. La habilitación o suspensión debe gestionarse desde el Padrón Institucional.
              </p>
            </div>
          </div>
        ) : esMiCuenta ? (
          <div className="p-3.5 rounded-xl bg-info-subtle border border-info-border text-info text-xs flex items-start gap-2.5">
            <ShieldAlert size={16} className="shrink-0 mt-0.5 text-primary-fg" />
            <div>
              <p className="font-bold m-0">Tu propia cuenta administradora</p>
              <p className="m-0 mt-0.5 text-xs leading-relaxed">
                No está permitida la auto-degradación de tu cuenta administradora activa para evitar bloqueos accidentales de acceso a la plataforma.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Select
              label="Seleccionar nuevo rol"
              required
              value={nuevoRol}
              onChange={setNuevoRol}
              options={OPCIONES_ROL}
              placeholder="Seleccionar rol"
            />

            <div className="p-3 rounded-xl bg-surface-sunken border border-border text-xs space-y-1">
              <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider block">
                Alcance del rol seleccionado:
              </span>
              {nuevoRol === "admin" ? (
                <div className="flex items-start gap-2 text-fg text-xs pt-1">
                  <Shield size={14} className="text-warning shrink-0 mt-0.5" />
                  <span>
                    <strong>Administrador:</strong> Acceso total de gestión y supervisión a la plataforma, padrón de instituciones, localidades, categorías y auditoría.
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-fg text-xs pt-1">
                  <UserIcon size={14} className="text-fg-muted shrink-0 mt-0.5" />
                  <span>
                    <strong>Ciudadano:</strong> Acceso a la experiencia comunitaria, publicación de reclamos y consulta de información oficial en sus ciudades de residencia e interés.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {error && <Alert tone="danger">{error}</Alert>}
      </div>
    </Modal>
  );
}

