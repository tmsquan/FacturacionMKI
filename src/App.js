'use client';

import { useEffect, useState } from 'react';
//import Scss
import './assets/scss/themes.scss';

//import Route
import Route from './Routes';

// Backend
import { useSelector, useDispatch } from 'react-redux';
import { setAuthorization } from './helpers/api_helper';
import { createSelector } from 'reselect';

// Store Adapter
import { storeAdapter, getAuthTokenFromStore, debugStoreAdapter } from './helpers/storeAdapter';
import { initializeFromStore } from './slices/auth/login/thunk';
import { ModeDetector } from './helpers/modeDetector';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const SetupInterceptor = () => {
  const getAuthState = createSelector(
    (state) => state,
    ({ Login }) => Login
  );

  const { token: localToken } = useSelector(getAuthState);

  // Obtener token desde el adaptador (puede ser del Shell o local)
  const adaptedToken = getAuthTokenFromStore();

  // Usar el token que esté disponible
  const activeToken = localToken || adaptedToken;

  // ⚠️ Sólo setear Authorization si HAY token (evita pisarlo con undefined en el primer tick)
  if (activeToken) {
    setAuthorization(activeToken);
  }

  return activeToken;
};

import { useLocation } from 'react-router-dom';

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const [authBootstrapped, setAuthBootstrapped] = useState(() => {
    const isStandalone = !ModeDetector.isMFEMode();
    return isStandalone;
  });

  // Obtener el usuario del store local
  const userData = useSelector((state) => state.Login?.user);

  SetupInterceptor();

  useEffect(() => {
    const isMFE = ModeDetector.isMFEMode();
    /*
    console.log('📍 Current location:', location.pathname);
    console.log('🔧 Mode:', isMFE ? 'MFE' : 'Standalone');
    */
    const initApp = async () => {
      const isMFE = ModeDetector.isMFEMode();
      //console.log('🚀 App - Inicializando en modo:', isMFE ? 'MFE' : 'Standalone');

      if (isMFE) {
        // Solo intentar cargar datos del Shell si estamos en modo MFE
        try {
          console.log('🔄 Cargando datos del Shell...');

          // Debug del store adapter antes de cargar
          debugStoreAdapter();

          await dispatch(initializeFromStore());

          // Debug después de cargar
          console.log('📊 Estado después de initializeFromStore:');
          debugStoreAdapter();

          console.log('✅ Datos del Shell cargados');
        } catch (error) {
          console.warn('⚠️ Error cargando datos del Shell:', error);
        } finally {
          setAuthBootstrapped(true);
        }
      } else {
        // 💻 Modo Standalone: no dependemos del Shell
        //console.log('💻 Modo Standalone: inicialización directa');
        setAuthBootstrapped(true);
      }

      // Debug en desarrollo
      /*if (process.env.NODE_ENV === 'development') {
        storeAdapter.debugCurrentState();
      }*/
    };

    initApp();
  }, [dispatch]);

  // Debug cuando cambia el userData
  useEffect(() => {
    //console.log('👤 Usuario actual en App:', userData);
  }, [userData]);

  if (!authBootstrapped) {
    const isMFE = ModeDetector.isMFEMode();
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '12px',
          backgroundColor: '#f8f9fa',
        }}
      >
        <div className="spinner-border text-primary" role="status" />
        <div style={{ textAlign: 'center' }}>
          <div>🔄 Sincronizando sesión...</div>
          <small className="text-muted">Modo: {isMFE ? 'MFE (Remote)' : 'Standalone'}</small>
        </div>
      </div>
    );
  }

  return (
    <>
      <Route />
      <ToastContainer newestOnTop />
    </>
  );
}

export default App;
