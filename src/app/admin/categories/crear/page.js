"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Tag } from "lucide-react";
import { toast } from "sonner";
import FormPageLayout from "@/components/layout/FormPageLayout";
import { Alert, Button, Input, Select, Textarea } from "@/components/ui";
import apiClient from "@/services/apiClient";

const OPCIONES_TIPO = [
  { value: "reclamo", label: "Reclamo" },
  { value: "comunicado", label: "Comunicado" },
  { value: "ambos", label: "Reclamo y Comunicado (Ambos)" },
];

export default function CrearCategoriaPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [siguienteOrden, setSiguienteOrden] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    tipo: "reclamo",
    orden: "",
    estado: "activo",
  });

  // Prellena el orden con el siguiente disponible (último + 1)
  useEffect(() => {
    apiClient
      .get("/admin/categorias/siguiente-orden")
      .then((res) => {
        const siguiente = res.data?.data?.siguiente;
        if (res.data?.ok && siguiente) {
          setSiguienteOrden(siguiente);
          setForm((prev) => ({ ...prev, orden: prev.orden === "" ? siguiente : prev.orden }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError("");

    const nuevosErrores = {};
    if (!form.nombre.trim()) nuevosErrores.nombre = "El nombre de la categoría es obligatorio";
    if (!form.tipo) nuevosErrores.tipo = "El tipo de aplicación es obligatorio";
    if (form.orden !== "" && (!Number.isInteger(Number(form.orden)) || Number(form.orden) < 1)) {
      nuevosErrores.orden = "El orden debe ser un número entero mayor o igual a 1";
    }
    setErrors(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setSaving(true);
    try {
      const res = await apiClient.post("/admin/categorias", {
        ...form,
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        orden: form.orden === "" ? undefined : Number(form.orden),
      });

      if (res.data?.ok) {
        toast.success(`Categoría "${form.nombre.trim()}" creada correctamente.`);
        router.push("/admin/categories");
      } else {
        setError(res.data?.mensaje || "Error al registrar la categoría.");
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al conectar con el servidor.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormPageLayout
      title="Crear Nueva Categoría"
      description="Configurá una nueva categoría para la clasificación de reclamos ciudadanos o comunicados institucionales."
      backHref="/admin/categories"
      backLabel="Volver a categorías"
    >
      <div className="space-y-5">
        {error && <Alert tone="danger">{error}</Alert>}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Nombre de la categoría"
            required
            maxLength={50}
            error={errors.nombre}
            value={form.nombre}
            onChange={(e) => setForm((prev) => ({ ...prev, nombre: e.target.value }))}
            placeholder="Ej: Alumbrado Público, Cloacas, Arbolado..."
            leftIcon={<Tag size={15} />}
          />

          <Textarea
            label="Descripción"
            value={form.descripcion}
            onChange={(e) => setForm((prev) => ({ ...prev, descripcion: e.target.value }))}
            placeholder="Breve descripción del alcance operativo y problemáticas cubiertas por esta categoría..."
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
              value={form.orden}
              error={errors.orden}
              helperText={siguienteOrden ? `Último orden actual: ${siguienteOrden - 1}. Por defecto la categoría queda al final; si repetís un número, se desempata por nombre.` : undefined}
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
            <Button type="submit" variant="primary" loading={saving} loadingText="Creando...">
              Crear categoría
            </Button>
          </div>
        </form>
      </div>
    </FormPageLayout>
  );
}
