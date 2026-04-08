import { createSlice } from "@reduxjs/toolkit";
import { obtenerPDFArchivo, obtenerFotoPerfil } from "./thunk"; // ✅ Importar obtenerFotoPerfil

const initialState = {
  archivos: [],
  loading: false,
  error: null,
  uploadProgress: 0,
  successMessage: null,
  // Estados para vista previa PDF
  pdfPreview: null,
  loadingPreview: false,
  errorPreview: null,
  // Estados para foto de perfil
  fotoPerfil: null,
  loadingFoto: false,
  errorFoto: null,
};

const archivosSlice = createSlice({
  name: "archivos",
  initialState,
  reducers: {
    // Subir archivo
    subirArchivoStart: (state) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
      state.uploadProgress = 0;
    },
    subirArchivoSuccess: (state, action) => {
      state.loading = false;
      state.archivos.push(action.payload);
      state.uploadProgress = 100;
      state.successMessage = "Archivo subido exitosamente";
    },
    subirArchivoFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.uploadProgress = 0;
    },
    
    // Actualizar progreso
    actualizarProgreso: (state, action) => {
      state.uploadProgress = action.payload;
    },

    // Listar archivos
    listarArchivosStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    listarArchivosSuccess: (state, action) => {
      state.loading = false;
      state.archivos = action.payload;
    },
    listarArchivosFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Eliminar archivo
    eliminarArchivoStart: (state) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    },
    eliminarArchivoSuccess: (state, action) => {
      state.loading = false;
      state.archivos = state.archivos.filter(
        (archivo) => archivo.numeroAdjunto !== action.payload
      );
      state.successMessage = "Archivo eliminado exitosamente";
    },
    eliminarArchivoFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Limpiar mensajes
    limpiarMensajes: (state) => {
      state.error = null;
      state.successMessage = null;
      state.errorPreview = null;
      state.errorFoto = null; // ✅ También limpiar errorFoto
    },

    // Limpiar vista previa PDF
    limpiarVistaPrevia: (state) => {
      if (state.pdfPreview?.url) {
        URL.revokeObjectURL(state.pdfPreview.url);
      }
      state.pdfPreview = null;
      state.loadingPreview = false;
      state.errorPreview = null;
    },

    // ✅ Limpiar foto de perfil (MOVER AQUÍ DENTRO)
    limpiarFotoPerfil: (state) => {
      if (state.fotoPerfil?.url) {
        URL.revokeObjectURL(state.fotoPerfil.url);
      }
      state.fotoPerfil = null;
      state.loadingFoto = false;
      state.errorFoto = null;
    },

    // Limpiar estado completo
    limpiarEstadoArchivos: (state) => {
      state.archivos = [];
      state.loading = false;
      state.error = null;
      state.uploadProgress = 0;
      state.successMessage = null;
      
      if (state.pdfPreview?.url) {
        URL.revokeObjectURL(state.pdfPreview.url);
      }
      state.pdfPreview = null;
      state.loadingPreview = false;
      state.errorPreview = null;
      
      if (state.fotoPerfil?.url) {
        URL.revokeObjectURL(state.fotoPerfil.url);
      }
      state.fotoPerfil = null;
      state.loadingFoto = false;
      state.errorFoto = null;
    },
  },
  extraReducers: (builder) => {
    // Manejar obtención de PDF
    builder
      .addCase(obtenerPDFArchivo.pending, (state) => {
        state.loadingPreview = true;
        state.errorPreview = null;
      })
      .addCase(obtenerPDFArchivo.fulfilled, (state, action) => {
        state.loadingPreview = false;
        state.pdfPreview = action.payload;
      })
      .addCase(obtenerPDFArchivo.rejected, (state, action) => {
        state.loadingPreview = false;
        state.errorPreview = action.payload?.message || "Error al cargar vista previa";
      })
      // ✅ Manejar obtención de foto (AGREGAR ESTOS CASOS)
      .addCase(obtenerFotoPerfil.pending, (state) => {
        state.loadingFoto = true;
        state.errorFoto = null;
      })
      .addCase(obtenerFotoPerfil.fulfilled, (state, action) => {
        state.loadingFoto = false;
        state.fotoPerfil = action.payload;
      })
      .addCase(obtenerFotoPerfil.rejected, (state, action) => {
        state.loadingFoto = false;
        state.errorFoto = action.payload?.message || "Error al cargar foto de perfil";
      });
  },
});

export const {
  subirArchivoStart,
  subirArchivoSuccess,
  subirArchivoFailure,
  actualizarProgreso,
  listarArchivosStart,
  listarArchivosSuccess,
  listarArchivosFailure,
  eliminarArchivoStart,
  eliminarArchivoSuccess,
  eliminarArchivoFailure,
  limpiarMensajes,
  limpiarVistaPrevia,
  limpiarFotoPerfil,
  limpiarEstadoArchivos,
} = archivosSlice.actions;

export default archivosSlice.reducer;