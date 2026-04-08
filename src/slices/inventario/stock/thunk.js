import { createAsyncThunk } from "@reduxjs/toolkit";

const delay = () => new Promise((r) => setTimeout(r, 500));

export const getStock = createAsyncThunk(
  "inventarioStock/getAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      await delay();
      return getState().InventarioStock.stock;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const actualizarStock = createAsyncThunk(
  "inventarioStock/replace",
  async (nuevoArreglo, { rejectWithValue }) => {
    try {
      await delay();
      return nuevoArreglo;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);
