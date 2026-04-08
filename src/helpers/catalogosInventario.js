/** Catálogos y datos mock de inventario (Sigismund DTE). */

export const TIPOS_INVENTARIO = [
  { value: "bien", label: "Bien Físico" },
  { value: "servicio", label: "Servicio" },
  { value: "materia_prima", label: "Materia Prima / Insumo" },
];

export const TIPOS_MOVIMIENTO = [
  { value: "ENTRADA", label: "Entrada", color: "success" },
  { value: "SALIDA", label: "Salida", color: "danger" },
  { value: "TRASLADO", label: "Traslado", color: "info" },
];

export const SUB_TIPOS_MOVIMIENTO = {
  ENTRADA: [
    { value: "COMPRA", label: "Compra / Recepción" },
    { value: "AJUSTE_POSITIVO", label: "Ajuste Positivo" },
    { value: "DEVOLUCION", label: "Devolución" },
  ],
  SALIDA: [
    { value: "VENTA", label: "Venta" },
    { value: "MERMA", label: "Merma / Daño" },
    { value: "AJUSTE_NEGATIVO", label: "Ajuste Negativo" },
  ],
  TRASLADO: [{ value: "TRASLADO_INTERNO", label: "Traslado Interno" }],
};

export const TALLAS = ["XS", "S", "M", "L", "XL"];
export const COLORES = ["Rojo", "Azul", "Negro", "Blanco", "Verde"];

export const BODEGAS_MOCK = [
  {
    id: 1,
    nombre: "Bodega Central",
    ubicacion: "Colonia Escalón, San Salvador",
    activo: true,
  },
  {
    id: 2,
    nombre: "Bodega Norte",
    ubicacion: "Apopa, San Salvador",
    activo: true,
  },
  {
    id: 3,
    nombre: "Bodega Sur",
    ubicacion: "San Marcos, San Salvador",
    activo: true,
  },
];

/** Variantes iniciales de ejemplo (se copian al producto en reducer). */
export const VARIANTES_PRODUCTO_3_MOCK = [
  {
    id: 1,
    productoId: 3,
    talla: "M",
    color: "Negro",
    sku: "PROD-003-M-NGR",
    activo: true,
  },
  {
    id: 2,
    productoId: 3,
    talla: "L",
    color: "Azul",
    sku: "PROD-003-L-AZU",
    activo: true,
  },
];

export const VARIANTES_PRODUCTO_4_MOCK = [
  {
    id: 3,
    productoId: 4,
    talla: "M",
    color: "Negro",
    sku: "PROD-004-M-NGR",
    activo: true,
  },
];

/** Incluye producto en kardex / inventario aunque venga de persist antiguo sin `gestionaStock`. */
export function productoGestionaStockKardex(p) {
  if (!p) return false;
  if (p.gestionaStock === false) return false;
  if (p.gestionaStock === true) return true;
  if (p.tipoInventario === "servicio") return false;
  return Number(p.tipoItem) !== 2;
}

/** Lista mínima para selects si Redux no devuelve productos con inventario (demo / persist legacy). */
export const PRODUCTOS_KARDEX_SELECT_MOCK = [
  {
    id: 3,
    codigo: "PROD-003",
    descripcion: "Teclado Mecánico USB",
    gestionaStock: true,
    tieneVariantes: true,
    variantes: [...VARIANTES_PRODUCTO_3_MOCK],
  },
  {
    id: 4,
    codigo: "PROD-004",
    descripcion: "Monitor LED 24 pulgadas",
    gestionaStock: true,
    tieneVariantes: true,
    variantes: [...VARIANTES_PRODUCTO_4_MOCK],
  },
  {
    id: 5,
    codigo: "PROD-005",
    descripcion: "Cable HDMI 2m (par)",
    gestionaStock: true,
    tieneVariantes: false,
    variantes: [],
  },
  {
    id: 7,
    codigo: "PROD-007",
    descripcion: "Impuesto municipal / otros tributos",
    gestionaStock: true,
    tieneVariantes: false,
    variantes: [],
  },
];

export const STOCK_MOCK = [
  { id: 1, productoId: 1, varianteId: null, bodegaId: 1, cantidad: 45 },
  { id: 2, productoId: 1, varianteId: null, bodegaId: 2, cantidad: 20 },
  { id: 3, productoId: 1, varianteId: null, bodegaId: 3, cantidad: 8 },
  { id: 4, productoId: 3, varianteId: 1, bodegaId: 1, cantidad: 15 },
  { id: 5, productoId: 3, varianteId: 1, bodegaId: 2, cantidad: 5 },
  { id: 6, productoId: 3, varianteId: 2, bodegaId: 1, cantidad: 8 },
  { id: 7, productoId: 3, varianteId: 2, bodegaId: 3, cantidad: 3 },
  { id: 8, productoId: 4, varianteId: 3, bodegaId: 1, cantidad: 12 },
  { id: 9, productoId: 4, varianteId: 3, bodegaId: 2, cantidad: 6 },
  { id: 10, productoId: 5, varianteId: null, bodegaId: 1, cantidad: 120 },
  { id: 11, productoId: 5, varianteId: null, bodegaId: 2, cantidad: 80 },
  { id: 12, productoId: 5, varianteId: null, bodegaId: 3, cantidad: 40 },
  { id: 13, productoId: 7, varianteId: null, bodegaId: 1, cantidad: 200 },
];

