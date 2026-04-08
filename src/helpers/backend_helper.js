import { createHttpApiClient } from '../api/registry';
import * as url from './url_helper';

/** Main / portal empleado (REACT_APP_MAIN_API_URL). */
const mainapi = createHttpApiClient('main');
/** API principal legada (REACT_APP_API_URL). Reservado para endpoints que sigan esa base. */
const loginApi = createHttpApiClient('primary');
// Login Method


export const postLogin = (data) => loginApi.create(url.POST_LOGIN, data);
export const postLoginApi = (data) => loginApi.create(url.POST_LOGIN_API, data);
export const getAuthSistemaAsync = (codusr, codreg) => loginApi.get(`${url.GET_AUTH_SISTEMA}/${codusr}/${codreg}`, { params: { codusr, codreg } });
//export const getModUsuarioAsync = (codusr) => api.api(`${url.GET_MOD_USUARIO}/${codusr}`, { params: { codusr } });
export const getModUsuarioAsync = (id_usuario) => loginApi.get(`${url.GET_MOD_USUARIO}`, { params: { id_usuario } });
export const getAppMenus = (id_usuario, app) => loginApi.get(`${url.GET_APP_MENUS}`, { params: { id_usuario, app } });

// portal de empleado admin
// export const getDatosPersonales = (codigo) => loginApi.get(`${url.GET_USER_INFO}`, { params: { codigo} })
export const getDatosPersonales = (codigo) => loginApi.get(`${url.GET_USER_INFO}/${codigo}`)

export const patchActualizarEmpleado = (codigo, data) => {
  return loginApi.update(`${url.PATCH_EMPLEADO}/${codigo}`, data)
}

//projects / solicitudes
export const getSolicitudesList = (id_usuario) => loginApi.get(`${url.GET_SOLICITUDES_LIST}/empleado/${id_usuario}`, { params: { id_usuario} })
export const getSolicitudesUnidadList = (id_usuario) => loginApi.get(`${url.GET_SOLICITUDES_LIST}/unidad/${id_usuario}`, { params: { id_usuario} })
// Obtener detalle de solicitud por ID
export const getSolicitudDetalleApi = (id) =>  loginApi.get(`${url.GET_SOLICITUD_DETALLE}/${id}`)


export const postcrearSolicitud = async (data) => {
  console.log('🔍 Backend Helper - postcrearSolicitud LLAMADO');
  console.log('   URL:', url.POST_SOLICITUD);
  console.log('   Data:', JSON.stringify(data, null, 2));
  
  try {
    const result = await loginApi.create(url.POST_SOLICITUD, data);
    console.log('✅ Backend Helper - Resultado:', result);
    return result;
  } catch (error) {
    console.error('❌ Backend Helper - Error capturado:', error);
    throw error;
  }
}



// ============================================
// ARCHIVOS DE COLABORADORES
// ============================================

// Subir PDF
export const subirPDFColaborador = (formData) => {
  // 👇 Usar createFile, que ya manda multipart/form-data
  return loginApi.createFile(url.SUBIR_PDF_COLABORADOR, formData);
};

// Subir PDF
export const subirPDFColaboradorDiploma = (formData) => {
  // 👇 Usar createFile, que ya manda multipart/form-data
  return loginApi.createFile(url.SUBIR_PDF_COLABORADORDIPLOMA, formData);
};

// Subir Foto
export const subirFotoColaborador = (formData) => {
  // 👇 Igual, con createFilevnc
  return loginApi.createFile(url.SUBIR_FOTO_COLABORADOR, formData);
};


// Obtener PDF
export const obtenerPDFColaborador = (codigoEmpleado, tipoDocumento) => {
  return loginApi.get(`/ColaboradorFile/pdf/${codigoEmpleado}/${tipoDocumento}`, {
    responseType: "blob",
  });
};
// Obtener Foto
export const obtenerFotoColaborador = (codigoEmpleado) => {
  return loginApi.get(`${url.OBTENER_FOTO_COLABORADOR}/${codigoEmpleado}`, {
    responseType: "blob",
  });
};

// Eliminar archivo
export const eliminarArchivoColaborador = (codigoEmpleado, nombreArchivo) => {
  return loginApi.delete(`/ColaboradorFile/${codigoEmpleado}/${nombreArchivo}`);
};

// Listar archivos
export const listarArchivosColaborador = (codigoEmpleado) => {
  return loginApi.get(`/ColaboradorFile/list/${codigoEmpleado}`);
};

// Listar archivos por solicitud
export const listarArchivosPorSolicitud = (codigoEmpleado, numeroSolicitud) => {
  return loginApi.get(`${url.LISTAR_ARCHIVOS_SOLICITUD}/${codigoEmpleado}/${numeroSolicitud}`);
};

// Eliminar archivo por solicitud
export const eliminarArchivoPorSolicitud = (codigoEmpleado, numeroSolicitud, numeroAdjunto,codigo) => {
  return loginApi.delete(`${url.ELIMINAR_ARCHIVO_SOLICITUD}/${codigoEmpleado}/${numeroSolicitud}/${numeroAdjunto}/${codigo}`);
};

// Eliminar archivo por solicitud
export const eliminarArchivoPorDiploma = (codigoEmpleado, numeroSolicitud, numeroAdjunto,codigo) => {
  return loginApi.delete(`${url.ELIMINAR_ARCHIVO_DIPLOMA}/${codigoEmpleado}/${numeroSolicitud}/${numeroAdjunto}`);
};


