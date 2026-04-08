import { createSlice } from "@reduxjs/toolkit";
import {
  getMovimientos,
  crearMovimientoInventario,
  registrarSalidaVenta,
} from "./thunk";
import { MOVIMIENTOS_MOCK } from "../../../helpers/catalogosInventario";

const initialState = {
  movimientos: MOVIMIENTOS_MOCK.map((m) => ({ ...m })),
  loading: false,
  error: null,
};

const movimientosSlice = createSlice({
  name: "inventarioMovimientos",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getMovimientos.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(getMovimientos.fulfilled, (s, a) => {
        s.loading = false;
        s.movimientos = a.payload;
      })
      .addCase(getMovimientos.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(crearMovimientoInventario.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(crearMovimientoInventario.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload) s.movimientos.push(a.payload);
      })
      .addCase(crearMovimientoInventario.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(registrarSalidaVenta.pending, (s) => {
        s.error = null;
      })
      .addCase(registrarSalidaVenta.fulfilled, (s, a) => {
        if (a.payload) s.movimientos.push(a.payload);
      })
      .addCase(registrarSalidaVenta.rejected, (s, a) => {
        s.error = a.payload;
      });
  },
});

export default movimientosSlice.reducer;
