"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Tag, Hash } from "lucide-react";
import { toast } from "sonner";
import FormPageLayout from "@/components/layout/FormPageLayout";
import { Alert, Button, FormCardSkeleton, Input, Select, Textarea } from "@/components/ui";
import apiClient from "@/services/apiClient";

const OPCIONES_TIPO = [
  { value: "reclamo", label: "Reclamo" },
  { value: "comunicado", label: "Comunicado" },
  { value: "ambos", label: "Reclamo y Comunicado (Ambos)" },
];

export default function EditarCategoriaPage() {
  const router = useRouter();
  const { id } = useParams();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    codigo: "",
    nombre: "",
    descripcion: "",
    tipo: "reclamo",
    orden: 0,
    estado: "activo",
  });

  useEffect(() => {
    let isMounted = true;
    async function fetchCategoria() {
      try {
        const res = await apiClient.get(`/admin/categorias/${id}`);
        if (isMounted && res.data?.ok && res.data?.data) {
          const cat = res.data.data;
          setForm({
            codigo: cat.codigo || "",
            nombre: cat.nombre || "",
            descripcion: cat.descripcion || "",
            tipo: cat.tipo || "reclamo",
            orden: Number(cat.orden) >= 1 ? Number(cat.orden) : 1,
            estado: cat.estado || "activo",
          });
        }
      } catch {
        if (isMounted) setError("Error al cargar la información de la categoría.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchCategoria();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError("");

    const nuevosErrores = {};
    if (!form.nombre.trim()) nuevosErrores.nombre = "El nombre de la categoría es obligatorio";
    if (!form.tipo) nuevosErrores.tipo = "El tipo de aplicación es obligatorio";
    if (!Number.isInteger(Number(form.orden)) || Number(form.orden) < 1) {
      nuevosErrores.orden = "El orden debe ser un número entero mayor o igual a 1";
    }
    setErrors(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setSaving(true);
    try {
      const res = await apiClient.put(`/admin/categorias/${id}`, {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        tipo: form.tipo,
        estado: form.estado,
        orden: Number(form.orden),
      });

      if (res.data?.ok) {
        toast.success(`Categoría "${form.nombre.trim()}" actualizada correctamente.`);
        router.push("/admin/categories");
      } else {
        setError(res.data?.mensaje || "Error al actualizar la categoría.");
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al conectar con el servidor.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <FormCardSkeleton fields={4} />
      </div>
    );
  }

  return (
    <FormPageLayout
      title={`Editar Categoría — ${form.codigo || `CAT-${id}`}`}
      description="Modificá el nombre, tipo de aplicación, orden o estado de disponibilidad de la categoría."
      backHref="/admin/categories"
      backLabel="Volver a categorías"
    >
      <div className="space-y-5">
        {error && <Alert tone="danger">{error}</Alert>}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Código de sistema"
              value={form.codigo || `CAT-${id}`}
              disabled
              leftIcon={<Hash size={14} />}
              className="font-mono bg-surface-sunken cursor-not-allowed"
            />
            <div className="sm:col-span-2">
              <Input
                label="Nombre de la categoría"
                maxLength={50}
                error={errors.nombre}
                value={form.nombre}
                onChange={(e) => setForm((prev) => ({ ...prev, nombre: e.target.value }))}
                leftIcon={<Tag size={15} />}
                required
              />
            </div>
          </div>

          <Textarea
            label="Descripción"
            value={form.descripcion}
            onChange={(e) => setForm((prev) => ({ ...prev, descripcion: e.target.value }))}
            placeholder="Breve descripción del alcance de esta categoría..."
            rows={3}
            maxLength={255}
            showCount
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Tipo de Aplicación"
              required
              error={errors.tipo}
              value={form.tipo}
              onChange={(val) => setForm((prev) => ({ ...prev, tipo: String(val) }))}
              options={OPCIONES_TIPO}
              placeholder="Seleccionar tipo..."
            />

            <Input
              label="Orden de Visualización"
              type="number"
              min={1}
              error={errors.orden}
              value={form.orden}
              onChange={(e) => setForm((prev) => ({ ...prev, orden: e.target.value }))}
              placeholder="Ej: 1"
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.estado === "activo"}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    estado: e.target.checked ? "activo" : "inactivo",
                  }))
                }
                className="w-4 h-4 rounded text-primary-fg focus:ring-primary cursor-pointer"
              />
              <span className="text-xs font-semibold text-fg">
                Categoría activa (habilitada para selección de vecinos e instituciones)
              </span>
            </label>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-4 border-t border-border">
            <Button
              type="button"
              onClick={() => router.push("/admin/categories")}
              variant="ghost"
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={saving} loadingText="Guardando...">
              Guardar cambios
            </Button>
          </div>
        </form>
      </div>
    </FormPageLayout>
  );
}
