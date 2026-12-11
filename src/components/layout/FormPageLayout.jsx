"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";

/**
 * Contenedor estándar y centrado (`max-w-3xl`) para vistas de formularios de alta y edición.
 * Alinea el encabezado, el botón de regreso y la tarjeta del formulario al mismo ancho,
 * respetando la escala tipográfica y tokens semánticos de ReportARG.
 *
 * @param {Object} props
 * @param {string|React.ReactNode} props.title - Título principal de la pantalla
 * @param {string|React.ReactNode} [props.description] - Subtítulo o bajada explicativa
 * @param {string} [props.backHref] - Ruta explícita para el botón Volver (si se omite, usa router.back())
 * @param {string} [props.backLabel='Volver'] - Texto del botón de regreso
 * @param {React.ReactNode} [props.notice] - Aviso contextual opcional bajo el encabezado
 * @param {'md'|'lg'} [props.size='lg'] - Ancho máximo: 'md' (max-w-2xl) o 'lg' (max-w-3xl)
 * @param {string} [props.className] - Clases adicionales para el contenedor
 * @param {React.ReactNode} props.children - Contenido del formulario
 */
export default function FormPageLayout({
  title,
  description,
  backHref,
  backLabel = "Volver",
  notice,
  size = "lg",
  className = "",
  children,
}) {
  const router = useRouter();
  const maxWidthClass = size === "md" ? "max-w-2xl" : "max-w-3xl";

  return (
    <div className={cn("w-full mx-auto space-y-6 pb-8", maxWidthClass, className)}>
      <section className="space-y-4">
        <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-title text-fg m-0">{title}</h1>
            {description && (
              <p className="text-body-sm text-fg-muted mt-1 mb-0">{description}</p>
            )}
          </div>
          <div className="flex items-center shrink-0">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft size={16} />}
              href={backHref}
              onClick={backHref ? undefined : () => router.back()}
              className="shadow-card"
            >
              {backLabel}
            </Button>
          </div>
        </header>
        {notice}
      </section>

      <Card padding="md" className="p-5 sm:p-7 border-border-strong shadow-raised">
        {children}
      </Card>
    </div>
  );
}
