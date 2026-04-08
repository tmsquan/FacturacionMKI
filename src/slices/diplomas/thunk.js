// store/diplomas/thunk.js
import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getDiplomasByEmpleado,
  getDiplomaById,
  postCrearDiploma,
  putActualizarDiploma,
  deleteDiploma,
  getTiposDiplomaByCategoria,
  getAllDiplomas
} from "../../helpers/backend_helper";

// Obtener todos los diplomas de un empleado
export const fetchDiplomasByEmpleado = createAsyncThunk(
  "diplomas/fetchByEmpleado",
  async (empleadoId, { rejectWithValue }) => {
    try {
      const response = await getDiplomasByEmpleado(empleadoId);
      return response;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Obtener un diploma específico
export const fetchDiplomaById = createAsyncThunk(
  "diplomas/fetchById",
  async ({ empleadoId, registroId }, { rejectWithValue }) => {
    try {
      const response = await getDiplomaById(empleadoId, registroId);
      return response;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Crear nuevo diploma
export const crearDiploma = createAsyncThunk(
  "diplomas/crear",
  async ({ empleadoId, data }, { rejectWithValue }) => {
    try {
      console.log("🎓 Thunk - Creando diploma:", { empleadoId, data });
      const response = await postCrearDiploma(empleadoId, data);
      console.log("✅ Thunk - Diploma creado:", response);
      return response;
    } catch (error) {
      console.error("❌ Thunk - Error al crear diploma:", error);
      return rejectWithValue(error);
    }
  }
);

// Actualizar diploma existente
export const actualizarDiploma = createAsyncThunk(
  "diplomas/actualizar",
  async ({ empleadoId, registroId, data }, { rejectWithValue }) => {
    try {
      console.log("🎓 Thunk - Actualizando diploma:", { empleadoId, registroId, data });
      const response = await putActualizarDiploma(empleadoId, registroId, data);
      console.log("✅ Thunk - Diploma actualizado:", response);
      return response;
    } catch (error) {
      console.error("❌ Thunk - Error al actualizar diploma:", error);
      return rejectWithValue(error);
    }
  }
);

// Eliminar diploma
export const eliminarDiploma = createAsyncThunk(
  "diplomas/eliminar",
  async ({ empleadoId, registroId }, { rejectWithValue }) => {
    try {
      console.log("🗑️ Thunk - Eliminando diploma:", { empleadoId, registroId });
      const response = await deleteDiploma(empleadoId, registroId);
      console.log("✅ Thunk - Diploma eliminado:", response);
      return { registroId, response };
    } catch (error) {
      console.error("❌ Thunk - Error al eliminar diploma:", error);
      return rejectWithValue(error);
    }
  }
);

// Obtener tipos de diploma por categoría
export const fetchTiposDiplomaByCategoria = createAsyncThunk(
  "diplomas/fetchTiposByCategoria",
  async (categoria, { rejectWithValue }) => {
    try {
      const response = await getTiposDiplomaByCategoria(categoria);
      return response;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Obtener catálogo completo de diplomas
export const fetchAllDiplomas = createAsyncThunk(
  "diplomas/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getAllDiplomas();
      return response;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);