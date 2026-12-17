import { Check, ArrowRight, Lock } from "lucide-react";
import { PASOS_SECUENCIA } from "@/utils/claimTimelineUtils";

function getSegmentClass(segIdx, currentIdx, isTerminalResolved) {
  if (isTerminalResolved) return "bg-success-solid";
  if (segIdx < currentIdx - 1) return "bg-success-solid";
  if (segIdx === currentIdx - 1) return "bg-primary";
  return "bg-border";
}

function StepNodeCircle({ isCompleted, isCurrent, isInteractive, isNext, size = "md" }) {
  const dim = size === "sm" ? "w-8 h-8" : "w-9 h-9";
  const checkSize = size === "sm" ? 14 : 16;
  const arrowSize = size === "sm" ? 14 : 15;
  const lockSize = size === "sm" ? 12 : 13;

  if (isCompleted) {
    return (
      <span className={`${dim} rounded-full bg-surface border-2 border-success text-success flex items-center justify-center shadow-xs`}>
        <Check size={checkSize} strokeWidth={2.5} />
      </span>
    );
  }

  if (isCurrent) {
    return (
      <span className={`relative flex ${dim} items-center justify-center rounded-full bg-primary text-white shadow-sm ring-4 ring-primary/20`}>
        <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/40 opacity-75" />
        <span className={`relative ${size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"} rounded-full bg-white`} />
      </span>
    );
  }

  if (isInteractive && isNext) {
    return (
      <span className={`${dim} rounded-full bg-surface border-2 border-primary/40 group-hover:border-primary group-hover:bg-primary-subtle text-primary-fg/70 group-hover:text-primary-fg flex items-center justify-center shadow-xs transition-all`}>
        <ArrowRight size={arrowSize} strokeWidth={2.2} className="group-hover:translate-x-0.5 transition-transform" />
      </span>
    );
  }

  if (isInteractive) {
    return (
      <span className={`${dim} rounded-full bg-surface border border-border text-fg-muted/60 flex items-center justify-center`}>
        <Lock size={lockSize} />
      </span>
    );
  }

  return (
    <span className={`${dim} rounded-full bg-surface border border-border text-fg-muted/40 flex items-center justify-center`}>
      <span className="w-2 h-2 rounded-full bg-border" />
    </span>
  );
}

function StepStatusLabel({ isCompleted, isCurrent, isInteractive, isNext, tiempoEnEstado = "" }) {
  if (isCompleted) {
    return (
      <span className="text-xs font-medium text-success bg-success-subtle px-2.5 py-0.5 rounded-full border border-success-border/70">
        Completado
      </span>
    );
  }

  if (isCurrent) {
    return (
      <div className="flex flex-col items-center sm:items-center">
        <span className="text-xs font-bold text-primary-fg bg-primary-subtle px-2.5 py-0.5 rounded-full border border-primary/30 shadow-2xs">
          Actual
        </span>
        {tiempoEnEstado && (
          <span className="mt-0.5 text-xs text-fg-muted hidden sm:inline">
            {tiempoEnEstado}
          </span>
        )}
      </div>
    );
  }

  if (isInteractive && isNext) {
    return (
      <span className="text-xs font-semibold text-primary-fg bg-primary-subtle/60 group-hover:bg-primary group-hover:text-white px-2.5 py-0.5 rounded-full border border-primary/30 transition-all inline-flex items-center gap-1 shadow-2xs">
        <span>Siguiente</span>
        <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
      </span>
    );
  }

  return (
    <span className="text-xs text-fg-muted">
      {isInteractive ? "Bloqueado" : "Pendiente"}
    </span>
  );
}

/**
 * Línea de avance visual unificada para el ciclo de vida del reclamo.
 * Comparte la misma geometría, iconografía y tokens semánticos en Ciudadano e Institución;
 * la variante `institution` habilita únicamente la interacción sobre el paso siguiente.
 */
