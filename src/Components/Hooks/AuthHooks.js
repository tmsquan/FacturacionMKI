/**
 * @module System_Hooks
 */

import { useSelector } from "react-redux";
import { createSelector } from "reselect";

const useAuthSystem = () => {
    //MenuList: Lista de menu autorizada por módulo.
    //CurrentModulo: Modulo seleccionado/Modulo activado
    //AuthList: Lista de autorizaciones => Global

    const selectSysState = (state) => state.System;
    const selectSysProperties = createSelector(
        selectSysState,
        (sys) => ({
            currentModulo: sys.currentModulo,
            menuList: sys.menuList,
            autorizacionList: sys.autorizacionList,
            moduloList : sys.moduloList,
            GlobalMenuList:sys.GlobalMenuList
        }
    ))

    const { 
        menuList, 
        currentModulo, 
        authList, 
        moduloList,
        GlobalMenuList
    } = useSelector(selectSysProperties);

    return { menuList, 
        currentModulo, 
        authList, 
        moduloList,
        GlobalMenuList
    }
}

export { useAuthSystem }