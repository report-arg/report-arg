"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Share2, Building2, Megaphone } from "lucide-react";
import { getCategoryIcon } from "@/components/brand/icons";
import { fechaExacta } from "@/utils/dateFormatters";
import { toast } from "sonner";
import BaseFeedCard from "./BaseFeedCard";
import ImageViewer from "@/components/ui/ImageViewer";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import RichTextContent from "@/components/ui/RichTextContent";
import { stripHtml } from "@/utils/richText";

function iniciales(nombre) {
  if (!nombre) return "I";
  return nombre.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

async function compartirComunicado({ titulo, descripcion, id }) {
  const url = `${window.location.origin}${window.location.pathname}?comunicado=${id}`;
  const plainDesc = stripHtml(descripcion);
  const text = plainDesc ? plainDesc.slice(0, 100) : titulo;

  if (navigator.share) {
    try {
      await navigator.share({ title: titulo, text, url });
    } catch {
      /* cancelado por el usuario */
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(url);
    toast.success("¡Enlace al comunicado copiado!");
  } catch {
    prompt("Copiá el enlace:", url);
  }
}

export default function ComunicadoFeedCard({ item, priorityImage }) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [lightboxAbierto, setLightboxAbierto] = useState(false);

  const fechaCompleta = fechaExacta(item.fecha_creacion);
  const CategoryIcon = getCategoryIcon(item.categoriaCodigo || item.categoriaNombre, item.categoriaNombre);

  // Cerrar modal con tecla Escape
  useEffect(() => {
    if (!modalAbierto) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setModalAbierto(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalAbierto]);

  const Subtitle = (
    <span title={fechaCompleta}>{fechaCompleta}</span>
  );

  // Identificación única y clara de Comunicado oficial en cabecera
  const HeaderActions = (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-subtle text-primary-fg border border-primary/20 text-xs font-semibold shrink-0">
      <Megaphone size={10} />
      <span>Comunicado oficial</span>
    </span>
  );

  const Badges = item.categoriaNombre && (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-sunken text-fg-secondary text-xs font-semibold border border-border">
      <CategoryIcon size={11} className="text-primary-fg shrink-0" />
      <span>{item.categoriaNombre}</span>
    </span>
  );

  const Footer = (
    <div className="flex items-center justify-end w-full">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          compartirComunicado({ titulo: item.titulo, descripcion: item.descripcion, id: item.id });
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-fg-secondary hover:bg-surface-sunken transition-colors cursor-pointer"
        title="Compartir comunicado"
      >
        <Share2 size={13} />
        <span>Compartir</span>
      </button>
    </div>
  );

  return (
    <>
      <BaseFeedCard
        avatarSrc={item.autorFoto}
        avatarFallback={iniciales(item.autorNombre)}
        title={item.autorNombre || "Institución Oficial"}
        subtitle={Subtitle}
        headerActions={HeaderActions}
        onClickBody={() => setModalAbierto(true)}
        bodyTitle={item.titulo}
        bodyDescription={item.descripcion}
        badges={Badges}
        imageSrc={item.imagen}
        priorityImage={priorityImage}
        footer={Footer}
      />

      {/* Comunicado completo */}
      <Modal
        isOpen={modalAbierto}
        onClose={() => setModalAbierto(false)}
        closeOnEscape={!lightboxAbierto}
        maxWidth="xl"
        title={item.titulo}
        description={
          <span className="flex items-center gap-2 flex-wrap">
            <span className="text-label text-fg">{item.autorNombre || "Institución Oficial"}</span>
            <Badge variant="primary" size="sm" icon={<Megaphone size={12} />}>Oficial</Badge>
            {fechaCompleta && <span>{fechaCompleta}</span>}
          </span>
        }
        icon={
          <span className="relative w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-caption font-bold">
            {item.autorFoto ? (
              <Image src={item.autorFoto} alt="" fill unoptimized className="object-cover" />
            ) : (
              iniciales(item.autorNombre)
            )}
          </span>
        }
        iconBgClass="bg-surface-sunken text-fg-secondary rounded-full border border-border"
      >
        <div className="space-y-4">
          {item.categoriaNombre && (
            <Badge variant="default" pill={false} icon={<CategoryIcon size={12} className="text-primary-fg" />}>
              {item.categoriaNombre}
            </Badge>
          )}

          {item.imagen && (
            <button
              type="button"
              onClick={() => setLightboxAbierto(true)}
              aria-label="Ampliar foto"
              className="relative w-full max-h-[360px] rounded-control overflow-hidden border border-border bg-surface-sunken flex items-center justify-center cursor-zoom-in group focus-visible:outline-2 focus-visible:outline-focus-ring"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imagen}
                alt={item.titulo}
                className="w-full h-auto max-h-[360px] object-contain group-hover:scale-[1.01] transition-transform"
              />
              <span className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-sm bg-black/65 text-white text-xs font-semibold pointer-events-none">
                Ampliar foto
              </span>
            </button>
          )}

          <RichTextContent html={item.descripcion} className="text-body text-fg-secondary" />

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-4 border-t border-border">
            <Button
              variant="secondary"
              leftIcon={<Share2 size={16} />}
              onClick={() => compartirComunicado({ titulo: item.titulo, descripcion: item.descripcion, id: item.id })}
            >
              Compartir
            </Button>
            <Button variant="ghost" onClick={() => setModalAbierto(false)}>
              Cerrar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Lightbox para imagen del modal */}
      {lightboxAbierto && item.imagen && (
        <ImageViewer
          isOpen={lightboxAbierto}
          onClose={() => setLightboxAbierto(false)}
          src={item.imagen}
          alt={item.titulo}
          titulo={item.titulo}
        />
      )}
    </>
  );
}
