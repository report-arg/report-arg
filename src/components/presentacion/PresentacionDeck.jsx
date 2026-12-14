"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import PresentacionControls from "./PresentacionControls";
import PortadaSlide from "./slides/PortadaSlide";
import ProblemaSlide from "./slides/ProblemaSlide";
import AnalisisSlide from "./slides/AnalisisSlide";
import RolesSlide from "./slides/RolesSlide";
import DemoFlujoSlide from "./slides/DemoFlujoSlide";

const SLIDES = [
  { id: "portada", titulo: "Portada", Componente: PortadaSlide },
  { id: "problema", titulo: "El problema", Componente: ProblemaSlide },
  { id: "analisis", titulo: "Base de análisis y alcance", Componente: AnalisisSlide },
  { id: "roles", titulo: "Ecosistema de roles", Componente: RolesSlide },
  { id: "demo", titulo: "Continuamos en la plataforma", Componente: DemoFlujoSlide },
];
const PROGRESO = ["w-1/5", "w-2/5", "w-3/5", "w-4/5", "w-full"];
const ANCHO = 1280;
const ALTO = 720;
const BARRA = 72;

const indiceDesdeHash = () => Math.max(0, SLIDES.findIndex((s) => `#${s.id}` === window.location.hash));

/** Presentación 16:9: lienzo fijo escalado en escritorio y una columna en mobile. */
export default function PresentacionDeck() {
  const [actual, setActual] = useState(0);
  const escenarioRef = useRef(null);
  const toqueRef = useRef(null);

  const irA = useCallback((n) => {
    const destino = Math.max(0, Math.min(SLIDES.length - 1, n));
    setActual(destino);
    window.history.replaceState(null, "", `#${SLIDES[destino].id}`);
    if (window.innerWidth < 768) window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const sincronizarHash = () => setActual(indiceDesdeHash());
    const ajustarEscala = () => {
      const escala = Math.min((window.innerWidth - 32) / ANCHO, (window.innerHeight - BARRA - 24) / ALTO);
      escenarioRef.current?.style.setProperty("--escala", String(Math.max(0.2, escala)));
    };
    sincronizarHash();
    ajustarEscala();
    window.addEventListener("hashchange", sincronizarHash);
    window.addEventListener("resize", ajustarEscala);
    return () => {
      window.removeEventListener("hashchange", sincronizarHash);
      window.removeEventListener("resize", ajustarEscala);
    };
  }, []);

  useEffect(() => {
    const alPresionar = (e) => {
      if (e.target.closest?.("button, a") && (e.key === " " || e.key === "Enter")) return;
      const acciones = { ArrowRight: actual + 1, PageDown: actual + 1, " ": actual + 1, ArrowLeft: actual - 1, PageUp: actual - 1, Home: 0, End: SLIDES.length - 1 };
      if (e.key in acciones) {
        e.preventDefault();
        irA(acciones[e.key]);
      }
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [actual, irA]);

  const alSoltar = (e) => {
    if (toqueRef.current === null) return;
    const dx = e.changedTouches[0].clientX - toqueRef.current;
    if (Math.abs(dx) > 60) irA(actual + (dx < 0 ? 1 : -1));
    toqueRef.current = null;
  };

  return (
    <div
      className="theme-light min-h-dvh bg-bg pb-[72px] text-fg md:fixed md:inset-0 md:overflow-hidden md:pb-0"
      onTouchStart={(e) => { toqueRef.current = e.touches[0].clientX; }}
      onTouchEnd={alSoltar}
    >
      <div className={cn("fixed left-0 top-0 z-sticky h-1 bg-primary transition-all duration-500", PROGRESO[actual])} />
      <main className="md:fixed md:inset-x-0 md:top-0 md:bottom-[72px] md:grid md:place-items-center">
        <div
          ref={escenarioRef}
          aria-roledescription="presentación"
          aria-label="ReportARG"
          className="relative md:h-[720px] md:w-[1280px] md:shrink-0 md:scale-(--escala) md:overflow-hidden md:rounded-panel md:shadow-floating"
        >
          {SLIDES.map(({ id, titulo, Componente }, i) => (
            <Componente
              key={id}
              id={id}
              activa={i === actual}
              posicion={i - actual}
              numero={i > 0 ? i + 1 : null}
              etiqueta={`${i + 1} de ${SLIDES.length}: ${titulo}`}
            />
          ))}
        </div>
      </main>
      <PresentacionControls slides={SLIDES} actual={actual} onIr={irA} />
    </div>
  );
}
