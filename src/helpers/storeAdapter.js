// helpers/storeAdapter.js
import CryptoJS from 'crypto-js';
import { LOCAL_STORAGE, LOCAL_STORAGE_SHELL } from '../config';

/**
 * 🔑 CRÍTICO: Este debe ser EXACTAMENTE el mismo secret que usa el Shell
 * En el Shell probablemente sea: LOCAL_STORAGE_SHELL.SECRET_KEY
 */
const getShellSecret = () => {
  // Primero intenta usar el secret configurado del shell
  if (LOCAL_STORAGE_SHELL.SECRET_KEY) {
    return LOCAL_STORAGE_SHELL.SECRET_KEY;
  }

  // Fallback a variables de entorno
  return process.env.REACT_APP_PERSIST_SECRET || process.env.REACT_APP_STORE_SECRET || 'ooPs_PandaDev25$$';
};

/**
 * Desencripta un valor SI está cifrado, o lo parsea si es JSON plano
 */
function decryptValue(value) {
  if (!value) {
    return null;
  }

  // Si ya es un objeto, devolverlo directamente
  if (typeof value === 'object') {
    return value;
  }

  if (typeof value !== 'string') {
    return null;
  }

  // Si el valor viene envuelto en comillas JSON, quitarlas primero
  // Ejemplo: '"U2FsdGVkX1..."' → 'U2FsdGVkX1...'
  let cleanValue = value;
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      cleanValue = JSON.parse(value);
    } catch {
      // Si falla, usar el valor original
    }
  }

  // ⚠️ IMPORTANTE: Verificar si está cifrado ANTES de intentar parsear
  // Si empieza con "U2FsdGVkX1" definitivamente está cifrado
  if (cleanValue.startsWith('U2FsdGVkX1')) {
    const secret = getShellSecret();

    console.log('🔓 Desencriptando con CryptoJS AES...');

    try {
      const bytes = CryptoJS.AES.decrypt(cleanValue, secret);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);

      if (!decrypted) {
        console.error('❌ Desencriptación falló - verifica el SECRET_KEY');
        console.error('   Secret usado:', secret);
        return null;
      }

      console.log('✅ Desencriptación exitosa!');
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('❌ Error desencriptando:', error.message);
      return null;
    }
  }

  // Si no está cifrado, intentar como JSON plano
  try {
    return JSON.parse(cleanValue);
  } catch {
    return null;
  }
}

/**
 * Clase para adaptar datos entre el store del Shell y la Remote App
 */
export class StoreAdapter {
  constructor() {
    this.isMFE = this.detectMFEMode();
    this.config = this.isMFE ? LOCAL_STORAGE_SHELL : LOCAL_STORAGE;
    /*
    console.log(`🔧 StoreAdapter: Modo ${this.isMFE ? 'MFE' : 'Standalone'}`);
    console.log(`🔑 Usando PERSIST_KEY: ${this.config.PERSIST_KEY}`);
    console.log(`🔑 Usando SECRET_KEY: ${this.isMFE ? getShellSecret() : 'N/A (standalone)'}`);
    */
  }

  /**
   * Detecta si estamos en modo MFE (dentro del Shell)
   */
  detectMFEMode() {
    // Método 1: Verificar variable global del Shell
    if (window.__REACT_APP_IS_MFE__) {
      console.log('🔍 Detectando modo - __REACT_APP_IS_MFE__: ✓ true');
      return true;
    }

    // Método 2: Verificar si existe el contexto MFE
    if (window.__MFE_CONTEXT__) {
      console.log('🔍 Detectando modo - __MFE_CONTEXT__: ✓ Existe');
      return true;
    }

    // Método 3: Verificar localStorage del Shell
    const shellStoreKey = `persist:${LOCAL_STORAGE_SHELL.PERSIST_KEY}`;
    const hasShellStore = !!localStorage.getItem(shellStoreKey);

    //console.log(`🔍 Detectando modo - Shell store (${shellStoreKey}):`, hasShellStore ? "✓ Existe" : "✗ No existe");

    return hasShellStore;
  }

