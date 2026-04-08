import {
  getUnidadAll,
  postCrearUnidad,
  putActualizarUnidad,
  deleteUnidadApi,
} from "../../../../helpers/backend_helper";

// Íconos lord-icon que rotan por índice
const ICONS = [
  "https://cdn.lordicon.com/nocovwne.json",
  "https://cdn.lordicon.com/gqzfzudq.json",
  "https://cdn.lordicon.com/wloilxuq.json",
  "https://cdn.lordicon.com/dqxvvqzi.json",
  "https://cdn.lordicon.com/slduhdil.json",
  "https://cdn.lordicon.com/sbiheqdr.json",
  "https://cdn.lordicon.com/oaflahpk.json",
  "https://cdn.lordicon.com/rhvddzym.json",
  "https://cdn.lordicon.com/uukerzzv.json",
  "https://cdn.lordicon.com/kbtmbyzy.json",
];

/**
 * Transforma UnidadDTO al formato que espera el componente Index
 */
const toCard = (uni, idx) => ({
  id:         uni.uniCodigo,
  uniCodreg:  uni.uniCodreg,
  uniCodigo:  uni.uniCodigo,
  icon:       ICONS[idx % ICONS.length],
  lable:      uni.uniNombre,
  position:   `${uni.totalEmpleados} Empleados`,
  // campos extra para el modal de edición
  uniNombre:      uni.uniNombre,
  uniCodUniPadre: uni.uniCodUniPadre,
  uniCodCuc:      uni.uniCodCuc,
  uniPrefix:      uni.uniPrefix,
});

export const fetchJobCategories = async () => {
  const res = await getUnidadAll();
  const data = res.data ?? res;
  return (Array.isArray(data) ? data : []).map(toCard);
};

export const createUnidad = (dto) => postCrearUnidad(dto);

export const updateUnidad = (uniCodreg, uniCodigo, dto) =>
  putActualizarUnidad(uniCodreg, uniCodigo, dto);

export const deleteUnidad = (uniCodreg, uniCodigo) =>
  deleteUnidadApi(uniCodreg, uniCodigo);