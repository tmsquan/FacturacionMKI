import { getEmpleadoReportePorUnidad } from "../../../../helpers/backend_helper";

// Colores de header que rotan por columna
const BG_COLORS = ["primary", "success", "warning", "info", "secondary", "danger"];

/**
 * Llama al endpoint GET /v1/Empleado/reporte_por_unidad
 * y transforma la respuesta al formato que espera UnidadColumn.
 *
 * Respuesta del backend:
 * {
 *   data: {
 *     unidades:  [{ uniCodigo, uniNombre, totalEmpleados }],
 *     empleados: [{ empCodigo, empNombresApellidos, uniCodigo, uniNombre }]
 *   }
 * }
 */
export const fetchEmpleadosPorUnidad = async () => {
  const res = await getEmpleadoReportePorUnidad();

  // El interceptor de mainAxios ya desenvuelve response.data
  const { unidades = [], empleados = [] } = res.data ?? res;

  // Agrupar empleados por uniCodigo para acceso rápido O(1)
  const empleadosPorUnidad = empleados.reduce((acc, emp) => {
    if (!acc[emp.uniCodigo]) acc[emp.uniCodigo] = [];
    acc[emp.uniCodigo].push(emp);
    return acc;
  }, {});

  // Construir columnas en el formato del kanban
  return unidades.map((uni, idx) => ({
    id:       uni.uniCodigo,
    title:    uni.uniNombre,
    bgColor:  BG_COLORS[idx % BG_COLORS.length],
    total:    uni.totalEmpleados,
    subItems: (empleadosPorUnidad[uni.uniCodigo] ?? []).map((emp) => ({
      id:     emp.empCodigo,
      nombre: emp.empNombresApellidos,
      codigo: emp.empCodigo,
    })),
  }));
};