  /**
   * Lee un slice del store persistido
   */
  getPersistedSlice(sliceName) {
    try {
      const persistKey = `persist:${this.config.PERSIST_KEY}`;
      const storeJson = localStorage.getItem(persistKey);

      if (!storeJson) {
        console.log(`📭 No existe store: ${persistKey}`);
        return null;
      }

      // El root siempre es JSON plano
      const store = JSON.parse(storeJson);

      if (!store[sliceName]) {
        console.log(`📭 Slice "${sliceName}" no existe en el store`);
        return null;
      }

      const sliceValue = store[sliceName];

      // 🔍 DEBUG: Ver qué tipo de dato es
      const hasQuotes = typeof sliceValue === 'string' && sliceValue.startsWith('"') && sliceValue.endsWith('"');
      /*
      console.log(`🔍 Slice "${sliceName}" - Tipo original:`, typeof sliceValue);
      console.log(`🔍 Tiene comillas JSON:`, hasQuotes);
      console.log(`🔍 Primeros 100 chars:`, typeof sliceValue === 'string' ? sliceValue.substring(0, 100) : JSON.stringify(sliceValue).substring(0, 100));
      */
      const isCrypto = typeof sliceValue === 'string' && (sliceValue.startsWith('U2FsdGVkX1') || sliceValue.startsWith('"U2FsdGVkX1'));

      /*if (isCrypto) {
        console.log(`🔐 Desencriptando slice "${sliceName}"...`);
      } else {
        console.log(`📄 Parseando slice "${sliceName}" (JSON plano)...`);
      }*/

      const parsed = decryptValue(sliceValue);

      if (!parsed) {
        console.error(`❌ No se pudo procesar slice "${sliceName}"`);
        return null;
      }
      /*
      console.log(`✅ Slice "${sliceName}" procesado correctamente`);
      console.log(`📊 Resultado - Tipo:`, typeof parsed, 'Keys:', Object.keys(parsed).slice(0, 10));*/

      return parsed;
    } catch (error) {
      console.error(`❌ Error leyendo slice "${sliceName}":`, error);
      return null;
    }
  }

  /**
   * Obtiene datos de login
   */
  getLoginData() {
    const loginData = this.getPersistedSlice('Login');

    if (!loginData) {
      return null;
    }

    // Si estamos en MFE, adaptar estructura del Shell a la que espera la app
    if (this.isMFE) {
      return this.adaptShellLoginData(loginData);
    }

    return loginData;
  }

  /**
   * Adapta los datos de login del Shell al formato de la Remote App
   */
  adaptShellLoginData(shellData) {
    // 🔍 LOG COMPLETO de lo que recibimos
    console.log('🔄 Adaptando datos del Shell:');
    console.log('  📦 Tipo de dato:', typeof shellData);
    console.log('  📦 Es array:', Array.isArray(shellData));
    console.log('  📦 Keys (primeras 10):', Object.keys(shellData).slice(0, 10));

    // Si es un string (no debería llegar aquí, pero por si acaso)
    if (typeof shellData === 'string') {
      console.error('  ❌ ERROR: shellData es un string, debería ser un objeto');
      console.log('  📦 Contenido (primeros 100 chars):', shellData.substring(0, 100));
      return {
        user: null,
        token: null,
        error: 'Datos en formato incorrecto',
        loading: false,
        isUserLogout: false,
        isLockScreen: false,
        errorMsg: false,
      };
    }

    console.log('  🔍 Verificaciones:');
    console.log('    - shellData.user:', !!shellData.user);
    console.log('    - shellData.token:', !!shellData.token);
    console.log('    - shellData.usuario:', !!shellData.usuario);
    console.log('    - shellData.codigo:', !!shellData.codigo);

    // Intentar obtener el usuario de diferentes lugares posibles
    const shellUser = shellData.user || (shellData.codigo ? shellData : null) || (shellData.usuario ? shellData : null);

    const shellToken = shellData.token || shellUser?.token;

    if (!shellUser) {
      console.warn('⚠️ No hay usuario en los datos del Shell');
      console.log('   Keys disponibles:', Object.keys(shellData).slice(0, 20));
      return {
        user: null,
        token: shellToken || null,
        error: shellData.error || '',
        loading: false,
        isUserLogout: false,
        isLockScreen: false,
        errorMsg: false,
      };
    }

    // Construir usuario adaptado
    const firstRole = shellUser.roles?.[0];

    const adaptedUser = {
      // IDs
      id_usuario: shellUser.codigo || shellUser.id_usuario,
      usr_codigo: shellUser.codigo,
      codigo: shellUser.codigo,

      // Usuario
      usuario: shellUser.usuario,
      usr_usuario: shellUser.usuario,

      // Nombre
      usr_nombre: shellUser.nombre || '',
      nombre: shellUser.nombre || '',
      usr_apellido: shellUser.apellido || '',

      // Email
      usr_email: shellUser.email || shellUser.correo || '',

      // Rol
      idRol: firstRole?.codigo || 1,
      usr_rol: firstRole?.codigo || 1,
      rol: firstRole?.rol || 'USER',
      usr_rol_nombre: firstRole?.rol || 'USER',
      roles: shellUser.roles || [],

      // Otros
      empleadoID: shellUser.empleadoID || 0,
      aplicaciones: shellUser.aplicaciones || [],
      token: shellToken || '',
      codcil: shellUser.codcil || 174,
      usr_ciclo: shellUser.codcil || 174,
      usr_superusuario: firstRole?.rol === 'ADMINISTRADORES',
      usr_activo: shellUser.usr_activo !== undefined ? shellUser.usr_activo : true,
      usuario2: shellUser.usuario2 || '',
      usr_usuario2: shellUser.usuario2 || '',
    };

    console.log('✅ Usuario adaptado:', {
      id: adaptedUser.id_usuario,
      usuario: adaptedUser.usuario,
      rol: adaptedUser.rol,
      hasToken: !!adaptedUser.token,
    });

    return {
      user: adaptedUser,
      token: shellToken || '',
      error: shellData.error || '',
      loading: false,
      isUserLogout: false, // Forzado a false en MFE
      isLockScreen: false, // Forzado a false en MFE
      errorMsg: false,
    };
  }

