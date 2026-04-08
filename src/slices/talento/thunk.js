// thunk.js
import {

  setHorariosPaged,

} from "./reducer";

import {
  getHorariosPaged,


} from "../../../src/helpers/backend_helper";

// ========== NUEVO: HORARIOS PAGINADOS ==========
export const onGetHorariosPaged = (params) => async (dispatch) => {
  try {
    dispatch(setHorariosPagedLoading(true));
    dispatch(setHorariosPagedError(null));
    
    const response = await getHorariosPaged(params);
    onGetHorariosPaged 
    if (response && response.succeeded && response.data) {
      dispatch(setHorariosPaged(response.data));
    } else {
      dispatch(setHorariosPagedError(response?.message || "Error al cargar horarios paginados"));
    }
  } catch (error) {
    console.error("Error en onGetHorariosPaged:", error);
    dispatch(setHorariosPagedError(error?.toString() || "Error desconocido"));
  } finally {
    dispatch(setHorariosPagedLoading(false));
  }
};
