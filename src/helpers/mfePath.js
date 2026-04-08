// helpers/mfePath.js

const isExternal = (s) =>
  /^https?:\/\//i.test(s) ||
  s.startsWith("mailto:") ||
  s.startsWith("tel:") ||
  s.startsWith("ftp://");

const normalizeBase = (base) => {
  if (!base) return "";
  let b = String(base).trim();
  if (!b) return "";
  if (!b.startsWith("/")) b = "/" + b;
  if (b.length > 1 && b.endsWith("/")) b = b.slice(0, -1);
  return b;
};

export const getMfeBasePath = () => {
  const base = typeof window !== "undefined" ? window.__MFE_CONTEXT__?.shellBasePath : "";
  return normalizeBase(base);
};

/**
 * Prefija una ruta con el basePath del Shell cuando corre como MFE.
 * - Standalone -> devuelve la ruta tal cual.
 * - MFE -> devuelve `${basePath}${path}`
 *
 * Soporta:
 * - string: "/foo"
 * - object: { pathname, search, hash, state }
 */
export const withMfeBase = (to) => {
  const base = getMfeBasePath();

  // Standalone (sin basePath)
  if (!base) return to;

  // Soporta "to" como objeto (react-router)
  if (to && typeof to === "object") {
    const pathname = to.pathname ?? "";
    return { ...to, pathname: withMfeBase(pathname) };
  }

  const raw = (to ?? "").toString();
  if (!raw) return raw;

  // Hash-only, externos, etc.
  if (raw.startsWith("#") || isExternal(raw)) return raw;

  // Normalizar path
  const path = raw.startsWith("/") ? raw : `/${raw}`;

  // Evitar doble prefijo
  if (path === base || path.startsWith(`${base}/`)) return path;

  return `${base}${path}`;
};
