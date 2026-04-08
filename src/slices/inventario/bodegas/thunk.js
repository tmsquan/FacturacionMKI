import { createAsyncThunk } from "@reduxjs/toolkit";

const delay = () => new Promise((r) => setTimeout(r, 500));

export const getBodegas = createAsyncThunk(
  "bodegas/getAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      await delay();
      return getState().Bodegas.bodegas;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const createBodega = createAsyncThunk(
  "bodegas/create",
  async (dto, { getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Bodegas.bodegas;
      const nextId = Math.max(0, ...list.map((b) => b.id)) + 1;
      return {
        ...dto,
        id: nextId,
        activo: dto.activo !== false,
      };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const updateBodega = createAsyncThunk(
  "bodegas/update",
  async (dto, { rejectWithValue }) => {
    try {
      await delay();
      return dto;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const toggleBodega = createAsyncThunk(
  "bodegas/toggle",
  async (id, { getState, rejectWithValue }) => {
    try {
      await delay();
      const b = getState().Bodegas.bodegas.find((x) => x.id === id);
      if (!b) return rejectWithValue("Bodega no encontrada");
      return { id, activo: !b.activo };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);
