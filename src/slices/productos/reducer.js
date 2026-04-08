import { createSlice } from "@reduxjs/toolkit";
import {
  getProductos,
  createProducto,
  updateProducto,
  toggleProducto,
  updateProductoVariantes,
} from "./thunk";
import {
  VARIANTES_PRODUCTO_3_MOCK,
  VARIANTES_PRODUCTO_4_MOCK,
} from "../../helpers/catalogosInventario";

const PRODUCTOS_MOCK = [
  {
    id: 1,
    codigo: "PROD-001",
    descripcion: "Servicio de Consultoría TI",
    precio: 500.0,
    tipoItem: 2,
    uniMedida: 99,
    activo: true,
    tipoInventario: "servicio",
    gestionaStock: false,
    stockMinimo: 0,
    tieneVariantes: false,
    variantes: [],
  },
  {
    id: 2,
    codigo: "PROD-002",
    descripcion: "Licencia Software Anual",
    precio: 250.0,
    tipoItem: 2,
    uniMedida: 99,
    activo: true,
    tipoInventario: "servicio",
    gestionaStock: false,
    stockMinimo: 0,
    tieneVariantes: false,
    variantes: [],
  },
  {
    id: 3,
    codigo: "PROD-003",
    descripcion: "Teclado Mecánico USB",
    precio: 85.0,
    tipoItem: 1,
    uniMedida: 59,
    activo: true,
    tipoInventario: "bien",
    gestionaStock: true,
    stockMinimo: 10,
    tieneVariantes: true,
    variantes: [...VARIANTES_PRODUCTO_3_MOCK],
  },
  {
    id: 4,
    codigo: "PROD-004",
    descripcion: "Monitor LED 24 pulgadas",
    precio: 189.99,
    tipoItem: 1,
    uniMedida: 58,
    activo: true,
    tipoInventario: "bien",
    gestionaStock: true,
    stockMinimo: 5,
    tieneVariantes: true,
    variantes: [...VARIANTES_PRODUCTO_4_MOCK],
  },
  {
    id: 5,
    codigo: "PROD-005",
    descripcion: "Cable HDMI 2m (par)",
    precio: 12.5,
    tipoItem: 1,
    uniMedida: 57,
    activo: true,
    tipoInventario: "bien",
    gestionaStock: true,
    stockMinimo: 20,
    tieneVariantes: false,
    variantes: [],
  },
  {
    id: 6,
    codigo: "PROD-006",
    descripcion: "Mantenimiento de servidores mensual",
    precio: 1200.0,
    tipoItem: 2,
    uniMedida: 99,
    activo: false,
    tipoInventario: "servicio",
    gestionaStock: false,
    stockMinimo: 0,
    tieneVariantes: false,
    variantes: [],
  },
  {
    id: 7,
    codigo: "PROD-007",
    descripcion: "Impuesto municipal / otros tributos",
    precio: 15.0,
    tipoItem: 4,
    uniMedida: 59,
    activo: true,
    tipoInventario: "materia_prima",
    gestionaStock: true,
    stockMinimo: 50,
    tieneVariantes: false,
    variantes: [],
  },
];

const initialState = {
  productos: PRODUCTOS_MOCK,
  loading: false,
  error: null,
};

const productosSlice = createSlice({
  name: "productos",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getProductos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductos.fulfilled, (state, action) => {
        state.loading = false;
        state.productos = action.payload;
      })
      .addCase(getProductos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProducto.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProducto.fulfilled, (state, action) => {
        state.loading = false;
        state.productos.push(action.payload);
      })
      .addCase(createProducto.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProducto.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProducto.fulfilled, (state, action) => {
        state.loading = false;
        const i = state.productos.findIndex((p) => p.id === action.payload.id);
        if (i >= 0) {
          const prev = state.productos[i];
          state.productos[i] = {
            ...prev,
            ...action.payload,
            tipoInventario:
              action.payload.tipoInventario ?? prev.tipoInventario,
            gestionaStock:
              action.payload.gestionaStock ?? prev.gestionaStock,
            stockMinimo: action.payload.stockMinimo ?? prev.stockMinimo,
            tieneVariantes:
              action.payload.tieneVariantes ?? prev.tieneVariantes,
            variantes: action.payload.variantes ?? prev.variantes,
          };
        }
      })
      .addCase(updateProducto.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(toggleProducto.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleProducto.fulfilled, (state, action) => {
        state.loading = false;
        const p = state.productos.find((x) => x.id === action.payload.id);
        if (p) p.activo = action.payload.activo;
      })
      .addCase(toggleProducto.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProductoVariantes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProductoVariantes.fulfilled, (state, action) => {
        state.loading = false;
        const { productoId, variantes } = action.payload;
        const p = state.productos.find((x) => x.id === productoId);
        if (p) {
          p.variantes = variantes;
          p.tieneVariantes = variantes.length > 0;
        }
      })
      .addCase(updateProductoVariantes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default productosSlice.reducer;
