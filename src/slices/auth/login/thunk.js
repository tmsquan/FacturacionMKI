//Include Both Helper File with needed methods
import { postLogin, postLoginApi } from '../../../helpers/backend_helper';
//import { useAutoLogout } from "../../../helpers/utils_helper";

import { loginSuccess, logoutUserSuccess, apiError, reset_login_flag, lockScreenSuccess } from './reducer';
import { setAuthorization } from '../../../helpers/api_helper';
import { LOCAL_STORAGE } from '../../../config';
import { onGetModuloList } from '../system/thunk';
import { setMainApiAuthorization } from '../../../helpers/main_api_helper';
import { storeAdapter, isStandaloneMode, getLoginDataFromStore, isUserAuthenticated } from '../../../helpers/storeAdapter';
import { isMockAuthEnabled, buildMockLoginPayload } from '../../../helpers/mockLogin';

export const loginUser = (user, history) => async (dispatch) => {
  try {
    if (isMockAuthEnabled()) {
      await new Promise((r) => setTimeout(r, 400));
      const { user: mockUser, token } = buildMockLoginPayload(user);
      setAuthorization(token);
      setMainApiAuthorization(token);
      dispatch(loginSuccess({ user: mockUser, token }));
      dispatch(onGetModuloList('AC'));
      history('/dashboard');
      return;
    }

    const res = await postLoginApi({ usuario: user.username, password: user.clave });
    // Si ya es objeto no necesitas parsear

    console.log('res');
    console.log(res);
    console.log(res.token);


    // const { data: response } = typeof res === 'string' ? res.json() : res;

    
    // console.log('data');
    // console.log(data);

    // const response = await postLogin({
    //   usuario : user.username,
    //   acceso: user.password,
    //   codreg: user.regional.reg_codigo
    // });

    //Setting Token Auth

    //const { token, usuario }  = data

    // console.log('response');
    // console.log(response);
    
    setAuthorization(res.token || null);

    //var data = await response;
    /*var data = {
      codigo: 1,
      usuario: "admin",
      nombre: "admin",
      codemp: 0,
      token: "",
    };*/

    dispatch(
      loginSuccess({
        user: res,
        token: res.token,
      })
    );
    // :::::: Auto Logout :::::: //
    //useAutoLogout(response.token);

    // :::::: Set Modulos :::::: //
    dispatch(onGetModuloList(''));

    history('/dashboard');
  } catch (error) {
    console.log(error);
    dispatch(apiError(error));
  }
};

// Nuevo thunk para inicializar desde el store apropiado
export const initializeFromStore = () => async (dispatch) => {
  try {
    console.log('🔄 initializeFromStore: Iniciando...');

    const loginData = getLoginDataFromStore();
    console.log('📦 initializeFromStore: Login data obtenido:', {
      tieneData: !!loginData,
      tieneToken: !!loginData?.token,
      tieneUser: !!loginData?.user,
      usuario: loginData?.user?.usuario,
    });

    // ⭐ CAMBIO CLAVE: En modo MFE, el token puede estar solo en Shell
    // Validamos si hay usuario, el token lo verificamos después
    if (loginData && loginData.user) {
      const isMFE = !isStandaloneMode();

      console.log(`✅ initializeFromStore: Datos de login encontrados en modo ${isMFE ? 'MFE' : 'Standalone'}`);

      // En modo MFE, el token puede venir del Shell o puede no estar en local
      const token = loginData.token || null;

      if (token) {
        console.log('🔑 initializeFromStore: Token encontrado, estableciendo autorización');
        setAuthorization(token);
        setMainApiAuthorization(token);
      } else if (isMFE) {
        console.log('⚠️ initializeFromStore: Token no disponible en modo MFE (puede estar solo en Shell)');
        // En modo MFE, esto es aceptable - el token puede estar en el Shell
        // y ser manejado por el contexto global
      }

      // Actualizar el store local con los datos adaptados
      dispatch(
        loginSuccess({
          user: loginData.user,
          token: token,
        })
      );

      // Cargar módulos si es necesario
      if (loginData.user && (loginData.user.id_usuario || loginData.user.codigo)) {
        console.log('📋 initializeFromStore: Cargando módulos...');
        dispatch(onGetModuloList('AC'));
      }

      console.log('✅ initializeFromStore: Completado exitosamente');
      return true;
    } else {
      console.log('⚠️ initializeFromStore: No se encontraron datos de login');
      return false;
    }
  } catch (error) {
    console.error('❌ initializeFromStore: Error al inicializar desde store:', error);
    return false;
  }
};

export const logoutUser = () => async (dispatch) => {
  try {
    //localStorage.removeItem(`persist:${LOCAL_STORAGE.PERSIST_KEY}`);

    dispatch(logoutUserSuccess(true));
  } catch (error) {
    dispatch(apiError(error));
  }
};

export const onLockScreenUser = () => async (dispatch) => {
  try {
    dispatch(lockScreenSuccess(true));
  } catch (error) {
    dispatch(apiError(error));
  }
};

export const resetLoginFlag = () => async (dispatch) => {
  try {
    const response = dispatch(reset_login_flag());
    return response;
  } catch (error) {
    dispatch(apiError(error));
  }
};



// NUEVO: Thunk para actualizar parcialmente los datos personales del empleado
export const actualizarDatosPersonales =
  (codigo, cambios) => async (dispatch) => {

  }