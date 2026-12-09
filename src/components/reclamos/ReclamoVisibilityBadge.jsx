import { ShieldAlert, Eye } from "lucide-react";
import Badge from "@/components/ui/Badge";

/**
 * Badge de visibilidad para reclamos (Público / Privado).
 * Utiliza el componente base Badge para consistencia tipográfica,
 * de padding y de radios en toda la aplicación.
 */
export default function ReclamoVisibilityBadge({ visibilidad = "publico", size = "sm", className = "" }) {
  const esPrivado = visibilidad === "privado";

  return (
    <Badge
      variant={esPrivado ? "danger" : "info"}
      size={size}
      className={className}
      icon={
        esPrivado ? (
          <ShieldAlert size={12} className="text-danger shrink-0" />
        ) : (
          <Eye size={12} className="text-info shrink-0" />
        )
      }
    >
      {esPrivado ? "Privado" : "Público"}
    </Badge>
  );
}
