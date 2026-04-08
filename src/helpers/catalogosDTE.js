/** Catálogos y constantes para UI mock DTE El Salvador (Sigismund DTE). */

export const TIPOS_DOCUMENTO = [
  { value: "36", label: "NIT" },
  { value: "13", label: "DUI" },
  { value: "37", label: "Pasaporte" },
  { value: "03", label: "NIT Extranjero" },
];

export const DEPARTAMENTOS = [
  { value: "01", label: "Ahuachapán" },
  { value: "02", label: "Santa Ana" },
  { value: "03", label: "Sonsonate" },
  { value: "04", label: "Chalatenango" },
  { value: "05", label: "La Libertad" },
  { value: "06", label: "San Salvador" },
  { value: "07", label: "Cuscatlán" },
  { value: "08", label: "La Paz" },
  { value: "09", label: "Cabañas" },
  { value: "10", label: "San Vicente" },
  { value: "11", label: "Usulután" },
  { value: "12", label: "San Miguel" },
  { value: "13", label: "Morazán" },
  { value: "14", label: "La Unión" },
];

/** Clave = código departamento (2 dígitos), valor = municipios { value, label } */
export const MUNICIPIOS = {
  "01": [
    { value: "13", label: "Ahuachapán" },
    { value: "14", label: "Jujutla" },
    { value: "15", label: "Atiquizaya" },
  ],
  "02": [
    { value: "01", label: "Santa Ana" },
    { value: "02", label: "Coatepeque" },
    { value: "03", label: "Chalchuapa" },
  ],
  "03": [
    { value: "01", label: "Sonsonate" },
    { value: "02", label: "Acajutla" },
    { value: "03", label: "Nahuizalco" },
  ],
  "04": [
    { value: "01", label: "Chalatenango" },
    { value: "02", label: "Nueva Concepción" },
    { value: "03", label: "Agua Caliente" },
  ],
  "05": [
    { value: "01", label: "Santa Tecla" },
    { value: "02", label: "Antiguo Cuscatlán" },
    { value: "03", label: "Zaragoza" },
    { value: "04", label: "Nuevo Cuscatlán" },
  ],
  "06": [
    { value: "20", label: "San Salvador Centro" },
    { value: "21", label: "Mejicanos" },
    { value: "22", label: "Delgado" },
    { value: "23", label: "Soyapango" },
    { value: "24", label: "Ilopango" },
    { value: "25", label: "San Marcos" },
  ],
  "07": [
    { value: "01", label: "Cojutepeque" },
    { value: "02", label: "Suchitoto" },
    { value: "03", label: "Tenancingo" },
  ],
  "08": [
    { value: "01", label: "Zacatecoluca" },
    { value: "02", label: "San Pedro Masahuat" },
    { value: "03", label: "Olocuilta" },
  ],
  "09": [
    { value: "01", label: "Sensuntepeque" },
    { value: "02", label: "Ilobasco" },
    { value: "03", label: "Victoria" },
  ],
  "10": [
    { value: "01", label: "San Vicente" },
    { value: "02", label: "Apastepeque" },
    { value: "03", label: "San Sebastián" },
  ],
  "11": [
    { value: "01", label: "Usulután" },
    { value: "02", label: "Jiquilisco" },
    { value: "03", label: "Santiago de María" },
  ],
  "12": [
    { value: "01", label: "San Miguel" },
    { value: "02", label: "Chinameca" },
    { value: "03", label: "Ciudad Barrios" },
  ],
  "13": [
    { value: "01", label: "San Francisco Gotera" },
    { value: "02", label: "Jocoro" },
    { value: "03", label: "Cacaopera" },
  ],
  "14": [
    { value: "01", label: "La Unión" },
    { value: "02", label: "Santa Rosa de Lima" },
    { value: "03", label: "Pasaquina" },
  ],
};

export const TIPOS_ITEM = [
  { value: 1, label: "Bien" },
  { value: 2, label: "Servicio" },
  { value: 3, label: "Ambos" },
  { value: 4, label: "Otros Tributos" },
];

export const UNIDADES_MEDIDA = [
  { value: 59, label: "Unidad" },
  { value: 99, label: "Otro" },
  { value: 58, label: "Pieza" },
  { value: 57, label: "Par" },
];

