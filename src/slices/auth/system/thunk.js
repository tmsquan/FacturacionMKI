import {
    getAuthSistemaAsync,
    getMenuByModAsync,
    getModUsuarioAsync,
    getAppMenus,
} from "../../../helpers/backend_helper";

import moduloList from "../../../common/data/modulos.json";
import menuList from "../../../common/data/menus.json";
import { getModulos } from '../../../helpers/utils_helper.js';
import { isMockAuthEnabled, MOCK_MENU_API_DATA } from "../../../helpers/mockLogin";

import {
  setAutorizacionUserCommit,
  setCurrentModuloCommit,
  setMenuListCommit,
  setModuloListCommit,
  SystemApiResponseError,
} from "./reducer";

/** Cambiar Modulo de Sistema  */
export const onUpdateCurrentModulo = (data) => async (dispatch, getState) => {
  try {
    const { System } = getState();
    const { menuList } = System;
    const moduleIncoming = data;
    if (!moduleIncoming) {
      const errorMessage = {
        code: 1,
        message: "[FRONT] La información de módulo no es válida",
      };
      new Error(errorMessage);
    }

    dispatch(
      setCurrentModuloCommit({
        data: moduleIncoming,
      })
    );

    //Setting Menu
    //const  { id_padre } =  moduleIncoming
    dispatch(onGetMenuList(GlobalMenuList, data.id_padre));

    //dispatch(onGetAuthSistema())
  } catch (error) {
    dispatch(SystemApiResponseError(error));
  }
};

/** Modulos de sistema  Por usuario */
export const onGetModuloList = (AppID) => async (dispatch, getState) => {
  try {
    //const { Login: { user: { id_usuario } } } = getState();
    const { Login } = getState();
    const { user } = Login;
    if (!user || !user.id_usuario) return;

    let data;
    if (isMockAuthEnabled()) {
      data = MOCK_MENU_API_DATA;
    } else {
      const res = await getAppMenus(user.id_usuario, "");
      data = res.data;
    }

    const padres = getModulos(data);
    //const reponseMod = moduloList
    dispatch(
      setModuloListCommit({
        data: padres,
        //GlobalData: data,//hijos,
      })
    );

    if (padres && padres.length > 0) {
      //Setting Default Module & Menu
      const defaultMod = padres[0];
      dispatch(
        setCurrentModuloCommit({
          data: defaultMod,
        })
      );

      dispatch(onGetMenuList(data/*hijos*/));
    }
  } catch (error) {
    console.log(error);
    dispatch(SystemApiResponseError(error));
  }
};

/** Menu de  Sistema  */
export const onGetMenuList = (GlobalMenuList, modID) => async (dispatch) => {
  try {
    //const response =  await getMenuByModAsync(modID);
    //const response = GlobalMenuList.filter(x=> x.opcion_padre === modID)

    dispatch(
      setMenuListCommit({
        data: GlobalMenuList,
      })
    );
  } catch (error) {
    dispatch(SystemApiResponseError(error));
  }
};

/** Autorizaciones - Usuario Regional  */
export const onGetAuthSistema = () => async (dispatch, getState) => {
  try {
    const { Login, System } = getState();
    const { user } = Login;
    const { currentRegional } = System;

    const response = await getAuthSistemaAsync(
      user.usr_codigo,
      currentRegional.reg_codigo
    );

    dispatch(
      setAutorizacionUserCommit({
        data: response,
      })
    );
  } catch (error) {
    dispatch(SystemApiResponseError(error));
  }
};

/** Cambiar regional de sistema  */
export const onUpdateCurrentRegional = (data) => async (dispatch) => {
  try {
    const regionalIncoming = data;
    if (!regionalIncoming) {
      const errorMessage = {
        code: 1,
        message: "La información de regional no es válida",
      };
      throw new Error(errorMessage);
    }
    //yield put(updateCurrentRegional(regional));
    const { reg_codigo } = regionalIncoming;
    dispatch(
      setCurrentRegionalCommit({
        data: regionalIncoming,
      })
    );

    dispatch(onGetModuloList(reg_codigo));
    dispatch(onGetAuthSistema());
  } catch (error) {
    dispatch(SystemApiResponseError(error));
  }
};
