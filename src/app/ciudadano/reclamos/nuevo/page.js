"use client";

import { useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  MapPin, Camera, X, Check,
  Loader2, Globe, Lock
} from "lucide-react";
import apiClient from "@/services/apiClient";
import { uploadImage } from "@/services/uploadService";
import { toast } from "sonner";
import useCategorias from "@/hooks/useCategorias";
import FormPageLayout from "@/components/layout/FormPageLayout";
import { Alert, Button, Card, CategoriaDropdown, Input, Textarea } from "@/components/ui";
import { useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";

export default function NuevoReclamoPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAdmin = session?.user?.role === "admin";
  const { ciudadResidencia, ciudadSeleccionada, esVisitante, setModalAbierto } = useCiudadanoCiudad();

  const fileInputRef = useRef(null);
  const tituloRef = useRef(null);
  const descRef = useRef(null);
  const catContainerRef = useRef(null);
  const dirRef = useRef(null);

  // Obtener categorías directamente desde el backend en tiempo real (con resolución de institución dinámica)
  const { categorias, loading: loadingCats } = useCategorias(
    "reclamo",
    true,
    ciudadSeleccionada?.id || ciudadResidencia?.id || null
  );
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    id_categoria: null,
    direccion: "",
    visibilidad: "publico"
  });
  const [coords, setCoords] = useState({ latitud: null, longitud: null });
  const [fotos, setFotos] = useState([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Derivación dinámica de la institución responsable provista por el backend según la categoría seleccionada
  const categoriaSeleccionada = categorias.find(c => c.id === form.id_categoria);
  const institucionResponsable = categoriaSeleccionada?.institucion_responsable || null;

  async function subirFotos(files) {
    if (fotos.length >= 1) {
      toast.info("Actualmente se admite 1 imagen principal de evidencia.");
      return;
    }
    const file = files[0];
    if (!file) return;

    // Validación de tipo y tamaño (máx 5MB)
    if (!file.type.startsWith("image/")) {
      toast.error("El archivo seleccionado no es una imagen válida.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen no debe superar los 5 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);
    const nuevaFoto = { preview, url: null, uploading: true, file };
    setFotos([nuevaFoto]);

    try {
      const data = await uploadImage(file);
      if (data.ok) {
        setFotos([{ preview, url: data.url, uploading: false, file }]);
      } else {
        toast.error("Error al subir la imagen.");
        setFotos([]);
      }
    } catch {
      toast.error("No se pudo subir la imagen.");
      setFotos([]);
    }
  }

  function eliminarFoto() {
    setFotos([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleGeo() {
    if (!navigator.geolocation) {
      toast.error("La geolocalización no está soportada en tu navegador.");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { "Accept-Language": "es" } }
          );
          const data = await res.json();
          const addr = data.display_name || `${latitude}, ${longitude}`;
          setForm(p => ({ ...p, direccion: addr }));
          setCoords({ latitud: latitude, longitud: longitude });
          setFieldErrors(p => ({ ...p, direccion: "" }));
        } catch {
          setForm(p => ({ ...p, direccion: `${latitude}, ${longitude}` }));
          setCoords({ latitud: latitude, longitud: longitude });
          setFieldErrors(p => ({ ...p, direccion: "" }));
        } finally {
          setGeoLoading(false);
        }
      },
      () => {
        toast.error("No se pudo obtener la ubicación automáticamente.");
        setGeoLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }

  function validar() {
    const errs = {};
    if (!form.titulo.trim()) {
      errs.titulo = "El título es obligatorio.";
    } else if (form.titulo.trim().length < 5) {
      errs.titulo = "El título debe tener al menos 5 caracteres.";
    }

    if (!form.descripcion.trim()) {
      errs.descripcion = "La descripción es obligatoria.";
    } else if (form.descripcion.trim().length < 10) {
      errs.descripcion = "Describí el problema con más detalle (mínimo 10 caracteres).";
    }

    if (!form.id_categoria) {
      errs.categoria = "Seleccioná una categoría.";
    }

    if (!form.direccion.trim()) {
      errs.direccion = "Ingresá la ubicación del problema.";
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const errs = validar();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      // Foco automático en el primer campo inválido
      if (errs.titulo) {
        tituloRef.current?.focus();
      } else if (errs.descripcion) {
        descRef.current?.focus();
      } else if (errs.categoria) {
        catContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        const firstCatBtn = catContainerRef.current?.querySelector("button");
        firstCatBtn?.focus();
      } else if (errs.direccion) {
        dirRef.current?.focus();
      }
      return;
    }
    setFieldErrors({});

    if (!session?.user?.id) {
      return setError("Tu sesión expiró, volvé a iniciar sesión.");
    }

    setSubmitting(true);
    try {
      const urlImagen = fotos[0]?.url || null;
      const payload = {
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        id_categoria: form.id_categoria,
        direccion: form.direccion.trim(),
        latitud: coords.latitud,
        longitud: coords.longitud,
        visibilidad: form.visibilidad,
        imagen_url: urlImagen,
        ...(isAdmin && ciudadSeleccionada?.id ? { id_ciudad: Number(ciudadSeleccionada.id) } : {}),
      };

      const res = await apiClient.post(`/reclamos`, payload);
      const data = res.data;
      if (data.ok) {
        toast.success(
          isAdmin
            ? `¡Reclamo creado exitosamente en ${ciudadSeleccionada?.nombre || "la ciudad activa"}!`
            : "¡Reclamo creado exitosamente!"
        );
        router.push(isAdmin ? "/admin/reclamos" : "/ciudadano/reclamos");
      } else {
        setError(data.mensaje || "Error al crear el reclamo.");
      }
    } catch (err) {
      const msg = err.response?.data?.mensaje || "Error al enviar el reclamo. Intentá de nuevo.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading") return null;

  if (isAdmin && !ciudadSeleccionada?.id) {
    return (
      <div className="w-full max-w-3xl mx-auto py-4">
        <Card padding="md" className="p-5 sm:p-7 space-y-4">
          <h1 className="text-heading text-fg m-0">
            Seleccioná una ciudad activa para registrar el reclamo
          </h1>
          <p className="text-body-sm text-fg-secondary leading-relaxed m-0">
            Como administrador, antes de crear un reporte debés indicar en qué localidad activa se originará el reclamo para asignar adecuadamente la institución y las reglas territoriales.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button
              variant="primary"
              size="md"
              leftIcon={<MapPin size={15} />}
              onClick={() => setModalAbierto(true)}
            >
              Seleccionar ciudad activa
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => router.push("/admin/reclamos")}
            >
              Volver a supervisión
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!isAdmin && ciudadResidencia && !ciudadResidencia.activa) {
    return (
      <div className="w-full max-w-3xl mx-auto py-4">
        <Card padding="md" className="p-5 sm:p-7 border-warning-border space-y-4">
          <h1 className="text-heading text-fg m-0">
            Tu ciudad de residencia ({ciudadResidencia.nombre}) no se encuentra activa
          </h1>
          <p className="text-body-sm text-fg-secondary leading-relaxed m-0">
            No es posible crear nuevos reclamos cuando tu ciudad de residencia está inactiva. El cambio de ciudad en el panel modifica únicamente el contexto de consulta y no otorga permisos de escritura en otras localidades.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button
              href={`/solicitud-activacion?ciudad=${encodeURIComponent(ciudadResidencia.nombre || "")}&provincia=${encodeURIComponent(ciudadResidencia.provincia || "")}`}
              variant="primary"
              size="md"
            >
              Solicitar activación de ciudad
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => router.push("/ciudadano")}
            >
              Volver al panel ciudadano
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const notice = isAdmin && ciudadSeleccionada?.nombre ? (
    <Alert tone="info">
      Modo Administrador: Este reclamo se registrará directamente en la jurisdicción de <strong>{ciudadSeleccionada.nombre}</strong>.
    </Alert>
  ) : !isAdmin && esVisitante && ciudadResidencia?.nombre ? (
    <Alert tone="info">
      Nota: Aunque hayas seleccionado otra ciudad para consulta, este reclamo se registrará en tu ciudad de residencia activa (<strong>{ciudadResidencia.nombre}</strong>).
    </Alert>
  ) : null;

  return (
    <FormPageLayout
      title="Reportar un problema"
      description="Contanos qué pasó para poder derivarlo a la institución correspondiente."
      backHref={isAdmin ? "/admin/reclamos" : "/ciudadano/reclamos"}
      backLabel={isAdmin ? "Volver a supervisión" : "Volver a mis reclamos"}
      notice={notice}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Título */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="campo-titulo" className="text-label text-fg">
              Título <span className="text-danger">*</span>
            </label>
            <span className="text-micro text-fg-muted">
              {form.titulo.length}/120
            </span>
          </div>
          <Input
            id="campo-titulo"
            ref={tituloRef}
            placeholder="Ej. Luminaria rota en San Martín y Belgrano"
            value={form.titulo}
            onChange={(e) => {
              setForm((p) => ({ ...p, titulo: e.target.value }));
              if (fieldErrors.titulo) setFieldErrors((p) => ({ ...p, titulo: "" }));
            }}
            maxLength={120}
            error={fieldErrors.titulo}
          />
        </div>

        {/* Descripción */}
        <Textarea
          id="campo-descripcion"
          ref={descRef}
          label="Descripción"
          required
          rows={3}
          placeholder="Detallá qué ocurre, puntos de referencia u horarios..."
          value={form.descripcion}
          onChange={(e) => {
            setForm((p) => ({ ...p, descripcion: e.target.value }));
            if (fieldErrors.descripcion) setFieldErrors((p) => ({ ...p, descripcion: "" }));
          }}
          error={fieldErrors.descripcion}
        />

        {/* Visibilidad (Público / Privado) */}
        <div className="space-y-1.5">
          <span className="block text-label text-fg">
            Visibilidad <span className="text-danger">*</span>
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Visibilidad del reclamo">
            {/* Opción Público */}
            <div
              role="radio"
              aria-checked={form.visibilidad === "publico"}
              tabIndex={0}
              onClick={() => setForm((p) => ({ ...p, visibilidad: "publico" }))}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setForm((p) => ({ ...p, visibilidad: "publico" }));
                }
              }}
              className={`p-3.5 rounded-control border cursor-pointer transition-all text-left flex items-start gap-3 select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring ${
                form.visibilidad === "publico"
                  ? "bg-primary-subtle border-primary shadow-card"
                  : "bg-surface border-border hover:border-border-strong hover:bg-surface-hover"
              }`}
            >
              <div
                className={`p-2 rounded-sm shrink-0 ${
                  form.visibilidad === "publico" ? "bg-primary text-on-primary" : "bg-surface-sunken text-fg-muted"
                }`}
              >
                <Globe size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-label ${form.visibilidad === "publico" ? "text-primary-fg" : "text-fg"}`}>
                    Público
                  </span>
                  {form.visibilidad === "publico" && (
                    <span className="w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center">
                      <Check size={10} />
                    </span>
                  )}
                </div>
                <p className="text-caption text-fg-secondary leading-snug mt-1 m-0">
                  Visible para otros vecinos.
                </p>
              </div>
            </div>

            {/* Opción Privado */}
            <div
              role="radio"
              aria-checked={form.visibilidad === "privado"}
              tabIndex={0}
              onClick={() => setForm((p) => ({ ...p, visibilidad: "privado" }))}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setForm((p) => ({ ...p, visibilidad: "privado" }));
                }
              }}
              className={`p-3.5 rounded-control border cursor-pointer transition-all text-left flex items-start gap-3 select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring ${
                form.visibilidad === "privado"
                  ? "bg-surface-sunken border-fg shadow-card"
                  : "bg-surface border-border hover:border-border-strong hover:bg-surface-hover"
              }`}
            >
              <div
                className={`p-2 rounded-sm shrink-0 ${
                  form.visibilidad === "privado" ? "bg-fg text-surface" : "bg-surface-sunken text-fg-muted"
                }`}
              >
                <Lock size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-label text-fg">
                    Privado
                  </span>
                  {form.visibilidad === "privado" && (
                    <span className="w-4 h-4 rounded-full bg-fg text-surface flex items-center justify-center">
                      <Check size={10} />
                    </span>
                  )}
                </div>
                <p className="text-caption text-fg-secondary leading-snug mt-1 m-0">
                  Solo visible para vos y la institución responsable.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Categoría */}
        <div ref={catContainerRef} className="space-y-1.5">
          <label htmlFor="campo-categoria" className="block text-label text-fg">
            Categoría <span className="text-danger">*</span>
          </label>

          <CategoriaDropdown
            id="campo-categoria"
            categorias={categorias}
            value={form.id_categoria}
            onChange={(id) => {
              setForm((p) => ({ ...p, id_categoria: id }));
              if (fieldErrors.categoria) setFieldErrors((p) => ({ ...p, categoria: "" }));
            }}
            error={fieldErrors.categoria}
            loading={loadingCats}
            placeholder="Seleccioná una categoría..."
          />

          {fieldErrors.categoria && (
            <p className="text-caption text-danger mt-1 m-0">
              {fieldErrors.categoria}
            </p>
          )}
        </div>

        {/* Ubicación */}
        <div className="space-y-1.5">
          <label htmlFor="campo-ubicacion" className="block text-label text-fg">
            Ubicación exacta <span className="text-danger">*</span>
          </label>
          <div className="flex items-start gap-2">
            <Input
              id="campo-ubicacion"
              ref={dirRef}
              leftIcon={<MapPin size={15} />}
              placeholder="Calle y número o intersección"
              value={form.direccion}
              onChange={(e) => {
                setForm((p) => ({ ...p, direccion: e.target.value }));
                if (fieldErrors.direccion) setFieldErrors((p) => ({ ...p, direccion: "" }));
              }}
              error={fieldErrors.direccion}
              containerClassName="flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={handleGeo}
              disabled={geoLoading}
              title="Detectar mi ubicación actual"
              aria-label="Detectar mi ubicación actual con GPS"
            >
              {geoLoading ? <Loader2 size={16} className="animate-spin text-primary-fg" /> : <MapPin size={16} />}
            </Button>
          </div>
        </div>

        {/* Foto (Opcional) */}
        <div className="space-y-1.5">
          <span className="block text-label text-fg">
            Foto <span className="text-fg-muted font-normal">(opcional)</span>
          </span>

          {fotos.length === 0 ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className="flex items-center justify-between p-3.5 rounded-control border border-dashed border-border-input hover:border-primary hover:bg-primary-subtle/40 bg-surface-sunken cursor-pointer transition-colors group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring"
              aria-label="Agregar foto de evidencia"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-sm bg-surface flex items-center justify-center text-fg-muted group-hover:text-primary-fg border border-border transition-colors">
                  <Camera size={15} />
                </div>
                <span className="text-label text-fg group-hover:text-primary-fg transition-colors">
                  Agregar foto
                </span>
              </div>
              <span className="text-caption text-fg-muted">
                JPG/PNG · Máx. 5 MB
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between p-2.5 rounded-control border border-border bg-surface-sunken">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-sm overflow-hidden border border-border shrink-0 bg-surface">
                  <Image
                    src={fotos[0].preview}
                    alt="Vista previa de evidencia"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  {fotos[0].uploading && (
                    <div className="absolute inset-0 bg-overlay flex items-center justify-center text-on-primary">
                      <Loader2 size={16} className="animate-spin" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-label text-fg truncate m-0">
                    {fotos[0].file?.name || "Foto de evidencia adjunta"}
                  </p>
                  <p className="text-caption text-fg-muted m-0">
                    {fotos[0].uploading ? "Subiendo foto..." : "Foto lista para adjuntar"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={fotos[0].uploading}
                >
                  Cambiar
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={eliminarFoto}
                  disabled={fotos[0].uploading}
                  title="Eliminar foto"
                  aria-label="Eliminar foto adjunta"
                  className="size-8 text-fg-muted hover:text-danger"
                >
                  <X size={15} />
                </Button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => subirFotos(e.target.files)}
          />
        </div>

        {/* Error general de la API */}
        {error && <Alert tone="danger">{error}</Alert>}

        {/* Resumen antes de enviar */}
        <div className="pt-4 border-t border-border space-y-4">
          <div className="flex items-start gap-2.5 text-fg-muted">
            {form.visibilidad === "publico" ? (
              <>
                <Globe size={15} className="text-primary-fg shrink-0 mt-0.5" />
                <p className="text-caption leading-relaxed m-0">
                  {institucionResponsable ? (
                    <>
                      Este reclamo será <span className="font-semibold text-fg">público</span> y será gestionado por{" "}
                      <span className="font-semibold text-fg">{institucionResponsable}</span>.
                      <span className="hidden sm:inline text-fg-muted"> Visible para otros vecinos.</span>
                    </>
                  ) : (
                    <>
                      Este reclamo será <span className="font-semibold text-fg">público</span> y será asignado automáticamente a la institución responsable.
                    </>
                  )}
                </p>
              </>
            ) : (
              <>
                <Lock size={15} className="text-fg-muted shrink-0 mt-0.5" />
                <p className="text-caption leading-relaxed m-0">
                  {institucionResponsable ? (
                    <>
                      Este reclamo será <span className="font-semibold text-fg">privado</span> y será gestionado por{" "}
                      <span className="font-semibold text-fg">{institucionResponsable}</span>. Solo podrán verlo vos y la institución responsable.
                    </>
                  ) : (
                    <>
                      Este reclamo será <span className="font-semibold text-fg">privado</span> y será asignado automáticamente a la institución responsable. Solo podrán verlo vos y la institución responsable.
                    </>
                  )}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <Button
              variant="ghost"
              href={isAdmin ? "/admin/reclamos" : "/ciudadano/reclamos"}
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              loadingText="Enviando reclamo..."
            >
              Enviar reclamo
            </Button>
          </div>
        </div>
      </form>
    </FormPageLayout>
  );
}
