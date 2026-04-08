// AuthSync.js - Versión mejorada para modo híbrido (MFE + Standalone)
// app1/src/utils/AuthSync.js
import { onGetModuloList } from "../slices/auth/system/thunk";
import { useDispatch } from 'react-redux';
import axios from "axios";

import {setMainApiAuthorization} from '../helpers/main_api_helper';


class AuthSync {
  constructor(dispatch) {
    this.dispatch = dispatch;
    this.isInitialized = false;
    this.isMFEMode = false;
  }

  // Detectar si estamos en modo MFE
  detectMFEMode() {
    // Verificar múltiples indicadores de modo MFE
    const hasMFEFlag = window.__REACT_APP_IS_MFE__;
    const hasShellContext = window.__MFE_CONTEXT__;
    const hasShellNavigation = typeof window.dispatchEvent === 'function' && 
                              document.querySelector('div[data-remote="app1"]');
    
    this.isMFEMode = hasMFEFlag || hasShellContext || hasShellNavigation;
    
  ////console.log(`🔍 Modo detectado: ${this.isMFEMode ? 'MFE' : 'Standalone'}`);
    return this.isMFEMode;
  }

  // Sincronizar estado SOLO en modo MFE
  syncFromShell() {
    if (!this.isMFEMode) {
      ////console.log('⚠️ No estamos en modo MFE, saltando sincronización desde Shell');
      return false;
    }

    ////console.log('🔄 Sincronizando autenticación desde Shell...');
    
    try {
      // Intentar obtener datos del contexto global del Shell
      const shellContext = window.__MFE_CONTEXT__;
      
      if (shellContext && shellContext.isAuthenticated) {
      ////console.log('✅ Datos encontrados en contexto Shell:', shellContext);
      ////console.log('este es en el authsync cuando estas haciendo el dispatch');

        ////console.log('este es el on get modulo de auth sync antes');
        
        const { authData, userData, token } = shellContext;
        const authToken = token || authData?.token;
        const authUser = userData || authData?.user || authData?.userProfile;
        
        if (authToken && authUser) {
          // Actualizar localStorage SOLO si los datos son diferentes
          // const currentToken = localStorage.getItem('authToken');
          // const currentUser = localStorage.getItem('authUser');
          
          // if (currentToken !== authToken || currentUser !== JSON.stringify(authUser)) {
          //   localStorage.setItem('authToken', authToken);
          //   localStorage.setItem('authUser', JSON.stringify(authUser));
          //   ////console.log('💾 Datos actualizados en localStorage de app1');
          // }

        ////console.log('AQUI ESTA EL USER QUE ESTAS BUSCANDO 9999999999999999999999999999 , ' , authUser);
        ////console.log('ID ROL' , authUser.roles[0]);


          const arr = {
            id_usuario : authUser.codigo,
            usuario: authUser.nombre,
            usuario2: authUser.usuario,
            idRol: authUser.roles[0].codigo,
            codcil:174,
            rol: authUser.roles[0].rol,
            token: token
          }
          
        ////console.log('este es el authuser que estas queriendo usar ********************** 555555555555555555555');

        ////console.log('este es authuser: ' + authUser);
        ////console.log('este es authtoken: ' + authToken);

           
          // Actualizar Redux store
          this.dispatch({
            type: 'login/loginSuccess',
            payload: {
              user: arr,
              token: authToken
            }
          });
           setMainApiAuthorization(authToken);

          this.dispatch(onGetModuloList("AC"));

        ////console.log('este es el on get modulo de auth sync despues');

          ////console.log('🔄 Redux store de app1 actualizado desde Shell');
          return true;
        }
      }
      
      ////console.log('❌ No se encontraron datos válidos en el Shell');
      return false;
      
    } catch (error) {
      console.error('❌ Error en sincronización desde Shell:', error);
      return false;
    }
  }


  setupMFEListeners() {
    if (!this.isMFEMode) return;
    
    ////console.log('🎧 Configurando listeners para modo MFE...');
    
    // Escuchar cambios en localStorage
    window.addEventListener('storage', (e) => {
      if (e.key === 'authToken' || e.key === 'authUser') {
        ////console.log('🔄 Cambio detectado en localStorage:', e.key);
        this.syncFromShell();
      }
    });

    // Escuchar eventos personalizados del Shell
    window.addEventListener('mfe-auth-update', (e) => {
      ////console.log('🔄 Evento de actualización de auth recibido:', e.detail);
      this.syncFromShell();
    });
  }

  // Inicializar según el modo detectado
  initialize() {
    if (this.isInitialized) return;
    
    ////console.log('🚀 Inicializando AuthSync...');
    
    // Detectar modo
    this.detectMFEMode();
    
    let syncSuccess = false;
    
    if (this.isMFEMode) {
      ////console.log('🔧 Configurando para modo MFE');
      
      // En modo MFE: primero intentar Shell, luego localStorage
      syncSuccess = this.syncFromShell();
      
      if (!syncSuccess) {
        // syncSuccess = this.loadFromLocalStorage();
      ////console.log('sync succes');
        
      }
      
      // Configurar listeners para MFE
      this.setupMFEListeners();
      
      // Reintentos solo en modo MFE si no hay datos
      if (!syncSuccess) {
        this.setupRetryMechanism();
      }
      
    } else {
      ////console.log('🏠 Configurando para modo Standalone');
      
      // En modo Standalone: solo usar localStorage (comportamiento normal)
      // syncSuccess = this.loadFromLocalStorage();
    ////console.log('aqui es donde caeria para agarrar del local storage');
      
    }
    
    this.isInitialized = true;
    ////console.log(`✅ AuthSync inicializado en modo ${this.isMFEMode ? 'MFE' : 'Standalone'}`);
    
    return syncSuccess;
  }

  // Mecanismo de reintentos SOLO para modo MFE
  setupRetryMechanism() {
    ////console.log('⏱️ Configurando reintentos para modo MFE...');
    
    let retries = 0;
    const maxRetries = 6; // 30 segundos total
    
    const retrySync = setInterval(() => {
      retries++;
      ////console.log(`🔄 Reintento MFE ${retries}/${maxRetries}...`);
      
      if (this.syncFromShell() || retries >= maxRetries) {
        clearInterval(retrySync);
        if (retries >= maxRetries) {
          ////console.log('❌ Máximo de reintentos MFE alcanzado');
        }
      }
    }, 5000);
  }


}

export default AuthSync;