export default function ReclamoTimeline({
  estadoActual,
  tiempoEnEstado = "",
  variant = "citizen", // "citizen" | "institution"
  onStepClick = () => {},
}) {
  const currentStepIdx = PASOS_SECUENCIA.findIndex((p) => p.key === estadoActual);
  const isTerminalResolved = estadoActual === "Resuelto";
  const isInteractive = variant === "institution";

  return (
    <>
      {/* Desktop Stepper */}
      <div className="hidden sm:block py-2">
        <div className="relative grid grid-cols-4 gap-2 sm:gap-4">
          {/* Línea conectora segmentada */}
          <div className="absolute z-0 pointer-events-none top-[18px] -translate-y-1/2 left-0 right-0 h-0.5">
            {[0, 1, 2].map((segIdx) => {
              const leftPositions = ["12.5%", "37.5%", "62.5%"];
              const segColor = getSegmentClass(segIdx, currentStepIdx, isTerminalResolved);
              return (
                <div
                  key={segIdx}
                  className={`absolute top-0 h-0.5 transition-colors duration-300 ${segColor}`}
                  style={{ left: leftPositions[segIdx], width: "25%" }}
                />
              );
            })}
          </div>

          {/* Pasos */}
          {PASOS_SECUENCIA.map((paso, idx) => {
            const isCompleted = isTerminalResolved || (currentStepIdx >= 0 && idx < currentStepIdx);
            const isCurrent = !isTerminalResolved && idx === currentStepIdx;
            const isNext = isInteractive && !isTerminalResolved && idx === currentStepIdx + 1;

            return (
              <div
                key={paso.key}
                role={isNext ? "button" : undefined}
                tabIndex={isNext ? 0 : undefined}
                aria-label={isNext ? `Avanzar reclamo a estado ${paso.label}` : undefined}
                onClick={() => isNext && onStepClick(paso.key)}
                onKeyDown={(e) => {
                  if (isNext && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onStepClick(paso.key);
                  }
                }}
                className={`flex flex-col items-center text-center transition-all z-10 px-2 pb-1.5 ${
                  isNext
                    ? "cursor-pointer group hover:bg-primary-subtle/25 rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                    : ""
                }`}
              >
                <div className="relative z-10">
                  <StepNodeCircle
                    isCompleted={isCompleted}
                    isCurrent={isCurrent}
                    isInteractive={isInteractive}
                    isNext={isNext}
                    size="md"
                  />
                </div>
                <h4
                  className={`mt-2.5 text-sm leading-tight ${
                    isCurrent
                      ? "font-bold text-primary-fg"
                      : isNext
                      ? "font-semibold text-fg group-hover:text-primary-fg transition-colors"
                      : isCompleted
                      ? "font-medium text-fg-secondary"
                      : "font-normal text-fg-muted"
                  }`}
                >
                  {paso.label}
                </h4>
                <div className="mt-1.5">
                  <StepStatusLabel
                    isCompleted={isCompleted}
                    isCurrent={isCurrent}
                    isInteractive={isInteractive}
                    isNext={isNext}
                    tiempoEnEstado={tiempoEnEstado}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Stepper */}
      <div className="sm:hidden space-y-1 py-1">
        {PASOS_SECUENCIA.map((paso, idx, arr) => {
          const isCompleted = isTerminalResolved || (currentStepIdx >= 0 && idx < currentStepIdx);
          const isCurrent = !isTerminalResolved && idx === currentStepIdx;
          const isLast = idx === arr.length - 1;
          const isNext = isInteractive && !isTerminalResolved && idx === currentStepIdx + 1;
          const segColor = !isLast ? getSegmentClass(idx, currentStepIdx, isTerminalResolved) : "";

          return (
            <div
              key={paso.key}
              role={isNext ? "button" : undefined}
              tabIndex={isNext ? 0 : undefined}
              aria-label={isNext ? `Avanzar reclamo a estado ${paso.label}` : undefined}
              onClick={() => isNext && onStepClick(paso.key)}
              onKeyDown={(e) => {
                if (isNext && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onStepClick(paso.key);
                }
              }}
              className={`flex items-center gap-3.5 py-1.5 px-2 rounded-xl transition-all ${
                isNext
                  ? "cursor-pointer hover:bg-primary-subtle/25 active:bg-primary-subtle/40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                  : ""
              }`}
            >
              <div className="flex flex-col items-center w-8 shrink-0">
                <div className="relative z-10">
                  <StepNodeCircle
                    isCompleted={isCompleted}
                    isCurrent={isCurrent}
                    isInteractive={isInteractive}
                    isNext={isNext}
                    size="sm"
                  />
                </div>
                {!isLast && <div className={`w-0.5 h-5 my-1 transition-colors ${segColor}`} />}
              </div>
              <div className="flex-1 flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <span
                    className={`text-sm block truncate ${
                      isCurrent
                        ? "font-bold text-primary-fg"
                        : isCompleted
                        ? "font-medium text-fg-secondary"
                        : isNext
                        ? "font-semibold text-fg"
                        : "font-normal text-fg-muted"
                    }`}
                  >
                    {paso.label}
                  </span>
                  {isCurrent && tiempoEnEstado && (
                    <span className="text-xs text-fg-muted">{tiempoEnEstado}</span>
                  )}
                </div>
                <div className="shrink-0">
                  <StepStatusLabel
                    isCompleted={isCompleted}
                    isCurrent={isCurrent}
                    isInteractive={isInteractive}
                    isNext={isNext}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
