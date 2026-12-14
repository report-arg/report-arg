import Image from "next/image";
import { cn } from "@/utils/cn";

const RETRASOS = [
  "[animation-delay:100ms]",
  "[animation-delay:180ms]",
  "[animation-delay:260ms]",
  "[animation-delay:340ms]",
  "[animation-delay:420ms]",
  "[animation-delay:500ms]",
];

/** Clases de entrada escalonada; solo se aplican en la diapositiva activa para que se repitan al volver. */
export const entrada = (activa, orden = 0) =>
  activa &&
  cn(
    "animate-in fade-in slide-in-from-bottom-4 duration-500",
    RETRASOS[Math.min(orden, RETRASOS.length - 1)]
  );

/** Encabezado común: antetítulo, título y bajada. */
export function SlideHeader({ activa, antetitulo, titulo, bajada }) {
  return (
    <header className="flex flex-col gap-3 md:pr-36">
      <span className={cn("inline-flex items-center gap-2 text-label text-primary-fg", entrada(activa, 0))}>
        <span className="size-2 rounded-full bg-accent-yellow" aria-hidden="true" />
        {antetitulo}
      </span>
      <h2 className={cn("text-title md:text-display text-fg text-balance", entrada(activa, 1))}>{titulo}</h2>
      {bajada && <p className={cn("text-body md:text-heading md:font-medium text-fg-muted", entrada(activa, 2))}>{bajada}</p>}
    </header>
  );
}

/**
 * Lienzo de una diapositiva 16:9. En escritorio se apila dentro del escenario escalado;
 * en mobile se muestra solo la activa a altura completa.
 */
export default function SlideFrame({ id, activa, posicion, numero, etiqueta, className = "", children }) {
  return (
    <section
      id={id}
      aria-roledescription="diapositiva"
      aria-label={etiqueta}
      inert={!activa}
      className={cn(
        "relative flex flex-col gap-6 bg-bg px-4 pt-8 pb-6 min-h-[calc(100dvh-72px)]",
        "md:absolute md:inset-0 md:min-h-0 md:gap-7 md:px-[72px] md:pt-14 md:pb-[72px] md:transition-[opacity,translate] md:duration-500 md:ease-standard",
        activa ? "md:opacity-100" : "max-md:hidden md:opacity-0",
        posicion < 0 && "md:-translate-x-6",
        posicion > 0 && "md:translate-x-6",
        className
      )}
    >
      {numero && (
        <div className="flex justify-end md:pointer-events-none md:absolute md:right-[72px] md:top-12">
          <Image src="/logo.png" alt="ReportARG" width={1920} height={1080} className="h-auto w-[96px] md:w-[116px] object-contain" />
        </div>
      )}
      {children}
      {numero && (
        <footer className="mt-auto flex items-center justify-end text-caption text-fg-muted md:absolute md:inset-x-[72px] md:bottom-7">
          <span>{String(numero).padStart(2, "0")}</span>
        </footer>
      )}
    </section>
  );
}
