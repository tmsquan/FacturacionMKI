import { createSlice } from "@reduxjs/toolkit";
import { getStock, actualizarStock } from "./thunk";
import { STOCK_MOCK } from "../../../helpers/catalogosInventario";

const initialState = {
  stock: STOCK_MOCK.map((r) => ({ ...r })),
  loading: false,
  error: null,
};

function matchEntry(s, productoId, varianteId, bodegaId) {
  const v1 = s.varianteId == null ? null : s.varianteId;
  const v2 = varianteId == null ? null : varianteId;
  return (
    s.productoId === productoId &&
    v1 === v2 &&
    s.bodegaId === bodegaId
  );
}

const stockSlice = createSlice({
  name: "inventarioStock",
  initialState,
  reducers: {
    sumarStock(state, action) {
      const { productoId, varianteId, bodegaId, cantidad } = action.payload;
      const entry = state.stock.find((s) =>
        matchEntry(s, productoId, varianteId, bodegaId)
      );
      if (entry) {
        entry.cantidad += cantidad;
      } else {
        const nextId =
          Math.max(0, ...state.stock.map((x) => x.id)) + 1;
        state.stock.push({
          id: nextId,
          productoId,
          varianteId: varianteId ?? null,
          bodegaId,
          cantidad,
        });
      }
    },
    restarStock(state, action) {
      const { productoId, varianteId, bodegaId, cantidad } = action.payload;
      const entry = state.stock.find((s) =>
        matchEntry(s, productoId, varianteId, bodegaId)
      );
      if (entry) {
        entry.cantidad = Math.max(0, entry.cantidad - cantidad);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getStock.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(getStock.fulfilled, (s, a) => {
        s.loading = false;
        s.stock = a.payload;
      })
      .addCase(getStock.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(actualizarStock.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(actualizarStock.fulfilled, (s, a) => {
        s.loading = false;
        s.stock = a.payload;
      })
      .addCase(actualizarStock.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
  },
});

export const { sumarStock, restarStock } = stockSlice.actions;
export default stockSlice.reducer;
