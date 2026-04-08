// AppWrapper.js - SOLUCIÓN FINAL CORRECTA
import React, { useEffect } from 'react';
import { Provider } from "react-redux";
import { BrowserRouter } from 'react-router-dom';
import { store, persistor } from "./slices";
import { PersistGate } from 'redux-persist/integration/react';
import { useDispatch } from 'react-redux';
import App from './App';
import AuthSync from './utils/AuthSync';

import "./i18n";
import lottie from "lottie-web";
import { defineElement } from "lord-icon-element";
import flatpickr from 'flatpickr';
import "flatpickr/dist/themes/material_blue.css";
import { Spanish } from 'flatpickr/dist/l10n/es.js';

defineElement(lottie.loadAnimation);
flatpickr.localize(Spanish);

const ConditionalAuthSync = ({ children }) => {
  const dispatch = useDispatch();
  
  useEffect(() => {
    const needsAuthSync = window.__REACT_APP_IS_MFE__ || window.__MFE_CONTEXT__;
    
    if (needsAuthSync) {
      const authSync = new AuthSync(dispatch);
      authSync.initialize();
      window.__APP1_AUTH_SYNC__ = authSync;
    }
  }, [dispatch]);
  
  return children;
};

const AppWrapper = () => {
  const isMFEMode = window.__REACT_APP_IS_MFE__ || window.__MFE_CONTEXT__;
  
  React.useEffect(() => {
    if (isMFEMode) {
      window.__REACT_APP_IS_MFE__ = true;
      console.log("✅ App1 ejecutándose como MFE");
      console.log("📍 URL:", window.location.pathname);
    } else {
      console.log("✅ App1 ejecutándose en modo standalone");
    }
  }, [isMFEMode]);

  const appContent = (
    <Provider store={store}>
      <PersistGate 
        loading={
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '200px',
            fontSize: '16px'
          }}>
            Cargando aplicación...
          </div>
        } 
        persistor={persistor}
      >
        <ConditionalAuthSync>
          <App />
        </ConditionalAuthSync>
      </PersistGate>
    </Provider>
  );

  // ⭐ CRÍTICO: En modo MFE, renderizar SIN Router
  // El Shell ya tiene el Router, nosotros solo renderizamos contenido
  if (isMFEMode) {
    console.log("🔧 Modo MFE - Renderizando sin Router (usando el del Shell)");
    return appContent;
  }

  // Modo Standalone - necesitamos nuestro propio Router
  console.log("🔧 Modo Standalone - Con BrowserRouter propio");
  return (
    <BrowserRouter>
      {appContent}
    </BrowserRouter>
  );
};

export default AppWrapper;