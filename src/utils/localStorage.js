const LS_PREFIX = "pandadev.settings";

export const LS_KEYS = {
  EMPLEADO: `${LS_PREFIX}.empleado`,
  PAISES: `${LS_PREFIX}.paises`,
  DEPARTAMENTOS: `${LS_PREFIX}.departamentos`,
  MUNICIPIOS: `${LS_PREFIX}.municipios`,
  ESTADO_CIVIL: `${LS_PREFIX}.estadoCivil`,
  DIPLOMAS: `${LS_PREFIX}.diplomas`,
  PLAZA_HISTORIAL: `${LS_PREFIX}.plazahistorial`,
  TIPOS_DIPLOMAS: `${LS_PREFIX}.tiposDiplomas`,
  TIPOS_SOLICITUDES: `${LS_PREFIX}.tiposSolicitud`,
  INSTITUCIONES: `${LS_PREFIX}.instituciones`
};

function safeLocalStorage() {
  if (typeof window === "undefined" || !window.localStorage) return null;
  return window.localStorage;
}

export function setLS(key, value) {
  const ls = safeLocalStorage();
  if (!ls) return;
  try { ls.setItem(key, JSON.stringify(value)); } catch (e) { console.error(e); }
}

export function getLS(key, fallback = null) {
  const ls = safeLocalStorage();
  if (!ls) return fallback;
  try {
    const raw = ls.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { console.error(e); return fallback; }
}

export function removeLS(key) {
  const ls = safeLocalStorage();
  if (!ls) return;
  try { ls.removeItem(key); } catch {}
}

export function clearSettingsLS() {
  Object.values(LS_KEYS).forEach(removeLS);
}
