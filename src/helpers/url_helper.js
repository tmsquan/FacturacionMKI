//LOGIN
export const POST_LOGIN = '/api/v1/Gateway/Auth/Login';
export const POST_LOGIN_API = '/api/v1/Gateway/Auth/Login';
export const GET_AUTH_SISTEMA = '/fake/authorization';
//Menus del sistema
//export const GET_MOD_USUARIO = "/ap/cargarpadres";
export const GET_MOD_USUARIO = '/Auth/cargarpadres';
export const GET_APP_MENUS = '/api/v1/Gateway/Auth/cargar_menus';

//PAGINACION
export const GET_PAG_PRO_NI = '/Nuevo/pag_personas';
export const GET_PAG_PROCESO_NI = '/Nuevo/pag_proceso_ni';
export const GET_PAG_NI_APROBADOS = '/Nuevo/pag_ni_aprobados';
export const GET_PAG_NI_5 = '/Nuevo/pag_personas_5';
export const GET_PAG_NI_6 = '/Nuevo/pag_personas_6';
export const GET_PAG_OBSERVACION_SOCIO = '/Nuevo/pag_observacion_socio';

//PORTAL EMPLEADO ADMIN
export const GET_USER_INFO = "/humano/v1/Core/empleado/traer_info_personal"
// export const GET_USER_INFO = "/Core/empleado/traer_info_personal"

export const PATCH_EMPLEADO = "/Core/empleado"

// Solicitud list
export const GET_PROJECT_LIST = "/humano/v1/project/list";
export const GET_SOLICITUDES_LIST = "/humano/v1/sol/Solicitud"; 
export const POST_SOLICITUD = "/humano/v1/sol/Solicitud/crear"; 
export const GET_SOLICITUD_DETALLE = "/humano/v1/sol/Solicitud"; 
export const PUT_SOLICITUD = "/humano/v1/sol/Solicitud";
// ============================================
// ARCHIVOS DE COLABORADORES
// ============================================
export const SUBIR_PDF_COLABORADOR = "/humano/v1/ColaboradorFile/pdf/upload";
export const SUBIR_PDF_COLABORADORDIPLOMA = "/humano/v1/ColaboradorFile/pdf/uploaddiploma";
export const SUBIR_FOTO_COLABORADOR = "/humano/v1/ColaboradorFile/foto/upload";
export const OBTENER_PDF_COLABORADOR = "/humano/v1/ColaboradorFile/pdf";
export const OBTENER_FOTO_COLABORADOR = "/humano/v1/ColaboradorFile/foto";
export const ELIMINAR_ARCHIVO_COLABORADOR = "/humano/v1/ColaboradorFile";
export const LISTAR_ARCHIVOS_COLABORADOR = "/humano/v1/ColaboradorFile/list";
export const LISTAR_ARCHIVOS_SOLICITUD = "/humano/v1/ColaboradorFile/list"; // GET /:codigoEmpleado/:numeroSolicitud
export const ELIMINAR_ARCHIVO_SOLICITUD = "/humano/v1/ColaboradorFile"; // DELETE /:codigoEmpleado/:numeroSolicitud/:numeroAdjunto
export const ELIMINAR_ARCHIVO_DIPLOMA = "/humano/v1/ColaboradorFile/diploma"; // DELETE /:codigoEmpleado/:numeroSolicitud/:numeroAdjunto
export const OBTENER_PDF_SOLICITUD = "/humano/v1/ColaboradorFile/pdf"; // GET /:codigoEmpleado/:numeroSolicitud/:numeroAdjunto

// ============================================
// DIPLOMAS DE EMPLEADOS
// ============================================

// Obtener todos los diplomas de un empleado
export const GET_DIPLOMAS_BY_EMPLEADO = "/humano/v1/rrhh/empleados"; // GET /:empleadoId/diplomas
// Obtener un diploma específico
export const GET_DIPLOMA_BY_ID = "/humano/v1/rrhh/empleados"; // GET /:empleadoId/diplomas/:registroId
// Crear un nuevo diploma
export const POST_DIPLOMA = "/humano/v1/rrhh/empleados"; // POST /:empleadoId/diplomas
// Actualizar un diploma
export const PUT_DIPLOMA = "/humano/v1/rrhh/empleados"; // PUT /:empleadoId/diplomas/:registroId
// Eliminar un diploma
export const DELETE_DIPLOMA = "/humano/v1/rrhh/empleados"; // DELETE /:empleadoId/diplomas/:registroId
// Obtener tipos de diploma por categoría
export const GET_TIPOS_DIPLOMA_BY_CATEGORIA = "/humano/v1/rrhh/tipos-diploma"; // GET /:categoria
// Obtener todos los diplomas disponibles
export const GET_ALL_DIPLOMAS = "/humano/v1/rrhh/diplomas"; // GET

// ============================================
// TALENTO HUMANO (catálogos / reportes)
// ============================================
export const GET_EMPLEADO_REPORTE_POR_UNIDAD = "/humano/v1/Empleado/reporte_por_unidad";
export const GET_EXPEDIENTE_GRID = "/humano/v1/Expediente/get_grid";
export const GET_UNIDAD_ALL = "/humano/v1/Unidad/get_all";
export const POST_UNIDAD_CREAR = "/humano/v1/Unidad/crear";
export const PUT_UNIDAD_ACTUALIZAR = "/humano/v1/Unidad/actualizar"; // /:uniCodreg/:uniCodigo
export const DELETE_UNIDAD_ELIMINAR = "/humano/v1/Unidad/eliminar"; // /:uniCodreg/:uniCodigo