"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ImageIcon, X, CheckCircle,
  Zap, Droplets, ShieldAlert, HeartPulse, HardHat,
  Megaphone, Trash2, AlertTriangle, Bus, Info, Volume2,
} from "lucide-react";
import apiClient from "@/services/apiClient";
import { uploadImage } from "@/services/uploadService";
import useCategorias from "@/hooks/useCategorias";
import { Input } from "@/components/ui";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { isRichTextEmpty, sanitizeRichText } from "@/utils/richText";

const CATEGORIA_ICON_MAP = [
  { keys: ["luz", "electric", "corte"], Icon: Zap },
  { keys: ["agua", "water", "cañería"], Icon: Droplets },
  { keys: ["seguridad", "robo", "crimen"], Icon: ShieldAlert },
  { keys: ["salud", "médico", "hospital"], Icon: HeartPulse },
  { keys: ["obra", "construcción", "vial"], Icon: HardHat },
  { keys: ["residuo", "basura", "limpieza"], Icon: Trash2 },
  { keys: ["alerta", "peligro", "urgente"], Icon: AlertTriangle },
  { keys: ["transporte", "colectivo", "bus"], Icon: Bus },
  { keys: ["ruido", "sonido"], Icon: Volume2 },
  { keys: ["info", "aviso", "general"], Icon: Info },
];

function CatIcon({ nombre }) {
  const lower = nombre?.toLowerCase() ?? "";
  const match = CATEGORIA_ICON_MAP.find(({ keys }) => keys.some(k => lower.includes(k)));
  const Icon = match?.Icon ?? Megaphone;
  return <Icon size={20} />;
}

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
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);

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
    try {
      // Subir imagen si existe
      let imagenUrl = null;
      if (imagenFile) {
        try {
          const upData = await uploadImage(imagenFile);
          if (upData?.ok && upData?.url) {
            imagenUrl = upData.url;
          } else {
            setError(upData?.mensaje || "Error al subir la imagen adjunta. Intente nuevamente.");
            setEnviando(false);
            return;
          }
        } catch (uploadErr) {
          setError(uploadErr?.response?.data?.mensaje || "Error al subir la imagen adjunta a Cloudinary.");
          setEnviando(false);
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

      setExito(true);
      setTimeout(() => router.push("/institucion/comunicados"), 1500);
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  if (exito) {
    return (
      <div className="inst-nuevo-page">
        <div className="inst-exito-card">
          <CheckCircle size={48} color="#16a34a" />
          <h2>¡Comunicado guardado!</h2>
          <p>Redirigiendo a tus comunicados…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-2 sm:py-4 pb-20 sm:pb-8">
      {/* Contenedor principal del formulario integrado */}
      <div className="bg-surface rounded-2xl border border-border shadow-xs p-5 sm:p-7 md:p-8">
        
        {/* Encabezado integrado dentro de la card */}
        <div className="mb-6 pb-4 border-b border-border">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg-muted hover:text-fg transition-colors cursor-pointer mb-3"
            aria-label="Volver a la pantalla anterior"
          >
            <ArrowLeft size={14} />
            <span>Volver</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-fg tracking-tight">
            Nuevo comunicado
          </h1>
          <p className="text-xs sm:text-sm text-fg-muted mt-1 leading-relaxed">
            Informa a la comunidad de manera oficial y transparente.
          </p>
        </div>

        <div className="space-y-6">
        {/* Título */}
        <Input
          id="titulo-comunicado"
          label="Título del comunicado"
          required
          placeholder="Ej. Nuevo plan de asfalto en zona centro…"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={200}
          helperText={`${titulo.length}/200`}
          className="border-[1.5px] border-border hover:border-border-strong"
        />

        {/* Contenido */}
        <div className="inst-form-group">
          <label className="inst-form-label">
            Contenido <span className="inst-required">*</span>
          </label>
          <RichTextEditor
            value={descripcion}
            onChange={setDescripcion}
            placeholder="Detalla la información aquí…"
          />
        </div>

        {/* Categoría */}
        <div className="inst-form-group">
          <label className="inst-form-label">
            Categoría <span className="inst-required">*</span>
          </label>
          {errorCats ? (
            <p className="inst-form-error">No se pudieron cargar las categorías. Verificá la conexión con el servidor.</p>
          ) : categorias.length === 0 ? (
            <p className="inst-form-hint">Cargando categorías…</p>
          ) : (
            <div className="inst-categoria-grid">
              {categorias.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  className={`inst-categoria-card ${categoriaId === cat.id ? "selected" : ""}`}
                  onClick={() => setCategoriaId(cat.id)}
                >
                  <span className="inst-cat-icon"><CatIcon nombre={cat.nombre} /></span>
                  <span className="inst-cat-label">{cat.nombre}</span>
                  {categoriaId === cat.id && (
                    <CheckCircle size={16} className="inst-cat-check" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Imagen (opcional) */}
        <div className="inst-form-group">
          <label className="inst-form-label">
            Imagen o Banner <span className="inst-form-hint-inline">(Opcional)</span>
          </label>
          {imagenPreview ? (
            <div className="inst-img-preview-wrap" style={{ position: "relative", width: "100%", height: "200px" }}>
              <Image src={imagenPreview} alt="Preview" fill unoptimized style={{ objectFit: "cover", borderRadius: "8px" }} />
              <button className="inst-img-remove-btn" onClick={quitarImagen} type="button" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}>
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="inst-img-drop-zone">
              <ImageIcon size={32} color="#9ca3af" />
              <p>Haga clic o arrastre un archivo aquí</p>
              <span className="inst-img-hint">JPG, PNG, GIF hasta 5MB</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImagen}
              />
            </label>
          )}
        </div>

        {/* Error */}
        {error && <p className="inst-form-error">{error}</p>}

        {/* Acciones */}
        <div className="inst-form-actions">
          <button
            className="inst-btn-secondary"
            type="button"
            disabled={enviando}
            onClick={() => publicar("borrador")}
          >
            Guardar borrador
          </button>
          <button
            className="inst-btn-primary"
            type="button"
            disabled={enviando}
            onClick={() => publicar("publicado")}
          >
            {enviando ? "Publicando…" : "Publicar comunicado"}
          </button>
        </div>
      </div>
    </div>
  </div>
  );
}
