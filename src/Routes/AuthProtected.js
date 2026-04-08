import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { setAuthorization } from "../helpers/api_helper";
import { useDispatch } from "react-redux";

import { useProfile } from "../Components/Hooks/UserHooks";

import { logoutUser } from "../slices/thunks";
import { useAuthSystem } from "../Components/Hooks/AuthHooks";
import useAcl, { OperacionUsuario } from "../Components/Hooks/AclHooks";

// ⭐ IMPORTAR helpers correctos del storeAdapter
import { 
  isStandaloneMode, 
  getAuthTokenFromStore, 
  isUserAuthenticated 
} from "../helpers/storeAdapter";

const AuthProtected = (props) => {
  const dispatch = useDispatch();
  const { userProfile, loading, token, isLockScreen } = useProfile();
  
  // ⭐ Detectar modo de operación
  const isStandalone = isStandaloneMode();
  const isMFE = !isStandalone;
  
  // ⭐ En modo MFE, obtener token del Shell si no está en local
  const shellToken = isMFE ? getAuthTokenFromStore() : null;
  const effectiveToken = token || shellToken;
  
  // ⭐ Validar autenticación usando el adapter
  const isAuthenticatedFromStore = isMFE ? isUserAuthenticated() : false;

  useEffect(() => {
    // Log para debugging
    console.log('🔐 AuthProtected - Estado:', {
      modo: isMFE ? 'MFE' : 'Standalone',
      tieneUserProfile: !!userProfile,
      loading,
      tokenLocal: !!token,
      tokenShell: !!shellToken,
      tokenEffective: !!effectiveToken,
      isAuthFromStore: isAuthenticatedFromStore,
      isLockScreen
    });

    if (effectiveToken) {
      setAuthorization(effectiveToken);
    }
    
    // Solo hacer logout si:
    // 1. Estamos en modo Standalone Y
    // 2. No hay usuario Y no está cargando Y no hay token
    if (isStandalone && !userProfile && !loading && !effectiveToken) {
      console.log('⚠️ AuthProtected: Sin autenticación en Standalone, ejecutando logout');
      dispatch(logoutUser());
    }
  }, [effectiveToken, userProfile, loading, dispatch, isMFE, isStandalone, shellToken, isAuthenticatedFromStore, token, isLockScreen]);

  /*
    redirect is un-auth access protected routes via url
  */

  // ⭐ Validación mejorada para MFE
  // En MFE: permitir acceso si hay datos en el Shell AUNQUE loading sea true
  if (isMFE) {
    // Si estamos en MFE y hay autenticación en el store, permitir acceso
    if (isAuthenticatedFromStore || effectiveToken) {
      console.log('✅ AuthProtected (MFE): Autenticado desde Shell');
      if (isLockScreen) {
        console.log('🔒 AuthProtected: Pantalla bloqueada');
        return (<Navigate to={"/auth-lockscreen-cover"} />);
      }
      return <>{props.children}</>;
    }
    
    // Si estamos en MFE pero AÚN está cargando, mostrar loading
    if (loading) {
      console.log('⏳ AuthProtected (MFE): Cargando datos del Shell...');
      return (
        <div style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div className="spinner-border text-primary" role="status" />
          <div>Cargando sesión...</div>
        </div>
      );
    }
    
    // Si no hay autenticación en MFE, redirigir al Shell (no al login local)
    console.log('⚠️ AuthProtected (MFE): Sin autenticación, redirigiendo a login del Shell');
    window.location.href = '/login';
    return null;
  }
  
  // ⭐ Validación para Standalone
  if (!userProfile && !loading && !effectiveToken) {
    console.log('⚠️ AuthProtected (Standalone): Redirigiendo a login - No hay usuario ni token');
    return (
      <Navigate to={{ pathname: "/login", state: { from: props.location } }} />
    );
  }
  
  if (isLockScreen) {
    console.log('🔒 AuthProtected: Pantalla bloqueada');
    return (<Navigate to={"/auth-lockscreen-cover"} />);
  }

  return <>{props.children}</>;
};

const AccessRoute = ({ component: Component, ...rest }) => {
  const { menuList, currentModulo } = useAuthSystem();
  const { userProfile } = useProfile();
  const acl = useAcl();
  let location = useLocation();

  // ⭐ Validación adicional: si no hay userProfile, no permitir acceso
  if (!userProfile) {
    console.log('⚠️ AccessRoute: No hay userProfile, redirigiendo a login');
    return (
      <Navigate to={{ pathname: "/login", state: { from: location } }} />
    );
  }

  // ⭐ IMPORTANTE: No validar ACL para rutas comodín "*"
  // Estas se manejan en el router, no aquí
  if (rest.path === "*") {
    console.log('⚠️ AccessRoute: Ruta comodín (*) detectada - permitiendo que el router la maneje');
    // No redirigir aquí, dejar que el router maneje la ruta 404
    return Component;
  }

  // ⭐ Rutas especiales que siempre están permitidas
  const allowedWithoutACL = ["/", "/dashboard", "/start"];
  const pathWithoutParams = rest.path.split("/:")[0]; // Remover parámetros de ruta
  
  if (allowedWithoutACL.some(allowed => pathWithoutParams.includes(allowed))) {
    console.log('✅ Ruta permitida sin ACL:', rest.path);
    return Component;
  }

  // ⭐ Si el usuario es superusuario, permitir todo
  if (userProfile.usr_superusuario) {
    console.log('✅ Superusuario - acceso permitido:', rest.path);
    return Component;
  }

  // ⭐ Validación de ACL para usuarios normales
  let isValidAuth = acl.IsGranted(OperacionUsuario.VER, rest.path, false);
  
  var authElement = menuList.some(
    (men) =>
      men.opm_codigo === currentModulo.opm_opcion_padre &&
      men.opm_ensamble_url.toUpperCase() === rest.path.toUpperCase()
  );

  // TEMPORAL: permitir todo para debugging
  // TODO: Remover esto en producción
  authElement = true;
  
  // Sin autorización para esta ruta específica
  if ((!authElement && !isValidAuth)) {
    console.log('⚠️ AccessRoute: Sin permisos para', rest.path);
    return (<Navigate to={{ pathname: "/auth-404-alt", state: { from: location } }} />);
  }

  return Component;
};

export { AuthProtected, AccessRoute };