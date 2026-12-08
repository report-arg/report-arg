const ALLOWED_TAGS = new Set(["b", "strong", "i", "em", "u", "br", "p", "div", "ul", "ol", "li", "a"]);

function isSafeHref(href) {
  if (!href || typeof href !== "string") return false;
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeLinkUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/")) return trimmed;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return isSafeHref(withProtocol) ? withProtocol : null;
}

function sanitizeNode(node, doc) {
  if (node.nodeType === 3) {
    return doc.createTextNode(node.textContent || "");
  }
  if (node.nodeType !== 1) {
    return doc.createDocumentFragment();
  }

  const tag = node.tagName.toLowerCase();
  if (tag === "script" || tag === "style" || tag === "iframe" || tag === "object") {
    return doc.createDocumentFragment();
  }

  const frag = doc.createDocumentFragment();
  for (const child of Array.from(node.childNodes)) {
    frag.appendChild(sanitizeNode(child, doc));
  }

  if (!ALLOWED_TAGS.has(tag)) {
    return frag;
  }

  const cleanEl = doc.createElement(tag);
  if (tag === "a") {
    const href = node.getAttribute("href");
    if (!isSafeHref(href)) {
      return frag;
    }
    cleanEl.setAttribute("href", href.trim());
    cleanEl.setAttribute("target", "_blank");
    cleanEl.setAttribute("rel", "noopener noreferrer");
  }

  cleanEl.appendChild(frag);
  return cleanEl;
}

/**
 * Sanitiza HTML permitiendo únicamente formato básico (negrita, cursiva, subrayado,
 * saltos de línea, párrafos y enlaces seguros http/https).
 */
export function sanitizeRichText(input) {
  if (!input || typeof input !== "string") return "";

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return input
      .replace(/<(script|style|iframe|object)[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<(?!\/?(?:b|strong|i|em|u|br|p|div|ul|ol|li|a)\b)[^>]+>/gi, "");
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(input, "text/html");
  const container = document.createElement("div");

  for (const child of Array.from(parsed.body.childNodes)) {
    container.appendChild(sanitizeNode(child, document));
  }

  return container.innerHTML.trim();
}

/**
 * Extrae texto plano limpio desde HTML o texto plano.
 */
export function stripHtml(input) {
  if (!input || typeof input !== "string") return "";
  if (typeof window !== "undefined" && typeof DOMParser !== "undefined") {
    const parsed = new DOMParser().parseFromString(input, "text/html");
    return (parsed.body.textContent || "").replace(/\u00a0/g, " ").trim();
  }
  return input.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function isRichTextEmpty(input) {
  return stripHtml(input).length === 0;
}
