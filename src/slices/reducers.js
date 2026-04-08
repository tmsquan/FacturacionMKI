import { combineReducers } from "redux";

// Front
import LayoutReducer from "./layouts/reducer";

// Authentication
import LoginReducer from "./auth/login/reducer";

//System
import SystemReducer from "./auth/system/reducer";

// Académica
import TalentoReducer from "./talento/reducer";

import DiplomasReducer from "./diplomas/reducer";
import ArchivosReducer from "./archivos/reducer";

import ClientesReducer from "./clientes/reducer";
import ProductosReducer from "./productos/reducer";
import FacturasReducer from "./facturas/reducer";

import BodegasReducer from "./inventario/bodegas/reducer";
import InventarioStockReducer from "./inventario/stock/reducer";
import InventarioMovimientosReducer from "./inventario/movimientos/reducer";

const rootReducer = combineReducers({
  Layout: LayoutReducer,
  Login: LoginReducer,
  System: SystemReducer,
  Talento: TalentoReducer,
  Diplomas: DiplomasReducer,
  Archivos: ArchivosReducer,
  Clientes: ClientesReducer,
  Productos: ProductosReducer,
  Facturas: FacturasReducer,
  Bodegas: BodegasReducer,
  InventarioStock: InventarioStockReducer,
  InventarioMovimientos: InventarioMovimientosReducer,
});

export default rootReducer;
