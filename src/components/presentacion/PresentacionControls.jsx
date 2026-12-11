import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";

/** Barra inferior: anterior, indicador por diapositiva y siguiente. */
export default function PresentacionControls({ slides, actual, onIr }) {
  const total = slides.length;
  return (
    <nav
      aria-label="Navegación de la presentación"
      className="fixed inset-x-0 bottom-0 z-sticky flex h-[72px] items-center justify-center gap-1 border-t border-border bg-bg px-4 sm:gap-3"
    >
      <Button variant="secondary" size="icon" aria-label="Diapositiva anterior" disabled={actual === 0} onClick={() => onIr(actual - 1)}>
        <ChevronLeft size={20} />
      </Button>
      <div className="flex">
        {slides.map(({ id, titulo }, i) => (
          <Button
            key={id}
            variant="ghost"
            size="icon"
            className="w-7 sm:w-10"
            aria-label={`Ir a la diapositiva ${i + 1}: ${titulo}`}
            aria-current={i === actual ? "step" : undefined}
            onClick={() => onIr(i)}
          >
            <span className={cn("h-2.5 rounded-full transition-all duration-300", i === actual ? "w-6 bg-primary" : "w-2.5 bg-border-strong")} />
          </Button>
        ))}
      </div>
      <span className="min-w-11 text-center text-label text-fg-muted" aria-live="polite">
        {actual + 1} / {total}
      </span>
      <Button size="icon" className="text-on-primary hover:text-on-primary" aria-label="Diapositiva siguiente" disabled={actual === total - 1} onClick={() => onIr(actual + 1)}>
        <ChevronRight size={20} />
      </Button>
    </nav>
  );
}