export const FORMAS_PAGO = [
  { value: "01", label: "Efectivo" },
  { value: "02", label: "Tarjeta Débito" },
  { value: "03", label: "Tarjeta Crédito" },
  { value: "04", label: "Vale/Ticket" },
  { value: "05", label: "Cheque" },
  { value: "99", label: "Otro" },
];

export const CONDICIONES_OPERACION = [
  { value: 1, label: "Contado" },
  { value: 2, label: "Crédito" },
  { value: 3, label: "Otro" },
];

export const EMISOR_MOCK = {
  nit: "06142301831011",
  nrc: "2356497-8",
  nombre: "Sigismund Tecnología S.A. de C.V.",
  nombreComercial: "Sigismund DTE",
  codActividad: "6201",
  descActividad: "Actividades de programación informática",
  tipoEstablecimiento: "01",
  departamento: "06",
  municipio: "20",
  complemento: "Colonia Escalón, Av. Las Magnolias #1024, San Salvador",
  telefono: "22981234",
  correo: "facturacion@sigismund.com.sv",
  codEstableMH: "M001",
  codEstable: "M001",
  codPuntoVentaMH: "P001",
  codPuntoVenta: "P001",
};

const UNIDADES = [
  "",
  "UNO",
  "DOS",
  "TRES",
  "CUATRO",
  "CINCO",
  "SEIS",
  "SIETE",
  "OCHO",
  "NUEVE",
  "DIEZ",
  "ONCE",
  "DOCE",
  "TRECE",
  "CATORCE",
  "QUINCE",
  "DIECISÉIS",
  "DIECISIETE",
  "DIECIOCHO",
  "DIECINUEVE",
  "VEINTE",
];

const DECENAS = [
  "",
  "",
  "VEINTE",
  "TREINTA",
  "CUARENTA",
  "CINCUENTA",
  "SESENTA",
  "SETENTA",
  "OCHENTA",
  "NOVENTA",
];

const CENTENAS = [
  "",
  "CIENTO",
  "DOSCIENTOS",
  "TRESCIENTOS",
  "CUATROCIENTOS",
  "QUINIENTOS",
  "SEISCIENTOS",
  "SETECIENTOS",
  "OCHOCIENTOS",
  "NOVECIENTOS",
];

function letrasMenorMil(n) {
  if (n === 0) return "";
  if (n < 21) return UNIDADES[n];
  if (n === 100) return "CIEN";
  if (n < 100) {
    const d = Math.floor(n / 10);
    const u = n % 10;
    if (d === 2) return u ? `VEINTI${UNIDADES[u]}` : "VEINTE";
    return u ? `${DECENAS[d]} Y ${UNIDADES[u]}` : DECENAS[d];
  }
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const base = CENTENAS[c];
  return resto ? `${base} ${letrasMenorMil(resto)}` : base;
}

function enteroALetras(n) {
  if (n === 0) return "CERO";
  if (n === 1) return "UN";
  if (n < 1000) return letrasMenorMil(n);
  if (n < 1000000) {
    const miles = Math.floor(n / 1000);
    const resto = n % 1000;
    const m =
      miles === 1
        ? "MIL"
        : `${letrasMenorMil(miles)} MIL`;
    return resto ? `${m} ${letrasMenorMil(resto)}` : m;
  }
  const millones = Math.floor(n / 1000000);
  const resto = n % 1000000;
  const m =
    millones === 1
      ? "UN MILLÓN"
      : `${enteroALetras(millones)} MILLONES`;
  return resto ? `${m} ${enteroALetras(resto)}` : m;
}

/** Convierte monto USD a texto tipo DTE (mayúsculas, centavos fracción). */
export function montoALetras(num) {
  const n = Number(num);
  if (!Number.isFinite(n) || n < 0) return "CERO DÓLARES CON 00/100";
  const ent = Math.floor(n);
  const cents = Math.round((n - ent) * 100);
  const le = enteroALetras(ent);
  return `${le} DÓLARES CON ${String(cents).padStart(2, "0")}/100`.toUpperCase();
}

export function labelTipoDte(tipo) {
  if (tipo === "03") return "Comprobante de Crédito Fiscal";
  return "Factura Electrónica";
}

export function abrevTipoDte(tipo) {
  return tipo === "03" ? "CCF" : "FC";
}
