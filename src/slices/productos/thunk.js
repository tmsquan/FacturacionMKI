import { createAsyncThunk } from "@reduxjs/toolkit";

const delay = () => new Promise((r) => setTimeout(r, 500));

export const getProductos = createAsyncThunk(
  "productos/getAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      await delay();
      return getState().Productos.productos;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const createProducto = createAsyncThunk(
  "productos/create",
  async (producto, { getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Productos.productos;
      const nextId = Math.max(0, ...list.map((p) => p.id)) + 1;
      const esServicio = Number(producto.tipoItem) === 2;
      const invDefaults = esServicio
        ? {
            tipoInventario: "servicio",
            gestionaStock: false,
            stockMinimo: 0,
            tieneVariantes: false,
            variantes: [],
          }
        : {
            tipoInventario: producto.tipoInventario || "bien",
            gestionaStock: producto.gestionaStock !== false,
            stockMinimo:
              producto.stockMinimo != null ? producto.stockMinimo : 10,
            tieneVariantes: false,
            variantes: [],
          };
      return {
        ...invDefaults,
        ...producto,
        id: nextId,
        activo: producto.activo !== false,
        tipoInventario:
          producto.tipoInventario || invDefaults.tipoInventario,
        gestionaStock:
          producto.gestionaStock !== undefined
            ? producto.gestionaStock
            : invDefaults.gestionaStock,
        stockMinimo: producto.stockMinimo ?? invDefaults.stockMinimo,
        tieneVariantes: producto.tieneVariantes ?? invDefaults.tieneVariantes,
        variantes: producto.variantes ?? invDefaults.variantes,
      };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const updateProducto = createAsyncThunk(
  "productos/update",
  async (producto, { rejectWithValue }) => {
    try {
      await delay();
      return producto;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const updateProductoVariantes = createAsyncThunk(
  "productos/updateVariantes",
  async ({ productoId, variantes }, { rejectWithValue }) => {
    try {
      await delay();
      return { productoId, variantes };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const toggleProducto = createAsyncThunk(
  "productos/toggle",
  async (id, { getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Productos.productos;
      const found = list.find((p) => p.id === id);
      if (!found) return rejectWithValue("Producto no encontrado");
      return { id, activo: !found.activo };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);
