import { createSlice } from '@reduxjs/toolkit';

export const initialState = {
  user: null,
  token: null,
  error: '',
  loading: false,
  isUserLogout: false,
  isLockScreen: false,
  errorMsg: false,
};

const loginSlice = createSlice({
  name: 'login',
  initialState,
  reducers: {
    apiError(state, action) {
      state.error = action.payload;
      state.loading = true;
      //state.isUserLogout = false;
      state.isLockScreen = false;
      state.errorMsg = true;
    },
    loginSuccess(state, action) {
      const { payload } = action;
      // console.log(payload)

      return { ...state, user: payload.user, token: payload.token, loading: false, errorMsg: false, isLockScreen: false };
    },
    logoutUserSuccess(state, action) {
      return {
        ...initialState,
        isUserLogout: true,
      };
    },

    lockScreenSuccess(state, action) {
      state.isLockScreen = true;
    },

    reset_login_flag(state) {
      state.error = null;
      state.loading = false;
      state.errorMsg = false;
    },
  },
});

export const { apiError, loginSuccess, logoutUserSuccess, reset_login_flag, lockScreenSuccess } = loginSlice.actions;

export default loginSlice.reducer;
