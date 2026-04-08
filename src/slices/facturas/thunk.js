import { createAsyncThunk } from "@reduxjs/toolkit";
import { registrarSalidaVenta } from "../inventario/movimientos/thunk";

const delay = () => new Promise((r) => setTimeout(r, 500));

function simularDte(tipoDte, id) {
  const numeroControl = `DTE-${tipoDte}-M001P001-${String(id).padStart(15, "0")}`;
  const codigoGeneracion =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().toUpperCase()
      : `${Date.now()}-MOCK-UUID`.toUpperCase();
  const selloRecibido =
    Math.random().toString(36).substring(2, 34).toUpperCase() + "...";
  const now = new Date();
  const fechaEmision = now.toISOString().slice(0, 10);
  const horaEmision = now.toTimeString().slice(0, 8);
  return {
    numeroControl,
    codigoGeneracion,
    selloRecibido,
    fechaEmision,
    horaEmision,
    ambiente: "00",
    estado: "PROCESADO",
  };
}

export const getFacturas = createAsyncThunk(
  "facturas/getAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      await delay();
      return getState().Facturas.facturas;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

/** Guarda borrador (PENDIENTE). Si payload.id existe, actualiza; si no, crea nuevo id. */
export const guardarBorradorFactura = createAsyncThunk(
  "facturas/borrador",
  async (payload, { getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Facturas.facturas;
      let id = payload.id;
      if (!id) {
        id = Math.max(0, ...list.map((f) => f.id)) + 1;
      }
      return {
        ...payload,
        id,
        estado: "PENDIENTE",
        ambiente: payload.ambiente || "00",
      };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

/** Emite DTE simulado (PROCESADO). */
export const emitirFactura = createAsyncThunk(
  "facturas/emitir",
  async (payload, { dispatch, getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Facturas.facturas;
      let id = payload.id;
      if (!id) {
        id = Math.max(0, ...list.map((f) => f.id)) + 1;
      }
      const dte = simularDte(payload.tipoDte || "01", id);
      const result = {
        ...payload,
        id,
        ...dte,
      };

      const productos = getState().Productos.productos;
      const items = result.items || [];
      for (const item of items) {
        const pid = item.productoId;
        if (pid == null) continue;
        const producto = productos.find((p) => p.id === pid);
        if (
          producto &&
          producto.gestionaStock &&
          producto.tipoInventario === "bien"
        ) {
          try {
            await dispatch(
              registrarSalidaVenta({
                productoId: pid,
                varianteId: item.varianteId ?? null,
                bodegaOrigenId: 1,
                cantidad: item.cantidad,
                referencia: result.numeroControl,
                facturaId: id,
              })
            ).unwrap();
          } catch (err) {
            console.warn("[emitirFactura] Stock:", err);
          }
        }
      }

      return result;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);
