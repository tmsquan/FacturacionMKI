import { createAsyncThunk } from "@reduxjs/toolkit";
import { sumarStock, restarStock } from "../stock/reducer";

const delay = () => new Promise((r) => setTimeout(r, 500));

export function selectStockCantidad(state, productoId, varianteId, bodegaId) {
  const vid = varianteId == null ? null : varianteId;
  const row = state.InventarioStock.stock.find(
    (s) =>
      s.productoId === productoId &&
      (s.varianteId ?? null) === vid &&
      s.bodegaId === bodegaId
  );
  return row ? row.cantidad : 0;
}

export const getMovimientos = createAsyncThunk(
  "inventarioMovimientos/getAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      await delay();
      return getState().InventarioMovimientos.movimientos;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const crearMovimientoInventario = createAsyncThunk(
  "inventarioMovimientos/crear",
  async (payload, { dispatch, getState, rejectWithValue }) => {
    try {
      await delay();
      const {
        tipo,
        subTipo,
        productoId,
        varianteId,
        bodegaOrigenId,
        bodegaDestinoId,
        cantidad,
        referencia,
        observaciones,
      } = payload;
      const vid = varianteId ?? null;
      const qty = Number(cantidad);
      if (!Number.isFinite(qty) || qty <= 0) {
        return rejectWithValue("Cantidad inválida");
      }

      const state = getState();
      if (tipo === "SALIDA") {
        const disp = selectStockCantidad(
          state,
          productoId,
          vid,
          bodegaOrigenId
        );
        if (disp < qty) {
          return rejectWithValue(
            `Stock insuficiente (disponible: ${disp})`
          );
        }
      }
      if (tipo === "TRASLADO") {
        if (bodegaOrigenId === bodegaDestinoId) {
          return rejectWithValue("Origen y destino deben ser distintos");
        }
        const disp = selectStockCantidad(
          state,
          productoId,
          vid,
          bodegaOrigenId
        );
        if (disp < qty) {
          return rejectWithValue(
            `Stock insuficiente en origen (disponible: ${disp})`
          );
        }
      }

      if (tipo === "ENTRADA") {
        dispatch(
          sumarStock({
            productoId,
            varianteId: vid,
            bodegaId: bodegaDestinoId,
            cantidad: qty,
          })
        );
      } else if (tipo === "SALIDA") {
        dispatch(
          restarStock({
            productoId,
            varianteId: vid,
            bodegaId: bodegaOrigenId,
            cantidad: qty,
          })
        );
      } else if (tipo === "TRASLADO") {
        dispatch(
          restarStock({
            productoId,
            varianteId: vid,
            bodegaId: bodegaOrigenId,
            cantidad: qty,
          })
        );
        dispatch(
          sumarStock({
            productoId,
            varianteId: vid,
            bodegaId: bodegaDestinoId,
            cantidad: qty,
          })
        );
      }

      const movs = getState().InventarioMovimientos.movimientos;
      const nextId = Math.max(0, ...movs.map((m) => m.id)) + 1;
      const now = new Date();
      const mov = {
        id: nextId,
        tipo,
        subTipo,
        fecha: now.toISOString().slice(0, 10),
        hora: now.toTimeString().slice(0, 8),
        productoId,
        varianteId: vid,
        bodegaOrigenId: bodegaOrigenId ?? null,
        bodegaDestinoId: bodegaDestinoId ?? null,
        cantidad: qty,
        referencia: referencia || "",
        observaciones: observaciones || "",
        usuarioId: 1,
        facturaId: null,
      };
      return mov;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

/** Sin delay; para emisión de factura (varios ítems seguidos). */
export const registrarSalidaVenta = createAsyncThunk(
  "inventarioMovimientos/salidaVenta",
  async (payload, { dispatch, getState, rejectWithValue }) => {
    try {
      const {
        productoId,
        varianteId,
        bodegaOrigenId,
        cantidad,
        referencia,
        facturaId,
      } = payload;
      const vid = varianteId ?? null;
      const qty = Number(cantidad);
      if (!Number.isFinite(qty) || qty <= 0) {
        return rejectWithValue("Cantidad inválida");
      }
      const state = getState();
      const disp = selectStockCantidad(
        state,
        productoId,
        vid,
        bodegaOrigenId
      );
      if (disp < qty) {
        return rejectWithValue(
          `Stock insuficiente para producto ${productoId}`
        );
      }
      dispatch(
        restarStock({
          productoId,
          varianteId: vid,
          bodegaId: bodegaOrigenId,
          cantidad: qty,
        })
      );
      const movs = getState().InventarioMovimientos.movimientos;
      const nextId = Math.max(0, ...movs.map((m) => m.id)) + 1;
      const now = new Date();
      const mov = {
        id: nextId,
        tipo: "SALIDA",
        subTipo: "VENTA",
        fecha: now.toISOString().slice(0, 10),
        hora: now.toTimeString().slice(0, 8),
        productoId,
        varianteId: vid,
        bodegaOrigenId,
        bodegaDestinoId: null,
        cantidad: qty,
        referencia: referencia || "",
        observaciones: "Salida por facturación electrónica",
        usuarioId: 1,
        facturaId: facturaId ?? null,
      };
      return mov;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);
