"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import { Alert, Button, Input, Select } from "@/components/ui";
import UsuarioPhotoUpload from "./UsuarioPhotoUpload";

const OPCIONES_ROL = [
  { value: "ciudadano", label: "Ciudadano (Acceso comunitario regular)" },
  { value: "admin", label: "Administrador (Acceso total a la plataforma)" },
];

const OPCIONES_ESTADO = [
  { value: "activo", label: "Activo (Habilitado)" },
  { value: "inactivo", label: "Inactivo (Deshabilitado)" },
];

export default function UsuarioForm() {
  const router = useRouter();

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "ciudadano",
    id_ciudad: "",
    estado: "activo",
    foto: null,
  });

  const [ciudades, setCiudades] = useState([]);
  const [loadingCiudades, setLoadingCiudades] = useState(true);

  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [uploadingFoto, setUploadingFoto] = useState(false);

  // Cargar catálogo de ciudades activas
  useEffect(() => {
    let isMounted = true;
    async function cargarCiudades() {
      try {
        const res = await apiClient.get("/ciudades");
        if (res.data?.ok && isMounted) {
          const lista = Array.isArray(res.data.data) ? res.data.data : [];
          setCiudades(lista);
          // Si hay ciudades y el usuario no seleccionó, predeterminar la primera
          if (lista.length > 0 && !form.id_ciudad) {
            setForm((prev) => ({ ...prev, id_ciudad: String(lista[0].id || lista[0].id_ciudad) }));
          }
        }
      } catch (err) {
        console.error("Error al cargar localidades para alta de usuario:", err);
      } finally {
        if (isMounted) setLoadingCiudades(false);
      }
    }

    cargarCiudades();
    return () => {
      isMounted = false;
    };
  }, []);

  function handleInputChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setApiError("");
    setInfoMessage("");
  }

  function validate() {
    const errs = {};
    if (!form.nombre.trim()) {
      errs.nombre = "El nombre completo es obligatorio.";
    } else if (form.nombre.trim().length < 2) {
      errs.nombre = "El nombre debe tener al menos 2 caracteres.";
    }

    if (!form.email.trim()) {
      errs.email = "El correo electrónico es obligatorio.";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = "Ingresá un formato de correo electrónico válido.";
    }

    if (!form.password) {
      errs.password = "La contraseña es obligatoria para nuevos usuarios.";
    } else if (form.password.length < 8) {
      errs.password = "La contraseña debe tener al menos 8 caracteres.";
    }

    if (form.rol === "ciudadano" && !form.id_ciudad) {
      errs.id_ciudad = "Seleccioná la localidad de residencia.";
    }

    return errs;
  }

  async function handleFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const urlPreview = URL.createObjectURL(file);
    setPreview(urlPreview);

    setUploadingFoto(true);
    setApiError("");
    setInfoMessage("");

    try {
      const formData = new FormData();
      formData.append("foto", file);

      const res = await apiClient.post(`/admin/upload/foto`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.ok && res.data.url) {
        setForm((prev) => ({ ...prev, foto: res.data.url }));
        setInfoMessage("Foto cargada correctamente. Al crear el usuario se confirmará la asignación.");
      } else {
        setApiError(res.data?.mensaje || "No se pudo subir la foto de perfil.");
      }
    } catch (err) {
      setApiError(err.response?.data?.mensaje || "Error de conexión al subir la imagen.");
    } finally {
      setUploadingFoto(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setApiError("");
    setInfoMessage("");

    try {
      const payload = {
        nombre: form.nombre.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        rol: form.rol,
        estado: form.estado,
        foto: form.foto,
        // El administrador no tiene datos de residencia.
        id_ciudad: form.rol === "ciudadano" ? parseInt(form.id_ciudad, 10) : null,
      };

      const res = await apiClient.post(`/admin/usuarios`, payload);

      if (res.data?.ok) {
        toast.success("Usuario creado correctamente.");
        router.push("/admin/users");
      } else {
        setApiError(res.data?.mensaje || "No se pudo registrar el usuario.");
      }
    } catch (err) {
      setApiError(
        err.response?.data?.mensaje ||
          "Ocurrió un error al procesar el alta de usuario en el servidor."
      );
    } finally {
      setLoading(false);
    }
  }

  const opcionesCiudades = ciudades.map((c) => ({
    value: String(c.id || c.id_ciudad),
    label: c.provincia ? `${c.nombre} (${c.provincia})` : c.nombre,
  }));

  return (
    <div className="space-y-6">
      {apiError && <Alert tone="danger">{apiError}</Alert>}
      {infoMessage && <Alert tone="success">{infoMessage}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cabecera visual con foto de perfil */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-border">
          <UsuarioPhotoUpload
            preview={preview}
            uploading={uploadingFoto}
            onFileSelect={handleFoto}
          />

          <div className="text-center sm:text-left min-w-0">
            <h2 className="text-heading-sm text-fg m-0">Foto de perfil</h2>
            <p className="text-caption text-fg-muted m-0 mt-0.5">
              Opcional. Podés subir una imagen de perfil para identificar la cuenta.
            </p>
          </div>
        </div>

        {/* Campos principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nombre completo"
            required
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={(e) => handleInputChange("nombre", e.target.value)}
            placeholder="Ej: Laura Gómez"
            error={errors.nombre}
            containerClassName="sm:col-span-2"
          />

          <Input
            label="Correo electrónico"
            required
            type="email"
            name="email"
            value={form.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            placeholder="usuario@ejemplo.com"
            error={errors.email}
            containerClassName="sm:col-span-2"
          />

          <Input
            label="Contraseña inicial"
            required
            type="password"
            name="password"
            value={form.password}
            onChange={(e) => handleInputChange("password", e.target.value)}
            placeholder="Mínimo 8 caracteres"
            error={errors.password}
            containerClassName="sm:col-span-2"
          />

          <div className="space-y-1.5">
            <Select
              label="Rol de acceso"
              required
              value={form.rol}
              onChange={(val) => handleInputChange("rol", val)}
              options={OPCIONES_ROL}
            />
            <p className="text-caption text-fg-muted m-0 leading-relaxed pt-0.5">
              El alta de cuentas institucionales se canaliza mediante el padrón formal para asegurar su asignación territorial y datos fiscales.
            </p>
          </div>

          {form.rol === "ciudadano" && (
            <div className="space-y-1.5">
              <Select
                label="Localidad de residencia"
                required
                value={form.id_ciudad}
                onChange={(val) => handleInputChange("id_ciudad", val)}
                options={opcionesCiudades}
                error={errors.id_ciudad}
                disabled={loadingCiudades}
                placeholder={loadingCiudades ? "Cargando localidades..." : "Seleccionar localidad"}
              />
              <p className="text-caption text-fg-muted m-0 leading-relaxed pt-0.5">
                Vincula la comunidad local del usuario para su experiencia ciudadana.
              </p>
            </div>
          )}

          <Select
            label="Estado inicial de la cuenta"
            required
            value={form.estado}
            onChange={(val) => handleInputChange("estado", val)}
            options={OPCIONES_ESTADO}
            containerClassName="sm:col-span-2"
          />
        </div>

        {/* Acciones de Guardar / Cancelar */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("/admin/users")}
            disabled={loading || uploadingFoto}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={uploadingFoto}
            loading={loading}
            loadingText="Creando usuario..."
            leftIcon={<UserPlus size={15} />}
          >
            Crear usuario
          </Button>
        </div>
      </form>
    </div>
  );
}
