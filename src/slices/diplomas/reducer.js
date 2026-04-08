// store/diplomas/reducer.js
// Este archivo va en: src/store/diplomas/reducer.js

import { createSlice } from "@reduxjs/toolkit";
import {
  fetchDiplomasByEmpleado,
  fetchDiplomaById,
  crearDiploma,
  actualizarDiploma,
  eliminarDiploma,
  fetchTiposDiplomaByCategoria,
  fetchAllDiplomas
} from "./thunk";

const initialState = {
  diplomas: [],
  diplomaActual: null,
  tiposDiploma: [],
  catalogoDiplomas: [],
  loading: false,
  error: null,
  success: false,
  message: null
};

const diplomaSlice = createSlice({
  name: "diplomas",
  initialState,
  reducers: {
    // Limpiar mensajes y estados
    clearMessages: (state) => {
      state.error = null;
      state.success = false;
      state.message = null;
    },
    // Limpiar diploma actual
    clearDiplomaActual: (state) => {
      state.diplomaActual = null;
    },
    // Reset completo del estado
    resetDiplomaState: (state) => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder
      // ============================================
      // Fetch Diplomas por Empleado
      // ============================================
      .addCase(fetchDiplomasByEmpleado.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiplomasByEmpleado.fulfilled, (state, action) => {
        state.loading = false;
        state.diplomas = action.payload;
        state.error = null;
      })
      .addCase(fetchDiplomasByEmpleado.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.diplomas = [];
      })

      // ============================================
      // Fetch Diploma por ID
      // ============================================
      .addCase(fetchDiplomaById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiplomaById.fulfilled, (state, action) => {
        state.loading = false;
        state.diplomaActual = action.payload;
        state.error = null;
      })
      .addCase(fetchDiplomaById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.diplomaActual = null;
      })

      // ============================================
      // Crear Diploma
      // ============================================
      .addCase(crearDiploma.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
        state.message = null;
      })
      .addCase(crearDiploma.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.message || "Diploma creado exitosamente";
        state.error = null;
        // Opcional: agregar el nuevo diploma a la lista si viene en la respuesta
        if (action.payload.diploma) {
          state.diplomas.push(action.payload.diploma);
        }
      })
      .addCase(crearDiploma.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
        state.message = "Error al crear el diploma";
      })

      // ============================================
      // Actualizar Diploma
      // ============================================
      .addCase(actualizarDiploma.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
        state.message = null;
      })
      .addCase(actualizarDiploma.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.message || "Diploma actualizado exitosamente";
        state.error = null;
        // Actualizar el diploma en la lista
        const index = state.diplomas.findIndex(
          d => d.registroId === action.payload.registroId
        );
        if (index !== -1 && action.payload.diploma) {
          state.diplomas[index] = action.payload.diploma;
        }
      })
      .addCase(actualizarDiploma.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
        state.message = "Error al actualizar el diploma";
      })

      // ============================================
      // Eliminar Diploma
      // ============================================
      .addCase(eliminarDiploma.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
        state.message = null;
      })
      .addCase(eliminarDiploma.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.response.message || "Diploma eliminado exitosamente";
        state.error = null;
        // Remover el diploma de la lista
        state.diplomas = state.diplomas.filter(
          d => d.registroId !== action.payload.registroId
        );
      })
      .addCase(eliminarDiploma.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
        state.message = "Error al eliminar el diploma";
      })

      // ============================================
      // Fetch Tipos de Diploma por Categoría
      // ============================================
      .addCase(fetchTiposDiplomaByCategoria.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTiposDiplomaByCategoria.fulfilled, (state, action) => {
        state.loading = false;
        state.tiposDiploma = action.payload;
        state.error = null;
      })
      .addCase(fetchTiposDiplomaByCategoria.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.tiposDiploma = [];
      })

      // ============================================
      // Fetch Catálogo Completo de Diplomas
      // ============================================
      .addCase(fetchAllDiplomas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllDiplomas.fulfilled, (state, action) => {
        state.loading = false;
        state.catalogoDiplomas = action.payload;
        state.error = null;
      })
      .addCase(fetchAllDiplomas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.catalogoDiplomas = [];
      });
  }
});

export const { 
  clearMessages, 
  clearDiplomaActual, 
  resetDiplomaState 
} = diplomaSlice.actions;

export default diplomaSlice.reducer;