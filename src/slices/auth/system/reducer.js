import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  moduloList: [],
  menuList: [],
  autorizacionList: [],

  currentModulo: {},

  systemError: null,
};

const systemSlice = createSlice({
  name: 'System',
  initialState,
  reducers: {
    SystemApiResponseError(state, action) {
      state.systemError = action.payload;
    },

    setModuloListCommit(state, action) {
      const { payload } = action;
      state.moduloList = payload.data;
    },

    /** Modulo:  Estableciendo modulo de trabajo */
    setCurrentModuloCommit(state, action) {
      const { payload } = action;
      state.currentModulo = payload.data;
    },

    setMenuListCommit(state, action) {
      const { payload } = action;
      state.menuList = payload.data;
    },

    setAutorizacionUserCommit(state, action) {
      const { payload } = action;
      state.autorizacionList = payload.data;
    },

    resetSystem(state) {
      state.moduloList = [];
      state.menuList = [];
      state.autorizacionList = [];
      state.currentModulo = {};
      state.systemError = null;
    },
  },
});

export const {
  SystemApiResponseError,

  setModuloListCommit,
  setCurrentModuloCommit,

  setMenuListCommit,

  setAutorizacionUserCommit,
  resetSystem,
} = systemSlice.actions;

export default systemSlice.reducer;
