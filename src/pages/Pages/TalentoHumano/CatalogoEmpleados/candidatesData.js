import { getExpedienteGrid } from "../../../../helpers/backend_helper";

/**
 * Llama a GET /humano/v1/Expediente/get_grid
 * Transforma la respuesta al formato que espera CandidateGrid.jsx
 */
export const fetchCandidates = async () => {
  const res = await getExpedienteGrid();
  const { empleados = [], unidades = [] } = res.data ?? res;

  const candidates = empleados.map((emp) => {
    const palabras = emp.empNombresApellidos.trim().split(" ").filter(Boolean);
    const nickname =
      palabras.length >= 2
        ? `${palabras[0][0]}${palabras[1][0]}`.toUpperCase()
        : emp.empNombresApellidos.substring(0, 2).toUpperCase();

    return {
      id:            emp.empCodigo,
      nickname,
      userImg:       null,
      candidateName: emp.empNombresApellidos,
      designation:   emp.plzNombre,
      uniCodigo:     emp.uniCodigo,
      uniNombre:     emp.uniNombre,
    };
  });

  const unidadesSelect = [
    { value: "", label: "Todas las unidades" },
    ...unidades.map((u) => ({ value: u.uniCodigo, label: u.uniNombre })),
  ];

  return { candidates, unidadesSelect };
};