  /**
   * Obtiene datos del sistema
   */
  getSystemData() {
    const systemData = this.getPersistedSlice('System');

    if (!systemData) {
      return null;
    }

    if (this.isMFE) {
      return {
        moduloList: systemData.moduloList || [],
        menuList: systemData.menuList || [],
        autorizacionList: systemData.autorizacionList || [],
        currentModulo: systemData.currentModulo || {},
        systemError: systemData.systemError || null,
      };
    }

    return systemData;
  }

  /**
   * Verifica autenticación
   */
  isAuthenticated() {
    const loginData = this.getLoginData();

    if (!loginData?.user) {
      return false;
    }

    // En MFE: verificar que tenga código de usuario
    if (this.isMFE) {
      return !!(loginData.user.codigo || loginData.user.id_usuario);
    }

    // Standalone: verificar token
    return !!(loginData.token && loginData.user);
  }

  /**
   * Obtiene el token
   */
  getAuthToken() {
    const loginData = this.getLoginData();
    return loginData?.token || null;
  }

  /**
   * Obtiene info del usuario
   */
  getUserInfo() {
    const loginData = this.getLoginData();
    return loginData?.user || null;
  }

  /**
   * Debug - método público
   */
  debug() {
    console.log('=== 🔍 StoreAdapter Debug ===');
    console.log('Modo:', this.isMFE ? 'MFE' : 'Standalone');
    console.log('Config:', this.config);
    console.log('Secret:', this.isMFE ? getShellSecret() : 'N/A');

    const loginData = this.getLoginData();
    console.log('Login data:', loginData);
    console.log('Autenticado:', this.isAuthenticated());

    console.log('LocalStorage keys:', Object.keys(localStorage));
    console.log('===============================');
  }

  /**
   * Debug interno - muestra la estructura RAW del localStorage
   */
  debugRawStorage() {
    console.log('=== 🔍 Debug RAW Storage ===');

    const persistKey = `persist:${this.config.PERSIST_KEY}`;
    const storeJson = localStorage.getItem(persistKey);

    if (!storeJson) {
      console.log('❌ No existe store:', persistKey);
      return;
    }

    const store = JSON.parse(storeJson);
    console.log('📦 Store keys:', Object.keys(store));

    // Mostrar cada slice sin desencriptar
    Object.keys(store).forEach((key) => {
      const value = store[key];
      console.log(`\n🔑 Slice: ${key}`);
      console.log('  Tipo:', typeof value);
      console.log('  Cifrado:', typeof value === 'string' && value.startsWith('U2FsdGVkX1'));
      console.log('  Primeros 100 chars:', typeof value === 'string' ? value.substring(0, 100) : value);
    });

    console.log('\n===============================');
  }
}

// Singleton
export const storeAdapter = new StoreAdapter();

// Exports
export const getLoginDataFromStore = () => storeAdapter.getLoginData();
export const getSystemDataFromStore = () => storeAdapter.getSystemData();
export const isUserAuthenticated = () => storeAdapter.isAuthenticated();
export const getAuthTokenFromStore = () => storeAdapter.getAuthToken();
export const getUserInfoFromStore = () => storeAdapter.getUserInfo();
export const debugStoreAdapter = () => storeAdapter.debug();
export const debugRawStorage = () => storeAdapter.debugRawStorage();

// ⭐ CRÍTICO: Exports de modo - delegando al StoreAdapter que ya tiene la lógica
export const isMFEMode = () => storeAdapter.isMFE;
export const isStandaloneMode = () => !storeAdapter.isMFE;
