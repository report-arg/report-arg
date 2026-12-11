"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { Alert, Button, Modal } from "@/components/ui";
import { createInformePdf } from "@/utils/generateInformePdf";

export default function InformePdfPreviewModal({ informe, institucion, exporting, onClose, onDownload }) {
  const pagesRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function renderPdf() {
      const container = pagesRef.current;
      if (!container) return;

      container.replaceChildren();
      setLoading(true);
      setError("");
      try {
        const [{ getDocument, GlobalWorkerOptions }, doc] = await Promise.all([
          import("pdfjs-dist/legacy/build/pdf.mjs"),
          createInformePdf({ informe, institucion }),
        ]);
        GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const pdf = await getDocument({ data: new Uint8Array(doc.output("arraybuffer")) }).promise;
        if (cancelled) return;

        setPageCount(pdf.numPages);
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          if (cancelled) return;
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = "block h-auto max-h-[calc(100dvh-14rem)] w-auto max-w-full rounded-sm bg-white shadow-card";
          container.appendChild(canvas);
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        }
      } catch (renderError) {
        if (!cancelled) {
          console.error("Error al renderizar vista previa del PDF", renderError);
          setError("No se pudo mostrar la vista previa. Intentá nuevamente.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    renderPdf();
    return () => {
      cancelled = true;
    };
  }, [informe, institucion]);

  return (
    <Modal
      isOpen={true}
      onClose={exporting ? undefined : onClose}
      closeOnBackdrop={!exporting}
      closeOnEscape={!exporting}
      showCloseButton={!exporting}
      title="Vista previa del documento"
      description={`Informe de gestión de reclamos${pageCount ? ` · ${pageCount} página${pageCount === 1 ? "" : "s"}` : ""}`}
      icon={<FileText size={20} />}
      maxWidth="4xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={exporting}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={onDownload}
            disabled={loading || Boolean(error) || exporting}
            loading={exporting}
            loadingText="Descargando..."
            leftIcon={<Download size={15} />}
          >
            Descargar PDF
          </Button>
        </>
      }
    >
      <div className="relative min-h-[280px] max-h-[62dvh] overflow-auto rounded-control border border-border bg-surface-sunken p-3 sm:p-5">
        {loading && (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-body-sm text-fg-muted">
            <Loader2 size={28} className="animate-spin text-primary-fg" />
            <span>Generando vista previa…</span>
          </div>
        )}
        {error ? (
          <Alert tone="danger">{error}</Alert>
        ) : (
          <div ref={pagesRef} className="mx-auto flex w-full flex-col items-center gap-4" />
        )}
      </div>
    </Modal>
  );
}
