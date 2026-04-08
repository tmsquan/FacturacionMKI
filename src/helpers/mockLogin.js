/**
 * Login y menú simulados (sin API). Se activa con:
 * - REACT_APP_DEFAULTAUTH=fake  (ya en .env.development), o
 * - REACT_APP_MOCK_LOGIN=true  (en CRA el nombre DEBE llevar prefijo REACT_APP_)
 *
 * Nota: variables sin prefijo REACT_APP_ no existen en el bundle del navegador.
 */
export function isMockAuthEnabled() {
  const mockLogin = String(process.env.REACT_APP_MOCK_LOGIN || "")
    .trim()
    .toLowerCase();
  const mockOn = mockLogin === "true" || mockLogin === "1" || mockLogin === "yes";
  return process.env.REACT_APP_DEFAULTAUTH === "fake" || mockOn;
}

/** Respuesta tipo backend para Redux / AuthProtected */
export function buildMockLoginPayload(values) {
  const username = (values?.username || "demo").trim() || "demo";
  const token = `MOCK.${encodeURIComponent(username)}.${Date.now()}`;

  const user = {
    id_usuario: 1,
    usuario: username,
    nombre: "Usuario demo",
    carnet: "000000",
    id_rol: 1,
    rol: "DEMO",
    state: 1,
    token,
    usr_superusuario: true,
    __mockAuth: true,
  };

  return { user, token };
}

/**
 * Filas estilo API de menús (opm_* / mod_*). getModulos() deja una por mod_codigo.
 * Jerarquía: opm_opcion_padre === 0 es raíz del módulo; hijos apuntan a opm_codigo del padre.
 */
export const MOCK_MENU_API_DATA = [
  {
    mod_codigo: 1,
    mod_nombre: "General",
    mod_icono: "ri-dashboard-2-line",
    mod_dashboard: "/dashboard",
    opm_codigo: 101,
    opm_padre: 0,
    opm_nombre: "Inicio",
    opm_opcion_padre: 0,
    opm_ensamble_url: "/dashboard",
    opm_codmod: 1,
    opm_activo: 1,
  },
  {
    mod_codigo: 1,
    mod_nombre: "General",
    mod_icono: "ri-dashboard-2-line",
    mod_dashboard: "/dashboard",
    opm_codigo: 102,
    opm_padre: 0,
    opm_nombre: "Starter",
    opm_opcion_padre: 101,
    opm_ensamble_url: "/start",
    opm_codmod: 1,
    opm_activo: 1,
  },
  {
    mod_codigo: 99,
    mod_nombre: "Talento Humano",
    mod_icono: "ri-team-line",
    mod_dashboard: "/pendientesactualizacion",
    opm_codigo: 901,
    opm_padre: 0,
    opm_nombre: "Talento Humano",
    opm_opcion_padre: 0,
    opm_ensamble_url: "/pendientesactualizacion",
    opm_codmod: 99,
    opm_activo: 1,
  },
  {
    mod_codigo: 99,
    mod_nombre: "Talento Humano",
    mod_icono: "ri-team-line",
    mod_dashboard: "/pendientesactualizacion",
    opm_codigo: 902,
    opm_padre: 0,
    opm_nombre: "Pendientes actualización",
    opm_opcion_padre: 901,
    opm_ensamble_url: "/pendientesactualizacion",
    opm_codmod: 99,
    opm_activo: 1,
  },
  {
    mod_codigo: 99,
    mod_nombre: "Talento Humano",
    mod_icono: "ri-team-line",
    mod_dashboard: "/pendientesactualizacion",
    opm_codigo: 903,
    opm_padre: 0,
    opm_nombre: "Catálogo unidades",
    opm_opcion_padre: 901,
    opm_ensamble_url: "/catalogounidades",
    opm_codmod: 99,
    opm_activo: 1,
  },
  {
    mod_codigo: 99,
    mod_nombre: "Talento Humano",
    mod_icono: "ri-team-line",
    mod_dashboard: "/pendientesactualizacion",
    opm_codigo: 904,
    opm_padre: 0,
    opm_nombre: "Personal (grid)",
    opm_opcion_padre: 901,
    opm_ensamble_url: "/gridpersonal",
    opm_codmod: 99,
    opm_activo: 1,
  },
  {
    mod_codigo: 99,
    mod_nombre: "Talento Humano",
    mod_icono: "ri-team-line",
    mod_dashboard: "/pendientesactualizacion",
    opm_codigo: 905,
    opm_padre: 0,
    opm_nombre: "Expediente personal",
    opm_opcion_padre: 901,
    opm_ensamble_url: "/expedientepersonal",
    opm_codmod: 99,
    opm_activo: 1,
  },
  {
    mod_codigo: 88,
    mod_nombre: "Facturación",
    mod_icono: "ri-bill-line",
    mod_dashboard: "/facturacion/facturas",
    opm_codigo: 801,
    opm_padre: 0,
    opm_nombre: "Facturación electrónica",
    opm_opcion_padre: 0,
    opm_ensamble_url: "/facturacion/facturas",
    opm_codmod: 88,
    opm_activo: 1,
  },
  {
    mod_codigo: 88,
    mod_nombre: "Facturación",
    mod_icono: "ri-bill-line",
    mod_dashboard: "/facturacion/facturas",
    opm_codigo: 802,
    opm_padre: 0,
    opm_nombre: "Clientes",
    opm_opcion_padre: 801,
    opm_ensamble_url: "/facturacion/clientes",
    opm_codmod: 88,
    opm_activo: 1,
  },
  {
    mod_codigo: 88,
    mod_nombre: "Facturación",
    mod_icono: "ri-bill-line",
    mod_dashboard: "/facturacion/facturas",
    opm_codigo: 803,
    opm_padre: 0,
    opm_nombre: "Productos",
    opm_opcion_padre: 801,
    opm_ensamble_url: "/facturacion/productos",
    opm_codmod: 88,
    opm_activo: 1,
  },
  {
    mod_codigo: 88,
    mod_nombre: "Facturación",
    mod_icono: "ri-bill-line",
    mod_dashboard: "/facturacion/facturas",
    opm_codigo: 804,
    opm_padre: 0,
    opm_nombre: "Facturas",
    opm_opcion_padre: 801,
    opm_ensamble_url: "/facturacion/facturas",
    opm_codmod: 88,
    opm_activo: 1,
  },
];