// Obtener PDF por solicitud
export const obtenerPDFPorSolicitud = (codigoEmpleado, numeroSolicitud, numeroAdjunto) => {
  return loginApi.get(
    `${url.OBTENER_PDF_SOLICITUD}/${codigoEmpleado}/${numeroSolicitud}/${numeroAdjunto}`,
    {
      responseType: "blob",
    }
  );
};



// ============================================
// DIPLOMAS DE EMPLEADOS
// ============================================

// Obtener todos los diplomas de un empleado
export const getDiplomasByEmpleado = (empleadoId) => {
  console.log('📋 Backend Helper - getDiplomasByEmpleado LLAMADO');
  console.log('   URL:', `${url.GET_DIPLOMAS_BY_EMPLEADO}/${empleadoId}/diplomas`);
  
  return loginApi.get(`${url.GET_DIPLOMAS_BY_EMPLEADO}/${empleadoId}/diplomas`);
};

// Obtener un diploma específico por ID
export const getDiplomaById = (empleadoId, registroId) => {
  console.log('📋 Backend Helper - getDiplomaById LLAMADO');
  console.log('   URL:', `${url.GET_DIPLOMA_BY_ID}/${empleadoId}/diplomas/${registroId}`);
  
  return loginApi.get(`${url.GET_DIPLOMA_BY_ID}/${empleadoId}/diplomas/${registroId}`);
};

// Crear un nuevo diploma
export const postCrearDiploma = async (empleadoId, data) => {
  console.log('📋 Backend Helper - postCrearDiploma LLAMADO');
  console.log('   URL:', `${url.POST_DIPLOMA}/${empleadoId}/diplomas`);
  console.log('   Data:', JSON.stringify(data, null, 2));
  
  try {
    const result = await loginApi.create(
      `${url.POST_DIPLOMA}/${empleadoId}/diplomas`, 
      data
    );
    console.log('✅ Backend Helper - Diploma creado:', result);
    return result;
  } catch (error) {
    console.error('❌ Backend Helper - Error al crear diploma:', error);
    throw error;
  }
};

// Actualizar un diploma existente
export const putActualizarDiploma = async (empleadoId, registroId, data) => {
  console.log('📋 Backend Helper - putActualizarDiploma LLAMADO');
  console.log('   URL:', `${url.PUT_DIPLOMA}/${empleadoId}/diplomas/${registroId}`);
  console.log('   Data:', JSON.stringify(data, null, 2));
  
  try {
    const result = await loginApi.put(
      `${url.PUT_DIPLOMA}/${empleadoId}/diplomas/${registroId}`, 
      data
    );
    console.log('✅ Backend Helper - Diploma actualizado:', result);
    return result;
  } catch (error) {
    console.error('❌ Backend Helper - Error al actualizar diploma:', error);
    throw error;
  }
};

// Eliminar un diploma
export const deleteDiploma = async (empleadoId, registroId) => {
  console.log('🗑️ Backend Helper - deleteDiploma LLAMADO');
  console.log('   URL:', `${url.DELETE_DIPLOMA}/${empleadoId}/diplomas/${registroId}`);
  
  try {
    const result = await loginApi.delete(
      `${url.DELETE_DIPLOMA}/${empleadoId}/diplomas/${registroId}`
    );
    console.log('✅ Backend Helper - Diploma eliminado:', result);
    return result;
  } catch (error) {
    console.error('❌ Backend Helper - Error al eliminar diploma:', error);
    throw error;
  }
};

// Obtener tipos de diploma por categoría
export const getTiposDiplomaByCategoria = (categoria) => {
  console.log('📋 Backend Helper - getTiposDiplomaByCategoria LLAMADO');
  console.log('   URL:', `${url.GET_TIPOS_DIPLOMA_BY_CATEGORIA}/${categoria}`);
  
  return loginApi.get(`${url.GET_TIPOS_DIPLOMA_BY_CATEGORIA}/${categoria}`);
};

// Obtener todos los diplomas disponibles
export const getAllDiplomas = () => {
  console.log('📋 Backend Helper - getAllDiplomas LLAMADO');
  console.log('   URL:', url.GET_ALL_DIPLOMAS);
  
  return loginApi.get(url.GET_ALL_DIPLOMAS);
};


// Agregar junto a las otras funciones de archivos:

export const subirImagenColaborador = (formData) => {
  return loginApi.createFile("/ColaboradorFile/imagen/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// ============================================
// TALENTO HUMANO (REACT_APP_API_URL / gateway)
// ============================================

export const getEmpleadoReportePorUnidad = () =>
  loginApi.get(url.GET_EMPLEADO_REPORTE_POR_UNIDAD);

export const getExpedienteGrid = () => loginApi.get(url.GET_EXPEDIENTE_GRID);

export const getUnidadAll = () => loginApi.get(url.GET_UNIDAD_ALL);

export const postCrearUnidad = (dto) => loginApi.create(url.POST_UNIDAD_CREAR, dto);

export const putActualizarUnidad = (uniCodreg, uniCodigo, dto) =>
  loginApi.put(`${url.PUT_UNIDAD_ACTUALIZAR}/${uniCodreg}/${uniCodigo}`, dto);

export const deleteUnidadApi = (uniCodreg, uniCodigo) =>
  loginApi.delete(`${url.DELETE_UNIDAD_ELIMINAR}/${uniCodreg}/${uniCodigo}`);