export const MOVIMIENTOS_MOCK = [
  {
    id: 1,
    tipo: "ENTRADA",
    subTipo: "COMPRA",
    fecha: "2024-11-20",
    hora: "09:15:00",
    productoId: 1,
    varianteId: null,
    bodegaOrigenId: null,
    bodegaDestinoId: 1,
    cantidad: 50,
    referencia: "OC-2024-001",
    observaciones: "Compra inicial de inventario",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 2,
    tipo: "SALIDA",
    subTipo: "VENTA",
    fecha: "2024-11-26",
    hora: "13:39:12",
    productoId: 1,
    varianteId: null,
    bodegaOrigenId: 1,
    bodegaDestinoId: null,
    cantidad: 2,
    referencia: "DTE-01-M001P001-000000000000001",
    observaciones: "Salida automática por factura",
    usuarioId: 1,
    facturaId: 1,
  },
  {
    id: 3,
    tipo: "TRASLADO",
    subTipo: "TRASLADO_INTERNO",
    fecha: "2024-11-27",
    hora: "10:00:00",
    productoId: 1,
    varianteId: null,
    bodegaOrigenId: 1,
    bodegaDestinoId: 2,
    cantidad: 10,
    referencia: "TRL-2024-001",
    observaciones: "Reposición Bodega Norte",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 4,
    tipo: "SALIDA",
    subTipo: "MERMA",
    fecha: "2024-11-28",
    hora: "08:30:00",
    productoId: 3,
    varianteId: 1,
    bodegaOrigenId: 1,
    bodegaDestinoId: null,
    cantidad: 1,
    referencia: "MERMA-001",
    observaciones: "Teclado dañado en traslado",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 5,
    tipo: "ENTRADA",
    subTipo: "AJUSTE_POSITIVO",
    fecha: "2024-11-29",
    hora: "14:00:00",
    productoId: 5,
    varianteId: null,
    bodegaOrigenId: null,
    bodegaDestinoId: 1,
    cantidad: 30,
    referencia: "AJ+2024-010",
    observaciones: "Ajuste por conteo físico",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 6,
    tipo: "SALIDA",
    subTipo: "AJUSTE_NEGATIVO",
    fecha: "2024-11-30",
    hora: "11:20:00",
    productoId: 5,
    varianteId: null,
    bodegaOrigenId: 2,
    bodegaDestinoId: null,
    cantidad: 5,
    referencia: "AJ-2024-011",
    observaciones: "Diferencia inventario",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 7,
    tipo: "ENTRADA",
    subTipo: "DEVOLUCION",
    fecha: "2024-12-01",
    hora: "16:45:00",
    productoId: 4,
    varianteId: 3,
    bodegaOrigenId: null,
    bodegaDestinoId: 1,
    cantidad: 2,
    referencia: "DEV-8842",
    observaciones: "Devolución cliente",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 8,
    tipo: "TRASLADO",
    subTipo: "TRASLADO_INTERNO",
    fecha: "2024-12-02",
    hora: "09:00:00",
    productoId: 3,
    varianteId: 2,
    bodegaOrigenId: 1,
    bodegaDestinoId: 3,
    cantidad: 2,
    referencia: "TRL-2024-002",
    observaciones: "Stock sur",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 9,
    tipo: "SALIDA",
    subTipo: "VENTA",
    fecha: "2024-12-03",
    hora: "12:10:00",
    productoId: 5,
    varianteId: null,
    bodegaOrigenId: 1,
    bodegaDestinoId: null,
    cantidad: 15,
    referencia: "VTA-MOST",
    observaciones: "Venta mostrador",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 10,
    tipo: "ENTRADA",
    subTipo: "COMPRA",
    fecha: "2024-12-04",
    hora: "07:50:00",
    productoId: 7,
    varianteId: null,
    bodegaOrigenId: null,
    bodegaDestinoId: 1,
    cantidad: 100,
    referencia: "OC-2024-050",
    observaciones: "Insumos tributos",
    usuarioId: 1,
    facturaId: null,
  },
  {
    id: 11,
    tipo: "SALIDA",
    subTipo: "MERMA",
    fecha: "2025-01-08",
    hora: "10:00:00",
    productoId: 4,
    varianteId: 3,
    bodegaOrigenId: 2,
    bodegaDestinoId: null,
    cantidad: 1,
    referencia: "MERMA-MON",
    observaciones: "Pixel muerto — baja",
    usuarioId: 1,
    facturaId: null,
  },
];

export function labelSubTipo(tipo, subTipo) {
  const list = SUB_TIPOS_MOVIMIENTO[tipo] || [];
  return list.find((s) => s.value === subTipo)?.label || subTipo;
}

export function colorTipoMovimiento(tipo) {
  return TIPOS_MOVIMIENTO.find((t) => t.value === tipo)?.color || "secondary";
}
