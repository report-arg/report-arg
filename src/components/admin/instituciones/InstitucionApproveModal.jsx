"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Star, Tag, Check, Power, FileText, Megaphone } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import HelpTooltip from "@/components/ui/HelpTooltip";
import InstitucionResumenCard from "./InstitucionResumenCard";

export default function InstitucionApproveModal({
  isOpen = false,
  onClose,
  onConfirm,
  onVerDetalle = null,
  institucion,
  categoriasGlobales = [],
  loading = false,
}) {
  const [esPrincipal, setEsPrincipal] = useState(false);
  const [activarCiudad, setActivarCiudad] = useState(false);
  const [puedeGestionarReclamos, setPuedeGestionarReclamos] = useState(true);
  const [puedePublicarComunicados, setPuedePublicarComunicados] = useState(true);
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState([]);

  useEffect(() => {
    if (isOpen && institucion) {
      const esPostulante = Boolean(institucion.postula_principal);
      const principalInicial = Number(institucion.es_principal) === 1 || esPostulante;
      setEsPrincipal(principalInicial);
      setActivarCiudad(false);
      setPuedeGestionarReclamos(
        principalInicial
          ? true
          : institucion.puede_gestionar_reclamos !== undefined
          ? Number(institucion.puede_gestionar_reclamos) === 1
          : true
      );
      setPuedePublicarComunicados(
        institucion.puede_publicar_comunicados !== undefined
          ? Number(institucion.puede_publicar_comunicados) === 1
          : true
      );
      const iniciales = Array.isArray(institucion.categorias)
        ? institucion.categorias.map((c) => Number(c.id_categoria ?? c.id))
        : [];
      setCategoriasSeleccionadas(iniciales);
    }
  }, [isOpen, institucion]);

  if (!institucion) return null;

  const ciudadInactiva =
    Boolean(institucion.id_ciudad) &&
    institucion.ciudad_activa !== undefined &&
    institucion.ciudad_activa !== null &&
    Number(institucion.ciudad_activa) === 0;

  const sinOperaciones = !puedeGestionarReclamos && !puedePublicarComunicados;
  const categoriasReclamo = (Array.isArray(categoriasGlobales) ? categoriasGlobales : []).filter(
    (cat) => String(cat.tipo || "ambos").toLowerCase() !== "comunicado"
  );

  const toggleCategoria = (idCat) => {
    const num = Number(idCat);
    setCategoriasSeleccionadas((prev) =>
      prev.includes(num) ? prev.filter((id) => id !== num) : [...prev, num]
    );
  };

  const handleConfirm = async () => {
    if (sinOperaciones) return;
    const opciones = {
      puede_gestionar_reclamos: esPrincipal ? true : puedeGestionarReclamos,
      puede_publicar_comunicados: puedePublicarComunicados,
    };
    if (esPrincipal) {
      opciones.es_principal = true;
      if (ciudadInactiva && activarCiudad) {
        opciones.activar_ciudad = true;
      }
    } else if (puedeGestionarReclamos && categoriasSeleccionadas.length > 0) {
      opciones.categorias = categoriasSeleccionadas;
    }
    await onConfirm?.(opciones);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !loading && onClose?.()}
      title="Verificar institución"
      icon={<CheckCircle size={20} />}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* 1. Institución objetivo bien diferenciada + Ver detalle */}
        <InstitucionResumenCard
          institucion={institucion}
          onVerDetalle={onVerDetalle}
        />

        {/* 2. Institución principal (compacta con ayuda "?") */}
        {institucion.id_ciudad && (
          <div className="p-3.5 rounded-xl bg-primary-subtle/50 border border-primary/20 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs leading-none">
                <input
                  type="checkbox"
                  checked={esPrincipal}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setEsPrincipal(checked);
                    if (checked) {
                      setPuedeGestionarReclamos(true);
                    } else {
                      setActivarCiudad(false);
                    }
                  }}
                  disabled={loading}
                  className="h-4 w-4 m-0 rounded border-border-strong accent-primary shrink-0"
                />
                <span className="inline-flex items-center gap-1.5 font-bold text-text-primary leading-snug">
                  <Star size={14} className="text-primary shrink-0" />
                  <span>
                    Designar como institución principal de {institucion.ciudad_nombre || "su ciudad"}
                  </span>
                </span>
              </label>

              <HelpTooltip
                ariaLabel="Información sobre institución principal"
                content="Actúa como responsable general de la ciudad y recibe automáticamente los reclamos cuyas categorías no tengan una institución especializada asignada."
              />
            </div>

            {ciudadInactiva && esPrincipal && (
              <div className="pt-2.5 border-t border-primary/15 flex items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs leading-none">
                  <input
                    type="checkbox"
                    checked={activarCiudad}
                    onChange={(e) => setActivarCiudad(e.target.checked)}
                    disabled={loading}
                    className="h-4 w-4 m-0 rounded border-border-strong accent-emerald-600 shrink-0"
                  />
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400 leading-snug">
                    <Power size={14} className="shrink-0" />
                    <span>Activar también la ciudad {institucion.ciudad_nombre || ""} ahora</span>
                  </span>
                </label>

                <HelpTooltip
                  ariaLabel="Información sobre activar la ciudad ahora"
                  content="Habilita la localidad de inmediato con esta entidad como responsable principal y aprueba automáticamente las solicitudes pendientes de la ciudad."
                />
              </div>
            )}
          </div>
        )}

        {/* 3. Operaciones habilitadas */}
        <div className="flex flex-col gap-2.5 pt-1">
          <p className="text-xs font-bold text-text-primary m-0">
            Operaciones habilitadas
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-xs leading-none select-none transition-colors ${
                puedeGestionarReclamos
                  ? "bg-primary-subtle/30 border-primary/40"
                  : "bg-surface border-border-subtle opacity-75"
              } ${esPrincipal ? "cursor-not-allowed" : "cursor-pointer"}`}
            >
              <input
                type="checkbox"
                checked={esPrincipal ? true : puedeGestionarReclamos}
                onChange={(e) => setPuedeGestionarReclamos(e.target.checked)}
                disabled={loading || esPrincipal}
                className="h-4 w-4 m-0 rounded border-border-strong accent-primary shrink-0"
              />
              <span className="inline-flex items-center gap-1.5 font-bold text-text-primary leading-snug">
                <FileText size={14} className="text-primary shrink-0" />
                <span>Gestionar reclamos</span>
              </span>
            </label>

            <label
              className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-xs leading-none cursor-pointer select-none transition-colors ${
                puedePublicarComunicados
                  ? "bg-primary-subtle/30 border-primary/40"
                  : "bg-surface border-border-subtle opacity-75"
              }`}
            >
              <input
                type="checkbox"
                checked={puedePublicarComunicados}
                onChange={(e) => setPuedePublicarComunicados(e.target.checked)}
                disabled={loading}
                className="h-4 w-4 m-0 rounded border-border-strong accent-primary shrink-0"
              />
              <span className="inline-flex items-center gap-1.5 font-bold text-text-primary leading-snug">
                <Megaphone size={14} className="text-primary shrink-0" />
                <span>Publicar comunicados</span>
              </span>
            </label>
          </div>

          {sinOperaciones && (
            <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 m-0">
              Seleccioná al menos una operación para verificar la institución.
            </p>
          )}
        </div>

        {/* 4. Categorías según tipo de institución */}
        {esPrincipal ? (
          <div className="px-3.5 py-3 rounded-xl bg-surface-subtle border border-border-subtle flex items-center gap-2 text-xs text-text-secondary">
            <Tag size={13} className="text-primary shrink-0" />
            <span>
              <strong className="text-text-primary">Cobertura general automática:</strong>{" "}
              gestiona todas las categorías sin especialista asignado.
            </span>
          </div>
        ) : !puedeGestionarReclamos ? (
          <div className="px-3.5 py-3 rounded-xl bg-surface-subtle border border-border-subtle flex items-center gap-2 text-xs text-text-secondary">
            <Megaphone size={13} className="text-primary shrink-0" />
            <span>
              <strong className="text-text-primary">Solo publicación de comunicados oficiales</strong>{" "}
              (sin gestión de reclamos).
            </span>
          </div>
        ) : (
          categoriasReclamo.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Tag size={13} className="text-primary" />
                  <span className="text-xs font-bold text-text-primary">
                    Categorías de reclamos (opcional)
                  </span>
                  <HelpTooltip
                    align="left"
                    ariaLabel="Información sobre categorías de reclamos"
                    content={`Seleccioná las categorías que esta institución gestionará de forma exclusiva en ${
                      institucion.ciudad_nombre || "su ciudad"
                    }. También podés modificarlas luego desde su ficha de detalle.`}
                  />
                </div>
                <Badge variant="neutral" size="sm">
                  {categoriasSeleccionadas.length} seleccionadas
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {categoriasReclamo.map((cat) => {
                  const catId = Number(cat.id ?? cat.id_categoria);
                  const selected = categoriasSeleccionadas.includes(catId);
                  return (
                    <button
                      key={catId}
                      type="button"
                      disabled={loading}
                      onClick={() => toggleCategoria(catId)}
                      className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? "bg-primary-subtle border-primary text-primary"
                          : "bg-surface border-border-subtle text-text-secondary hover:border-border-strong hover:text-text-primary"
                      }`}
                    >
                      <span className="truncate">{cat.nombre}</span>
                      {selected && <Check size={14} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )
        )}

        {/* Acciones */}
        <div className="pt-3 border-t border-border-subtle flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="success"
            size="sm"
            loading={loading}
            loadingText="Verificando..."
            disabled={sinOperaciones}
            onClick={handleConfirm}
            leftIcon={<CheckCircle size={14} />}
          >
            Verificar institución
          </Button>
        </div>
      </div>
    </Modal>
  );
}
