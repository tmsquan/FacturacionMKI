import { createAsyncThunk } from "@reduxjs/toolkit";
import {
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
} from "./reducer";

import {
  subirPDFColaborador,
  subirFotoColaborador,
  subirPDFColaboradorDiploma,
  subirImagenColaborador,
  listarArchivosPorSolicitud,
  eliminarArchivoPorSolicitud,
  eliminarArchivoPorDiploma,
  obtenerPDFPorSolicitud,
  obtenerFotoColaborador,
} from "../../helpers/backend_helper";

// 📥 Subir PDF (ahora con createAsyncThunk → soporta .unwrap())
export const subirPDF = createAsyncThunk(
  "archivos/subirPDF",
  async (datos, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("Archivo", datos.archivo);
      formData.append("CodigoEmpleado", datos.codigoEmpleado);
      formData.append("NumeroSolicitud", datos.numeroSolicitud);
      formData.append("solicitudId", datos.solicitudId);
      formData.append("TipoDocumento", datos.tipoDocumento || "ADJUNTO");

      const response = await subirPDFColaborador(formData);
      return response.data;
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const message =
        data?.message || err.message || "Error al subir PDF";

      return rejectWithValue({ status, data, message });
    }
  }
);

// 📥 Subir PDF Diploma
export const subirPDFDiploma = createAsyncThunk(
  "archivos/subirPDFDiploma",
  async (datos, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("Archivo", datos.archivo);
      formData.append("CodigoEmpleado", datos.codigoEmpleado);
      formData.append("NumeroSolicitud", datos.numeroSolicitud);
      formData.append("TipoDocumento", datos.tipoDocumento || "ADJUNTO");

      const response = await subirPDFColaboradorDiploma(formData);
      return response.data;
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const message =
        data?.message || err.message || "Error al subir PDF";

      return rejectWithValue({ status, data, message });
    }
  }
);

// 📥 Subir Foto
export const subirFoto = createAsyncThunk(
  "archivos/subirFoto",
  async (datos, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("Archivo", datos.archivo);
      formData.append("CodigoEmpleado", datos.codigoEmpleado);

      const response = await subirFotoColaborador(formData);
      return response.data;
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const message =
        data?.message || err.message || "Error al subir foto";

      return rejectWithValue({ status, data, message });
    }
  }
);

// ✅ Listar archivos por solicitud
export const listarArchivosSolicitud = (codigoEmpleado, numeroSolicitud) => async (dispatch) => {
  try {
    dispatch(listarArchivosStart());

    const response = await listarArchivosPorSolicitud(codigoEmpleado, numeroSolicitud);

    if (response.succeeded) {
      dispatch(listarArchivosSuccess(response.data || []));
      return { success: true, data: response.data || [] };
    } else {
      throw new Error(response.message || "Error al listar archivos");
    }
  } catch (error) {
    const errorMsg =
      error?.response?.data?.message || error.message || "Error al listar archivos";
    dispatch(listarArchivosFailure(errorMsg));
    throw error;
  }
};

// ✅ Eliminar archivo por solicitud
export const eliminarArchivoSolicitud =
  (codigoEmpleado, numeroSolicitud, numeroAdjunto, codigo) => async (dispatch) => {
    try {
      dispatch(eliminarArchivoStart());

      const response = await eliminarArchivoPorSolicitud(codigoEmpleado, numeroSolicitud, numeroAdjunto, codigo);

      if (response.succeeded) {
        dispatch(eliminarArchivoSuccess(numeroAdjunto));
        return { success: true };
      } else {
        throw new Error(response.message || "Error al eliminar archivo");
      }
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || error.message || "Error al eliminar archivo";
      dispatch(eliminarArchivoFailure(errorMsg));
      throw error;
    }
  };

// ✅ Eliminar archivo por diploma
export const eliminarArchivoDiploma =
  (codigoEmpleado, numeroSolicitud, numeroAdjunto) => async (dispatch) => {
    try {
      dispatch(eliminarArchivoStart());

      const response = await eliminarArchivoPorDiploma(codigoEmpleado, numeroSolicitud, numeroAdjunto);

      if (response.succeeded) {
        dispatch(eliminarArchivoSuccess(numeroAdjunto));
        return { success: true };
      } else {
        throw new Error(response.message || "Error al eliminar archivo");
      }
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || error.message || "Error al eliminar archivo";
      dispatch(eliminarArchivoFailure(errorMsg));
      throw error;
    }
  };

// 🆕 OBTENER PDF PARA VISTA PREVIA O DESCARGA
export const obtenerPDFArchivo = createAsyncThunk(
  "archivos/obtenerPDF",
  async ({ codigoEmpleado, numeroSolicitud, numeroAdjunto }, { rejectWithValue }) => {
    try {
      const response = await obtenerPDFPorSolicitud(codigoEmpleado, numeroSolicitud, numeroAdjunto);
      
      // Crear un blob del PDF
      const blob = new Blob([response], { type: 'application/pdf' });
      
      return {
        blob,
        url: URL.createObjectURL(blob)
      };
    } catch (err) {
      const message = err?.message || "Error al obtener el archivo PDF";
      return rejectWithValue({ message });
    }
  }
);

// 🆕 DESCARGAR ARCHIVO PDF
export const descargarArchivoPDF = (codigoEmpleado, numeroSolicitud, numeroAdjunto, nombreArchivo) => 
  async (dispatch) => {
    try {
      const response = await obtenerPDFPorSolicitud(codigoEmpleado, numeroSolicitud, numeroAdjunto);
      
      // Crear blob y descargar
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    } catch (error) {
      const errorMsg = error?.message || "Error al descargar archivo";
      console.error('Error al descargar:', error);
      throw new Error(errorMsg);
    }
  };

  // 📸 Obtener foto de perfil
export const obtenerFotoPerfil = createAsyncThunk(
  "archivos/obtenerFoto",
  async (codigoEmpleado, { rejectWithValue }) => {

    console.log('aqui');
    
    try {
      const response = await obtenerFotoColaborador(codigoEmpleado);
      
      // Crear blob de la imagen
      const blob = new Blob([response], { type: response.type || 'image/jpeg' });
      
      return {
        blob,
        url: URL.createObjectURL(blob)
      };
    } catch (err) {
      const message = err?.message || "Error al obtener la foto de perfil";
      return rejectWithValue({ message });
    }
  }
);


// 📸 Subir Imagen a Solicitud
export const subirImagenSolicitud = createAsyncThunk(
  "archivos/subirImagenSolicitud",
  async (datos, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("Archivo", datos.archivo);
      formData.append("CodigoEmpleado", datos.codigoEmpleado);
      formData.append("NumeroSolicitud", datos.numeroSolicitud);
      formData.append("solicitudId", datos.solicitudId);
      formData.append("TipoDocumento", datos.tipoDocumento || "IMAGEN");

      // Usamos el mismo endpoint de PDF pero detectando el tipo de archivo
      const response = await subirImagenColaborador(formData);
      return response.data;
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const message =
        data?.message || err.message || "Error al subir imagen";

      return rejectWithValue({ status, data, message });
    }
  }
);