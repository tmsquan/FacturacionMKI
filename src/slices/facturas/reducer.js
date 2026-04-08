import { createSlice } from "@reduxjs/toolkit";
import {
  getFacturas,
  guardarBorradorFactura,
  emitirFactura,
} from "./thunk";

const item = (desc, cant, precio, descuento = 0) => {
  const sub = Number(cant) * Number(precio) - Number(descuento);
  return {
    productoId: null,
    descripcion: desc,
    cantidad: cant,
    precioUnit: precio,
    descuento,
    subtotal: Math.round(sub * 100) / 100,
  };
};

const FACTURAS_MOCK = [
  {
    id: 1,
    tipoDte: "01",
    numeroControl: "DTE-01-M001P001-000000000000001",
    codigoGeneracion: "FF54E9DB-79C3-42CE-B432-EC522C97EFB9",
    selloRecibido: "2024112611391215512558BDE316...",
    fechaEmision: "2024-11-26",
    horaEmision: "13:39:12",
    ambiente: "00",
    estado: "PROCESADO",
    condicionOperacion: 1,
    receptor: null,
    clienteNombre: "Consumidor final",
    items: [item("Servicio de Consultoría TI", 1, 500, 0)],
    pagos: [{ formaPago: "01", monto: 565.0, referencia: "" }],
    totalNoSujeto: 0,
    totalExento: 0,
    totalGravado: 500,
    iva: 65,
    totalPagar: 565,
  },
  {
    id: 2,
    tipoDte: "01",
    numeroControl: "DTE-01-M001P001-000000000000002",
    codigoGeneracion: "AA11E9DB-79C3-42CE-B432-EC522C97EFC0",
    selloRecibido: "2024112712000005512558BDE317...",
    fechaEmision: "2024-11-27",
    horaEmision: "10:15:00",
    ambiente: "00",
    estado: "PROCESADO",
    condicionOperacion: 1,
    receptor: {
      tipoDocumento: "36",
      numDocumento: "06142301831011",
      nrc: "123456-7",
      nombre: "Distribuidora García S.A. de C.V.",
      nombreComercial: "García Distribuciones",
      departamento: "06",
      municipio: "20",
      complemento: "Colonia Escalón, Calle La Reforma #123",
      telefono: "22981234",
      correo: "contacto@garcia.com.sv",
    },
    clienteNombre: "Distribuidora García S.A. de C.V.",
    items: [
      item("Mantenimiento de servidores mensual", 2, 1200, 0),
      item("Licencia Software Anual", 3, 250, 50),
    ],
    pagos: [{ formaPago: "03", monto: 3503, referencia: "AUTH-998877" }],
    totalNoSujeto: 0,
    totalExento: 0,
    totalGravado: 3100,
    iva: 403,
    totalPagar: 3503,
  },
  {
    id: 3,
    tipoDte: "03",
    numeroControl: "DTE-03-M001P001-000000000000003",
    codigoGeneracion: "BB22F0EC-88D4-53DF-C543-FD633D08A0D1",
    selloRecibido: "2024120114302215512558BDE318...",
    fechaEmision: "2024-12-01",
    horaEmision: "14:30:22",
    ambiente: "00",
    estado: "PROCESADO",
    condicionOperacion: 2,
    receptor: {
      tipoDocumento: "36",
      numDocumento: "06141405961015",
      nrc: "987654-3",
      nombre: "Inversiones López y Asociados S.A. de C.V.",
      nombreComercial: "ILA Business",
      departamento: "05",
      municipio: "01",
      complemento: "Boulevard Merliot, Local 12-B",
      telefono: "25017890",
      correo: "ventas@ila.sv",
    },
    clienteNombre: "Inversiones López y Asociados S.A. de C.V.",
    items: [
      item("Servicio de Consultoría TI", 10, 500, 100),
      item("Teclado Mecánico USB", 15, 85, 0),
    ],
    pagos: [],
    totalNoSujeto: 0,
    totalExento: 0,
    totalGravado: 6175,
    iva: 802.75,
    totalPagar: 6977.75,
  },
  {
    id: 4,
    tipoDte: "01",
    numeroControl: "",
    codigoGeneracion: "",
    selloRecibido: "",
    fechaEmision: "2025-01-10",
    horaEmision: "09:00:00",
    ambiente: "00",
    estado: "PENDIENTE",
    condicionOperacion: 1,
    receptor: null,
    clienteNombre: "Consumidor final",
    items: [item("Licencia Software Anual", 1, 250, 0)],
    pagos: [],
    totalNoSujeto: 0,
    totalExento: 0,
    totalGravado: 250,
    iva: 32.5,
    totalPagar: 282.5,
  },
  {
    id: 5,
    tipoDte: "01",
    numeroControl: "DTE-01-M001P001-000000000000099",
    codigoGeneracion: "CC00DEAD-0000-4000-8000-000000000005",
    selloRecibido: "RECHAZADO-MH-SIMULADO...",
    fechaEmision: "2025-01-05",
    horaEmision: "11:22:00",
    ambiente: "00",
    estado: "RECHAZADO",
    condicionOperacion: 1,
    receptor: {
      tipoDocumento: "13",
      numDocumento: "05219876-1",
      nrc: null,
      nombre: "María Elena Rivas de Hernández",
      nombreComercial: "Dulces Doña Elena",
      departamento: "12",
      municipio: "01",
      complemento: "Av. Roosevelt Norte, Pasaje 5",
      telefono: "26661234",
      correo: "maria.rivas@email.com",
    },
    clienteNombre: "María Elena Rivas de Hernández",
    items: [item("Cable HDMI 2m (par)", 4, 12.5, 0)],
    pagos: [{ formaPago: "01", monto: 56.5, referencia: "" }],
    totalNoSujeto: 0,
    totalExento: 0,
    totalGravado: 50,
    iva: 6.5,
    totalPagar: 56.5,
  },
];

const initialState = {
  facturas: FACTURAS_MOCK,
  loading: false,
  error: null,
};

const facturasSlice = createSlice({
  name: "facturas",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getFacturas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFacturas.fulfilled, (state, action) => {
        state.loading = false;
        state.facturas = action.payload;
      })
      .addCase(getFacturas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(guardarBorradorFactura.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(guardarBorradorFactura.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.facturas.findIndex((f) => f.id === action.payload.id);
        if (idx >= 0) state.facturas[idx] = action.payload;
        else state.facturas.push(action.payload);
      })
      .addCase(guardarBorradorFactura.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(emitirFactura.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(emitirFactura.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.facturas.findIndex((f) => f.id === action.payload.id);
        if (idx >= 0) state.facturas[idx] = action.payload;
        else state.facturas.push(action.payload);
      })
      .addCase(emitirFactura.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default facturasSlice.reducer;
