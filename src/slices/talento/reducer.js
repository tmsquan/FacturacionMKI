import { createSlice } from "@reduxjs/toolkit";

const initialState = {

  horariosPaged: {
    data: [],
    totalCount: 0,
    pageCount: 0,
    currentPage: 0,
    loading: false,
    error: null,
  },

};

const academicaSlice = createSlice({
  name: "Academica",
  initialState,
  reducers: {
    // ========== NUEVO: HORARIOS PAGINADOS ==========
    setHorariosPaged(state, action) {
      const pagedData = action.payload || {};
      state.horariosPaged = {
        ...state.horariosPaged,
        data: pagedData.data || [],
        totalCount: pagedData.totalCount || 0,
        pageCount: pagedData.pageCount || 0,
        currentPage: pagedData.currentPage || 0,
      };
    },

  },
});

export const {
  setHorariosPaged,

} = academicaSlice.actions;

export default academicaSlice.reducer;