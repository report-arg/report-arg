"use client";

import { useEffect, useState } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ListOrdered } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import apiClient from "@/services/apiClient";

function FilaOrden({ categoria, posicion }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: categoria.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-control border bg-surface ${
        isDragging ? "border-primary shadow-floating relative z-10" : "border-border"
      }`}
    >
      <button
        type="button"
        className="p-1 text-fg-muted hover:text-fg cursor-grab active:cursor-grabbing touch-none"
        aria-label={`Mover ${categoria.nombre}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>
      <span className="w-6 text-center font-mono font-bold text-fg-secondary">{posicion}</span>
      <span className="flex-1 min-w-0 truncate font-semibold text-fg">{categoria.nombre}</span>
      {categoria.estado !== "activo" && <StatusBadge status="Inactivo" label="Inactiva" />}
    </li>
  );
}

export default function CategoriaOrdenModal({ isOpen, onClose, onSaved }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Siempre carga el listado completo (sin filtros) al abrir
  useEffect(() => {
    if (!isOpen) return;
    let activo = true;
    setLoading(true);
    setError("");
    apiClient
      .get("/admin/categorias")
      .then((res) => {
        if (!activo) return;
        if (res.data?.ok) setItems(res.data.data || []);
        else setError(res.data?.mensaje || "No se pudieron cargar las categorías.");
      })
      .catch((err) => activo && setError(err.response?.data?.mensaje || "No se pudieron cargar las categorías."))
      .finally(() => activo && setLoading(false));
    return () => {
      activo = false;
    };
  }, [isOpen]);

  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    setItems((prev) => {
      const desde = prev.findIndex((c) => c.id === active.id);
      const hasta = prev.findIndex((c) => c.id === over.id);
      return arrayMove(prev, desde, hasta);
    });
  }

  async function handleAceptar() {
    setSaving(true);
    try {
      await apiClient.put("/admin/categorias/reordenar", { ids: items.map((c) => c.id) });
      toast.success("Orden de categorías actualizado.");
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.mensaje || "No se pudo guardar el nuevo orden.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? undefined : onClose}
      title="Ordenar categorías"
      description="Arrastrá las categorías para definir el orden en que se muestran. Los cambios se aplican al aceptar."
      icon={<ListOrdered size={20} />}
      maxWidth="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleAceptar} loading={saving} loadingText="Guardando..." disabled={loading || items.length === 0}>
            Aceptar
          </Button>
        </>
      }
    >
      {error && <p className="text-xs text-danger font-semibold mb-3">{error}</p>}
      {loading ? (
        <p className="text-fg-muted text-center py-6">Cargando categorías…</p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-2 m-0 p-0 list-none">
              {items.map((c, i) => (
                <FilaOrden key={c.id} categoria={c} posicion={i + 1} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </Modal>
  );
}
