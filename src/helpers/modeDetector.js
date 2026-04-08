// Detector de modo centralizado y confiable
export const ModeDetector = {
  // Detectar si estamos en modo MFE
  isMFEMode() {
    const indicators = {
      mfeFlag: !!window.__REACT_APP_IS_MFE__,
      mfeContext: !!window.__MFE_CONTEXT__,
      shellContext: !!window.__SHELL_CONTEXT__,
      // Verificar si estamos siendo cargados como módulo remoto
      isRemoteModule: !!window.__webpack_require__ && !!window.__webpack_require__.cache,
      // Verificar si hay un contenedor padre (shell)
      hasParentContainer: window.parent !== window,
      // Verificar URL - si contiene el prefijo del shell
      urlIndicatesMFE: window.location.pathname.includes("/shell") || window.location.host.includes("shell"),
    }

  ////console.log("🔍 ModeDetector - Indicadores:", indicators)

    const isMFE = indicators.mfeFlag || indicators.mfeContext || indicators.shellContext
  ////console.log("🔍 ModeDetector - Resultado:", isMFE ? "MFE" : "Standalone")

    return isMFE
  },

  // Configurar el modo explícitamente
  setMFEMode(isMFE = true) {
    window.__REACT_APP_IS_MFE__ = isMFE
  ////console.log(`🔧 ModeDetector - Modo configurado: ${isMFE ? "MFE" : "Standalone"}`)
  },

  // Obtener información de debug
  getDebugInfo() {
    return {
      isMFE: this.isMFEMode(),
      url: window.location.href,
      pathname: window.location.pathname,
      host: window.location.host,
      hasParent: window.parent !== window,
      mfeFlags: {
        __REACT_APP_IS_MFE__: !!window.__REACT_APP_IS_MFE__,
        __MFE_CONTEXT__: !!window.__MFE_CONTEXT__,
        __SHELL_CONTEXT__: !!window.__SHELL_CONTEXT__,
      },
    }
  },
}
