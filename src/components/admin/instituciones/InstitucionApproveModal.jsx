"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Star, Tag, Check } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

export default function InstitucionApproveModal({
  isOpen = false,
  onClose,
  onConfirm,
  institucion,
  categoriasGlobales = [],
  loading = false,
}) {
  const [esPrincipal, setEsPrincipal] = useState(false);
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState([]);

  useEffect(() => {
    if (isOpen && institucion) {
      setEsPrincipal(Number(institucion.es_principal) === 1);
      const iniciales = Array.isArray(institucion.categorias)
        ? institucion.categorias.map((c) => Number(c.id_categoria ?? c.id))
        : [];
      setCategoriasSeleccionadas(iniciales);
    }
  }, [isOpen, institucion]);

  if (!institucion) return null;

  const toggleCategoria = (idCat) => {
    const num = Number(idCat);
    setCategoriasSeleccionadas((prev) =>
      prev.includes(num) ? prev.filter((id) => id !== num) : [...prev, num]
    );
  };

  const handleConfirm = async () => {
    const opciones = {};
    if (categoriasSeleccionadas.length > 0) {
      opciones.categorias = categoriasSeleccionadas;
    }
    if (esPrincipal) {
      opciones.es_principal = true;
    }
    await onConfirm?.(opciones);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !loading && onClose?.()}
      title="¿Verificar institución?"
      description={`Estás por aprobar a "${institucion.nombre}" (${institucion.email}). Podés asignar su alcance territorial y categorías autorizadas en este mismo paso.`}
      icon={<CheckCircle size={20} />}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Opción: Designar institución principal */}
        {institucion.id_ciudad && (
          <div className="p-3.5 rounded-xl bg-primary-subtle/60 border border-primary/20 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={esPrincipal}
                onChange={(e) => setEsPrincipal(e.target.checked)}
                disabled={loading}
                className="mt-0.5 h-4 w-4 rounded border-border-strong accent-primary"
              />
              <div className="space-y-0.5 text-xs">
                <span className="font-bold text-text-primary flex items-center gap-1.5">
                  <Star size={13} className="text-primary" />
                  Designar como institución principal de {institucion.ciudad_nombre || "su ciudad"}
                </span>
                <p className="text-text-secondary m-0 leading-relaxed">
                  Actuará como responsable general de respaldo para reclamos cuyas categorías no
                  tengan una institución especializada asignada.
                </p>
              </div>
            </label>
          </div>
        )}

        {/* Selección opcional de categorías especializadas */}
        {Array.isArray(categoriasGlobales) && categoriasGlobales.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Tag size={13} className="text-primary" />
                Categorías especializadas (opcional)
              </span>
              <Badge variant="neutral" size="sm">
                {categoriasSeleccionadas.length} seleccionadas
              </Badge>
            </div>
            <p className="text-[11px] text-text-muted m-0">
              Seleccioná las categorías que esta entidad gestionará de forma directa en su ciudad.
              También podés modificarlas luego desde su ficha de detalle.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {categoriasGlobales.map((cat) => {
                const catId = Number(cat.id ?? cat.id_categoria);
                const selected = categoriasSeleccionadas.includes(catId);
                return (
                  <button
                    key={catId}
                    type="button"
                    disabled={loading}
                    onClick={() => toggleCategoria(catId)}
                    className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${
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
        )}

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
