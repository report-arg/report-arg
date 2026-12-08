"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Bold, Italic, Underline, List, Link2, Check, X } from "lucide-react";
import { isRichTextEmpty, normalizeLinkUrl, sanitizeRichText } from "@/utils/richText";

/**
 * Editor de texto enriquecido liviano y reutilizable (negrita, cursiva, subrayado y enlaces).
 */
export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "Detalla la información aquí…",
  minHeightClass = "min-h-[140px]",
  maxHeightClass = "max-h-[320px]",
  className = "",
}) {
  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const lastHtmlRef = useRef(null);

  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    unorderedList: false,
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");

  // Sincronizar al montar y cuando cambia el valor externo (ej. al abrir modal con otro comunicado)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const incoming = value ? sanitizeRichText(value) : "";
    if (incoming !== lastHtmlRef.current) {
      el.innerHTML = incoming;
      lastHtmlRef.current = incoming;
    }
  }, [value]);

  const updateToolbarState = useCallback(() => {
    if (typeof document === "undefined") return;
    try {
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        unorderedList: document.queryCommandState("insertUnorderedList"),
      });
    } catch {
      // Ignorar si no hay selección activa
    }
  }, []);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const raw = el.innerHTML;
    const next = isRichTextEmpty(raw) ? "" : sanitizeRichText(raw);
    lastHtmlRef.current = raw;
    onChange?.(next);
    updateToolbarState();
  }, [onChange, updateToolbarState]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const range = savedRangeRef.current;
    if (!range) return false;
    const sel = window.getSelection();
    if (!sel) return false;
    sel.removeAllRanges();
    sel.addRange(range);
    return true;
  };

  const applyCommand = (command) => {
    editorRef.current?.focus();
    document.execCommand(command, false, null);
    emitChange();
  };

  const openLinkPopover = () => {
    saveSelection();
    setLinkError("");
    setLinkUrl("");
    setLinkOpen((prev) => !prev);
  };

  const applyLink = () => {
    const normalized = normalizeLinkUrl(linkUrl);
    if (!normalized) {
      setLinkError("Ingresá una URL válida (ej. https://ejemplo.gob.ar)");
      return;
    }

    editorRef.current?.focus();
    restoreSelection();

    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      document.execCommand("createLink", false, normalized);
    } else {
      const anchor = `<a href="${normalized}" target="_blank" rel="noopener noreferrer">${normalized}</a>`;
      document.execCommand("insertHTML", false, anchor);
    }

    setLinkOpen(false);
    setLinkUrl("");
    setLinkError("");
    emitChange();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData?.getData("text/plain") || "";
    document.execCommand("insertText", false, text);
    emitChange();
  };

  const isEmpty = isRichTextEmpty(value);

  return (
    <div className={`w-full ${className}`}>
      {/* Barra de herramientas */}
      <div className="inst-editor-toolbar !rounded-t-xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyCommand("bold")}
            className={`inst-toolbar-btn ${
              activeFormats.bold ? "!bg-primary/15 !text-primary" : ""
            }`}
            title="Negrita"
            aria-label="Negrita"
            aria-pressed={activeFormats.bold}
          >
            <Bold size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyCommand("italic")}
            className={`inst-toolbar-btn ${
              activeFormats.italic ? "!bg-primary/15 !text-primary" : ""
            }`}
            title="Cursiva"
            aria-label="Cursiva"
            aria-pressed={activeFormats.italic}
          >
            <Italic size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyCommand("underline")}
            className={`inst-toolbar-btn ${
              activeFormats.underline ? "!bg-primary/15 !text-primary" : ""
            }`}
            title="Subrayado"
            aria-label="Subrayado"
            aria-pressed={activeFormats.underline}
          >
            <Underline size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyCommand("insertUnorderedList")}
            className={`inst-toolbar-btn ${
              activeFormats.unorderedList ? "!bg-primary/15 !text-primary" : ""
            }`}
            title="Lista con viñetas"
            aria-label="Lista con viñetas"
            aria-pressed={activeFormats.unorderedList}
          >
            <List size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              openLinkPopover();
            }}
            className={`inst-toolbar-btn ${
              linkOpen ? "!bg-primary/15 !text-primary" : ""
            }`}
            title="Insertar enlace"
            aria-label="Insertar enlace"
            aria-expanded={linkOpen}
          >
            <Link2 size={14} />
          </button>
        </div>
      </div>

      {/* Popover inline para insertar enlace */}
      {linkOpen && (
        <div className="px-3 py-2 bg-surface-subtle border-x border-[var(--home-border)] flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => {
                setLinkUrl(e.target.value);
                if (linkError) setLinkError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyLink();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setLinkOpen(false);
                }
              }}
              placeholder="https://..."
              className="flex-1 min-w-0 text-xs px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface text-text-primary focus:outline-hidden focus:border-primary"
              autoFocus
            />
            <button
              type="button"
              onClick={applyLink}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-primary text-white hover:bg-[var(--color-brand-700)] transition-colors cursor-pointer shrink-0"
            >
              <Check size={13} />
              <span>Aplicar</span>
            </button>
            <button
              type="button"
              onClick={() => setLinkOpen(false)}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface transition-colors cursor-pointer shrink-0"
              aria-label="Cancelar enlace"
            >
              <X size={13} />
            </button>
          </div>
          {linkError && <p className="text-[11px] text-rose-600 m-0">{linkError}</p>}
        </div>
      )}

      {/* Área editable */}
      <div className="relative">
        {isEmpty && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3.5 text-sm text-text-muted/70 select-none"
          >
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={placeholder}
          onInput={emitChange}
          onKeyUp={updateToolbarState}
          onMouseUp={updateToolbarState}
          onFocus={updateToolbarState}
          onPaste={handlePaste}
          className={`w-full ${minHeightClass} ${maxHeightClass} p-3.5 text-sm text-text-primary bg-surface border-[1.5px] border-[var(--home-border)] rounded-b-xl focus:outline-hidden focus:border-primary leading-relaxed overflow-y-auto whitespace-pre-wrap break-words [&_a]:text-primary [&_a]:underline [&_b]:font-bold [&_strong]:font-bold [&_i]:italic [&_em]:italic [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_li]:my-0.5`}
        />
      </div>
    </div>
  );
}
