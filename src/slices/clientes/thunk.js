import { createAsyncThunk } from "@reduxjs/toolkit";

const delay = () => new Promise((r) => setTimeout(r, 500));

export const getClientes = createAsyncThunk(
  "clientes/getAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      await delay();
      return getState().Clientes.clientes;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const createCliente = createAsyncThunk(
  "clientes/create",
  async (cliente, { getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Clientes.clientes;
      const nextId = Math.max(0, ...list.map((c) => c.id)) + 1;
      return {
        ...cliente,
        id: nextId,
        activo: cliente.activo !== false,
      };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const updateCliente = createAsyncThunk(
  "clientes/update",
  async (cliente, { rejectWithValue }) => {
    try {
      await delay();
      return cliente;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

export const toggleCliente = createAsyncThunk(
  "clientes/toggle",
  async (id, { getState, rejectWithValue }) => {
    try {
      await delay();
      const list = getState().Clientes.clientes;
      const found = list.find((c) => c.id === id);
      if (!found) return rejectWithValue("Cliente no encontrado");
      return { id, activo: !found.activo };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);
