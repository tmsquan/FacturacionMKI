import { createSlice } from "@reduxjs/toolkit";
import {
  getClientes,
  createCliente,
  updateCliente,
  toggleCliente,
} from "./thunk";

const CLIENTES_MOCK = [
  {
    id: 1,
    tipoDocumento: "36",
    numDocumento: "06142301831011",
    nrc: "123456-7",
    nombre: "Distribuidora García S.A. de C.V.",
    nombreComercial: "García Distribuciones",
    codActividad: "4690",
    descActividad: "Venta al por mayor",
    departamento: "06",
    municipio: "20",
    complemento: "Colonia Escalón, Calle La Reforma #123",
    telefono: "22981234",
    correo: "contacto@garcia.com.sv",
    activo: true,
  },
  {
    id: 2,
    tipoDocumento: "13",
    numDocumento: "04780512-3",
    nrc: null,
    nombre: "Carlos Ernesto Martínez López",
    nombreComercial: null,
    codActividad: "6201",
    descActividad: "Actividades de programación",
    departamento: "06",
    municipio: "23",
    complemento: "Residencial Santa Elena, Calle Cuscatlán #45",
    telefono: "72341256",
    correo: "carlos.martinez@email.com",
    activo: true,
  },
  {
    id: 3,
    tipoDocumento: "36",
    numDocumento: "06141405961015",
    nrc: "987654-3",
    nombre: "Inversiones López y Asociados S.A. de C.V.",
    nombreComercial: "ILA Business",
    codActividad: "4711",
    descActividad: "Venta al por menor en comercios",
    departamento: "05",
    municipio: "01",
    complemento: "Boulevard Merliot, Local 12-B",
    telefono: "25017890",
    correo: "ventas@ila.sv",
    activo: true,
  },
  {
    id: 4,
    tipoDocumento: "13",
    numDocumento: "05219876-1",
    nrc: null,
    nombre: "María Elena Rivas de Hernández",
    nombreComercial: "Dulces Doña Elena",
    codActividad: "1071",
    descActividad: "Elaboración de productos de panadería",
    departamento: "12",
    municipio: "01",
    complemento: "Av. Roosevelt Norte, Pasaje 5, Casa 8",
    telefono: "26661234",
    correo: "maria.rivas@email.com",
    activo: false,
  },
  {
    id: 5,
    tipoDocumento: "37",
    numDocumento: "AB1234567",
    nrc: null,
    nombre: "John Michael Smith",
    nombreComercial: null,
    codActividad: "6202",
    descActividad: "Consultoría en tecnología",
    departamento: "06",
    municipio: "22",
    complemento: "Res. Lomas Verdes, Polígono F, #45",
    telefono: "78543210",
    correo: "j.smith.consulting@mail.com",
    activo: true,
  },
  {
    id: 6,
    tipoDocumento: "03",
    numDocumento: "987654321",
    nrc: null,
    nombre: "Tech Solutions Guatemala, S.A.",
    nombreComercial: "TSG Regional",
    codActividad: "4651",
    descActividad: "Venta por mayor de equipos informáticos",
    departamento: "06",
    municipio: "20",
    complemento: "Torre Futura, Piso 8, Oficina 801",
    telefono: "22335678",
    correo: "facturacion@tsg.gt",
    activo: true,
  },
  {
    id: 7,
    tipoDocumento: "36",
    numDocumento: "06142801987654",
    nrc: "456789-1",
    nombre: "Constructora del Pacífico S.A. de C.V.",
    nombreComercial: "Conspacífico",
    codActividad: "4120",
    descActividad: "Construcción de edificios",
    departamento: "08",
    municipio: "01",
    complemento: "Km 32 Carretera Litoral, Bodega 3",
    telefono: "23337890",
    correo: "obras@conspacifico.sv",
    activo: true,
  },
  {
    id: 8,
    tipoDocumento: "13",
    numDocumento: "03987654-2",
    nrc: null,
    nombre: "Ana Lucía Gómez Pérez",
    nombreComercial: null,
    codActividad: "8610",
    descActividad: "Servicios médicos generales",
    departamento: "11",
    municipio: "01",
    complemento: "Clínica Santa Lucía, Consultorio 4",
    telefono: "26267890",
    correo: "dra.gomez@clinicmail.sv",
    activo: true,
  },
];

const initialState = {
  clientes: CLIENTES_MOCK,
  clienteSeleccionado: null,
  loading: false,
  error: null,
};

const clientesSlice = createSlice({
  name: "clientes",
  initialState,
  reducers: {
    seleccionarCliente(state, action) {
      state.clienteSeleccionado = action.payload;
    },
    limpiarSeleccion(state) {
      state.clienteSeleccionado = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getClientes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getClientes.fulfilled, (state, action) => {
        state.loading = false;
        state.clientes = action.payload;
      })
      .addCase(getClientes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createCliente.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCliente.fulfilled, (state, action) => {
        state.loading = false;
        state.clientes.push(action.payload);
      })
      .addCase(createCliente.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateCliente.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCliente.fulfilled, (state, action) => {
        state.loading = false;
        const i = state.clientes.findIndex((c) => c.id === action.payload.id);
        if (i >= 0) state.clientes[i] = action.payload;
      })
      .addCase(updateCliente.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(toggleCliente.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleCliente.fulfilled, (state, action) => {
        state.loading = false;
        const c = state.clientes.find((x) => x.id === action.payload.id);
        if (c) c.activo = action.payload.activo;
      })
      .addCase(toggleCliente.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { seleccionarCliente, limpiarSeleccion } = clientesSlice.actions;
export default clientesSlice.reducer;
