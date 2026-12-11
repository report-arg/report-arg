"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ImageIcon, X } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import { uploadImage } from "@/services/uploadService";
import useCategorias from "@/hooks/useCategorias";
import FormPageLayout from "@/components/layout/FormPageLayout";
import { Alert, Button, CategoriaDropdown, Input } from "@/components/ui";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { isRichTextEmpty, sanitizeRichText } from "@/utils/richText";

const PLANTILLAS_RAPIDAS = {
  jornada: {
    titulo: "Jornada institucional abierta a la comunidad",
    descripcion:
      "<p>Informamos a los vecinos los detalles de nuestra próxima actividad:</p><ul><li><strong>Fecha y horario:</strong> </li><li><strong>Lugar:</strong> </li><li><strong>Destinatarios:</strong> </li></ul>",
  },
  horarios: {
    titulo: "Aviso sobre horarios de atención",
    descripcion:
      "<p>Comunicamos a la comunidad que nuestro horario de atención será el siguiente:</p><p><strong>Días y horarios:</strong> </p><p>Ante consultas, pueden comunicarse por nuestros canales habituales.</p>",
  },
  campana: {
    titulo: "Campaña comunitaria e información importante",
    descripcion:
      "<p>Compartimos con los vecinos de la ciudad la siguiente iniciativa:</p><ul><li><strong>Motivo:</strong> </li><li><strong>Cómo participar:</strong> </li></ul>",
  },
};

export default function NuevoComunicadoPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const { categorias, loading: loadingCats, error: errorCats } = useCategorias("comunicado");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoriaId, setCategoriaId] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [imagenFile, setImagenFile] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [estadoEnvio, setEstadoEnvio] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const key = new URLSearchParams(window.location.search).get("plantilla");
    const plantilla = key ? PLANTILLAS_RAPIDAS[key] : null;
    if (plantilla) {
      setTitulo((prev) => prev || plantilla.titulo);
      setDescripcion((prev) => prev || plantilla.descripcion);
    }
  }, []);

  if (status === "loading") return null;

  function handleImagen(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagenFile(file);
    setImagenPreview(URL.createObjectURL(file));
  }

  function quitarImagen() {
    setImagenFile(null);
    if (imagenPreview) URL.revokeObjectURL(imagenPreview);
    setImagenPreview(null);
  }

  async function publicar(estadoFinal) {
    setError("");

    if (!titulo.trim()) {
      setError("El título del comunicado es obligatorio.");
      return;
    }
    if (isRichTextEmpty(descripcion)) {
      setError("El contenido del comunicado es obligatorio.");
      return;
    }
    if (!categoriaId) {
      setError("Debes seleccionar una categoría.");
      return;
    }

    setEnviando(true);
    setEstadoEnvio(estadoFinal);
    try {
      let imagenUrl = null;
      if (imagenFile) {
        try {
          const upData = await uploadImage(imagenFile);
          if (upData?.ok && upData?.url) {
            imagenUrl = upData.url;
          } else {
            setError(upData?.mensaje || "Error al subir la imagen adjunta. Intente nuevamente.");
            setEnviando(false);
            setEstadoEnvio(null);
            return;
          }
        } catch (uploadErr) {
          setError(uploadErr?.response?.data?.mensaje || "Error al subir la imagen adjunta a Cloudinary.");
          setEnviando(false);
          setEstadoEnvio(null);
          return;
        }
      }

      const cleanDesc = sanitizeRichText(descripcion);
      const payload = {
        titulo: titulo.trim(),
        descripcion: cleanDesc || null,
        id_categoria: categoriaId,
        id_usuario: session.user.id,
        imagen: imagenUrl,
        estado: estadoFinal,
      };

      const res = await apiClient.post(`/comunicados`, payload);
      const data = res.data;

      if (!data.ok) {
        setError(data.mensaje || "No se pudo guardar el comunicado.");
        return;
      }

      toast.success(
        estadoFinal === "borrador"
          ? "Borrador guardado correctamente."
          : "Comunicado publicado exitosamente."
      );
      router.push("/institucion/comunicados");
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setEnviando(false);
      setEstadoEnvio(null);
    }
  }

  return (
    <FormPageLayout
      title="Nuevo comunicado"
      description="Informá a la comunidad de manera oficial y transparente."
      backHref="/institucion/comunicados"
      backLabel="Volver a comunicados"
    >
      <div className="space-y-5">
        <Input
          id="titulo-comunicado"
          label="Título del comunicado"
          required
          placeholder="Ej. Nuevo plan de asfalto en zona centro…"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={200}
          helperText={`${titulo.length}/200`}
        />

        <div className="space-y-1.5">
          <span className="block text-label text-fg">
            Contenido <span className="text-danger">*</span>
          </span>
          <RichTextEditor
            value={descripcion}
            onChange={setDescripcion}
            placeholder="Detalla la información aquí…"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="categoria-comunicado" className="block text-label text-fg">
            Categoría <span className="text-danger">*</span>
          </label>
          {errorCats ? (
            <Alert tone="danger">
              No se pudieron cargar las categorías. Verificá la conexión con el servidor.
            </Alert>
          ) : (
            <CategoriaDropdown
              id="categoria-comunicado"
              categorias={categorias}
              value={categoriaId}
              onChange={(id) => setCategoriaId(id)}
              loading={loadingCats}
              placeholder="Seleccioná una categoría..."
            />
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-label text-fg">
            Imagen o Banner <span className="text-fg-muted font-normal">(opcional)</span>
          </span>
          {imagenPreview ? (
            <div className="relative w-full h-48 rounded-control overflow-hidden border border-border bg-surface-sunken">
              <Image src={imagenPreview} alt="Vista previa" fill unoptimized className="object-cover" />
              <Button
                variant="secondary"
                size="icon"
                onClick={quitarImagen}
                aria-label="Quitar imagen"
                className="absolute top-2 right-2 size-9"
              >
                <X size={16} />
              </Button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-1.5 p-6 rounded-control border border-dashed border-border-input hover:border-primary bg-surface-sunken cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-focus-ring">
              <ImageIcon size={28} className="text-fg-muted" aria-hidden="true" />
              <span className="text-body-sm text-fg-secondary">Hacé clic para adjuntar una imagen</span>
              <span className="text-caption text-fg-muted">JPG, PNG, GIF hasta 5MB</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImagen}
              />
            </label>
          )}
        </div>

        {error && <Alert tone="danger">{error}</Alert>}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-4 border-t border-border">
          <Button
            variant="ghost"
            href="/institucion/comunicados"
            disabled={enviando}
          >
            Cancelar
          </Button>
          <Button
            variant="secondary"
            disabled={enviando}
            loading={enviando && estadoEnvio === "borrador"}
            loadingText="Guardando..."
            onClick={() => publicar("borrador")}
          >
            Guardar borrador
          </Button>
          <Button
            variant="primary"
            disabled={enviando}
            loading={enviando && estadoEnvio === "publicado"}
            loadingText="Publicando..."
            onClick={() => publicar("publicado")}
          >
            Publicar comunicado
          </Button>
        </div>
      </div>
    </FormPageLayout>
  );
}
