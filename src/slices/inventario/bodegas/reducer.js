import { createSlice } from "@reduxjs/toolkit";
import {
  getBodegas,
  createBodega,
  updateBodega,
  toggleBodega,
} from "./thunk";
import { BODEGAS_MOCK } from "../../../helpers/catalogosInventario";

const initialState = {
  bodegas: [...BODEGAS_MOCK],
  loading: false,
  error: null,
};

const bodegasSlice = createSlice({
  name: "bodegas",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getBodegas.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(getBodegas.fulfilled, (s, a) => {
        s.loading = false;
        s.bodegas = a.payload;
      })
      .addCase(getBodegas.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(createBodega.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(createBodega.fulfilled, (s, a) => {
        s.loading = false;
        s.bodegas.push(a.payload);
      })
      .addCase(createBodega.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(updateBodega.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(updateBodega.fulfilled, (s, a) => {
        s.loading = false;
        const i = s.bodegas.findIndex((b) => b.id === a.payload.id);
        if (i >= 0) s.bodegas[i] = a.payload;
      })
      .addCase(updateBodega.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(toggleBodega.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(toggleBodega.fulfilled, (s, a) => {
        s.loading = false;
        const b = s.bodegas.find((x) => x.id === a.payload.id);
        if (b) b.activo = a.payload.activo;
      })
      .addCase(toggleBodega.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
  },
});

export default bodegasSlice.reducer;
