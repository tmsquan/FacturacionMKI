import React from 'react';
import { Navigate } from 'react-router-dom';

//pages
import Starter from '../pages/Pages/Starter/Starter';
import Home from '../pages/Pages/home/Home';

import Maintenance from '../pages/Pages/Maintenance/Maintenance';
import ComingSoon from '../pages/Pages/ComingSoon/ComingSoon';
import BasicLockScreen from '../pages/AuthenticationInner/LockScreen/BasicLockScr';

import Basic404 from '../pages/AuthenticationInner/Errors/Basic404';
import Cover404 from '../pages/AuthenticationInner/Errors/Cover404';
import Alt404 from '../pages/AuthenticationInner/Errors/Alt404';
import Error500 from '../pages/AuthenticationInner/Errors/Error500';

import Offlinepage from '../pages/AuthenticationInner/Errors/Offlinepage';

//login
import Login from '../pages/Authentication/Login';
import Logout from '../pages/Authentication/Logout';

//talento humano
import ActualizacionPendiente from '../pages/Pages/TalentoHumano/Pendiente/index';
import CatalogoUnidades from '../pages/Pages/TalentoHumano/CatalogoUnidades/index';
import GridEmpleados from '../pages/Pages/TalentoHumano/CatalogoEmpleados/Grid';
import ExpedientePersonal from '../pages/Pages/TalentoHumano/Expediente/index';

import Clientes from '../pages/Facturacion/Clientes/index';
import Productos from '../pages/Facturacion/Productos/index';
import Facturas from '../pages/Facturacion/Facturas/index';
import NuevaFactura from '../pages/Facturacion/Facturas/NuevaFactura';
import DetalleFactura from '../pages/Facturacion/Facturas/DetalleFactura';

import DashboardInventario from '../pages/Inventario/Dashboard/index';
import BodegasInventario from '../pages/Inventario/Bodegas/index';
import ProductosInventario from '../pages/Inventario/Productos/index';
import MovimientosInventario from '../pages/Inventario/Movimientos/index';
import NuevoMovimiento from '../pages/Inventario/Movimientos/NuevoMovimiento';
import Kardex from '../pages/Inventario/Kardex/index';


const authProtectedRoutes = [
  //Dashboard
  { path: '/dashboard', component: <Home /> },
  { path: '/start', component: <Starter /> },

  //PAGES
  { path: '/pages-starter', component: <Starter /> },

  //talento humano
  { path: '/pendientesactualizacion', component: <ActualizacionPendiente /> },
  { path: '/catalogounidades', component: <CatalogoUnidades /> },
  { path: '/gridpersonal', component: <GridEmpleados /> },
  { path: '/expedientepersonal', component: <ExpedientePersonal /> },

  // Facturación electrónica (Sigismund DTE — mock local)
  { path: '/facturacion/clientes', component: <Clientes /> },
  { path: '/facturacion/productos', component: <Productos /> },
  { path: '/facturacion/facturas', component: <Facturas /> },
  { path: '/facturacion/facturas/nueva/:tipoDte', component: <NuevaFactura /> },
  { path: '/facturacion/facturas/:id', component: <DetalleFactura /> },

  // Inventario (Sigismund DTE — mock local)
  { path: '/inventario', component: <DashboardInventario /> },
  { path: '/inventario/bodegas', component: <BodegasInventario /> },
  { path: '/inventario/productos', component: <ProductosInventario /> },
  { path: '/inventario/movimientos', component: <MovimientosInventario /> },
  { path: '/inventario/movimientos/nuevo', component: <NuevoMovimiento /> },
  { path: '/inventario/kardex', component: <Kardex /> },

  // Root redirect
  {
    path: '/',
    exact: true,
    component: <Navigate to="/dashboard" />,
  },
];

const publicRoutes = [
  // Authentication Page
  { path: '/logout', component: <Logout /> },
  { path: '/login', component: <Login /> },

  //AuthenticationInner pages
  { path: '/auth-lockscreen-basic', component: <BasicLockScreen /> },
  { path: '/auth-404-basic', component: <Basic404 /> },
  { path: '/auth-404-cover', component: <Cover404 /> },
  { path: '/auth-404-alt', component: <Alt404 /> },
  { path: '/auth-500', component: <Error500 /> },
  { path: '/pages-maintenance', component: <Maintenance /> },
  { path: '/pages-coming-soon', component: <ComingSoon /> },
  { path: '/auth-offline', component: <Offlinepage /> },
];

export { authProtectedRoutes, publicRoutes };
