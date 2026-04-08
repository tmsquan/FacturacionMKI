import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  CardBody,
  CardHeader,
  Col,
  Container,
  Row,
  Button,
  Label,
  Input,
  Table,
  Alert,
  ListGroup,
  ListGroupItem,
} from "reactstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import {
  guardarBorradorFactura,
  emitirFactura,
} from "../../../slices/thunks";
import {
  labelTipoDte,
  montoALetras,
  FORMAS_PAGO,
  CONDICIONES_OPERACION,
} from "../../../helpers/catalogosDTE";

const UMBRAL_RECEPTOR = 1095;

const nuevoRenglon = () => ({
  key: `${Date.now()}-${Math.random()}`,
  productoId: "",
  descripcion: "",
  cantidad: 1,
  precioUnit: 0,
  descuento: 0,
});

const clienteAReceptor = (c) => ({
  tipoDocumento: c.tipoDocumento,
  numDocumento: c.numDocumento,
  nrc: c.nrc,
  nombre: c.nombre,
  nombreComercial: c.nombreComercial,
  departamento: c.departamento,
  municipio: c.municipio,
  complemento: c.complemento,
  telefono: c.telefono,
  correo: c.correo,
});

const NuevaFactura = () => {
  const { tipoDte } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const clientes = useSelector((s) => s.Clientes.clientes).filter((c) => c.activo);
  const productos = useSelector((s) => s.Productos.productos).filter((p) => p.activo);

  document.title = `${labelTipoDte(tipoDte)} | Sigismund DTE`;

  const hoy = new Date().toISOString().slice(0, 10);
  const [fechaEmision, setFechaEmision] = useState(hoy);
  const [condicionOperacion, setCondicionOperacion] = useState(1);
  const [receptor, setReceptor] = useState(null);
  const [buscaCliente, setBuscaCliente] = useState("");
  const [showCli, setShowCli] = useState(false);
  const [items, setItems] = useState([nuevoRenglon()]);
  const [pagos, setPagos] = useState([
    { key: "p1", formaPago: "01", monto: "", referencia: "" },
  ]);
  const [draftId, setDraftId] = useState(null);
  const [busy, setBusy] = useState(false);

  const clientesFiltrados = useMemo(() => {
    const t = buscaCliente.trim().toLowerCase();
    if (!t) return clientes.slice(0, 8);
    return clientes
      .filter(
        (c) =>
          (c.nombre || "").toLowerCase().includes(t) ||
          (c.numDocumento || "").toLowerCase().includes(t)
      )
      .slice(0, 12);
  }, [clientes, buscaCliente]);

  const totales = useMemo(() => {
    let totalGravado = 0;
    items.forEach((l) => {
      const sub =
        Number(l.cantidad) * Number(l.precioUnit) - Number(l.descuento || 0);
      if (Number.isFinite(sub) && sub > 0) totalGravado += sub;
    });
    totalGravado = Math.round(totalGravado * 100) / 100;
    const iva = Math.round(totalGravado * 0.13 * 100) / 100;
    const totalPagar = Math.round((totalGravado + iva) * 100) / 100;
    return {
      totalNoSujeto: 0,
      totalExento: 0,
      totalGravado,
      iva,
      totalPagar,
    };
  }, [items]);

  const requiereReceptor =
    tipoDte === "03" || totales.totalPagar >= UMBRAL_RECEPTOR;

  const updateLine = (key, field, value) => {
    setItems((rows) =>
      rows.map((r) => (r.key === key ? { ...r, [field]: value } : r))
    );
  };

  const addLine = () => setItems((rows) => [...rows, nuevoRenglon()]);
  const delLine = (key) =>
    setItems((rows) => (rows.length <= 1 ? rows : rows.filter((r) => r.key !== key)));

  const seleccionarProducto = (key, prod) => {
    updateLine(key, "productoId", prod.id);
    updateLine(key, "descripcion", prod.descripcion);
    updateLine(key, "precioUnit", prod.precio);
  };

  const addPago = () =>
    setPagos((p) => [
      ...p,
      { key: `p-${Date.now()}`, formaPago: "01", monto: "", referencia: "" },
    ]);
  const delPago = (key) =>
    setPagos((p) => (p.length <= 1 ? p : p.filter((x) => x.key !== key)));
  const updatePago = (key, field, value) => {
    setPagos((rows) =>
      rows.map((r) => (r.key === key ? { ...r, [field]: value } : r))
    );
  };

  const itemsPayload = items
    .filter((l) => (l.descripcion || "").trim())
    .map((l) => {
      const sub =
        Number(l.cantidad) * Number(l.precioUnit) - Number(l.descuento || 0);
      return {
        productoId: l.productoId || null,
        descripcion: l.descripcion.trim(),
        cantidad: Number(l.cantidad),
        precioUnit: Number(l.precioUnit),
        descuento: Number(l.descuento || 0),
        subtotal: Math.round(sub * 100) / 100,
      };
    });

  const pagosPayload =
    condicionOperacion === 1
      ? pagos
          .filter((p) => p.monto !== "" && Number(p.monto) > 0)
          .map((p) => ({
            formaPago: p.formaPago,
            monto: Number(p.monto),
            referencia: (p.referencia || "").trim(),
          }))
      : [];

  const buildBase = () => {
    const now = new Date();
    const horaEmision = now.toTimeString().slice(0, 8);
    return {
      id: draftId || undefined,
      tipoDte: tipoDte || "01",
      fechaEmision,
      horaEmision,
      condicionOperacion,
      items: itemsPayload,
      pagos: pagosPayload,
      totalNoSujeto: 0,
      totalExento: 0,
      totalGravado: totales.totalGravado,
      iva: totales.iva,
      totalPagar: totales.totalPagar,
    };
  };

  const ajustarReceptor = (base) => {
    if (tipoDte === "03") {
      return {
        ...base,
        receptor,
        clienteNombre: receptor?.nombre || "",
      };
    }
    if (totales.totalPagar >= UMBRAL_RECEPTOR) {
      return {
        ...base,
        receptor,
        clienteNombre: receptor?.nombre || "",
      };
    }
    return {
      ...base,
      receptor: null,
      clienteNombre: "Consumidor final",
    };
  };

  const validar = () => {
    if (itemsPayload.length === 0) {
      toast.error("Agregue al menos un ítem con descripción.");
      return false;
    }
    if (requiereReceptor && !receptor) {
      toast.error(
        tipoDte === "03"
          ? "El receptor es obligatorio en crédito fiscal."
          : "El receptor es obligatorio cuando el total es ≥ $1,095.00."
      );
      return false;
    }
    if (condicionOperacion === 1 && pagosPayload.length === 0) {
      toast.error("Indique al menos una forma de pago (condición contado).");
      return false;
    }
    return true;
  };

  const guardarBorrador = async () => {
    if (itemsPayload.length === 0) {
      toast.error("Agregue ítems antes de guardar.");
      return;
    }
    setBusy(true);
    try {
      const payload = ajustarReceptor(buildBase());
      const res = await dispatch(guardarBorradorFactura(payload)).unwrap();
      setDraftId(res.id);
      toast.success("Borrador guardado (PENDIENTE).");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  };

  const emitir = async () => {
    if (!validar()) return;
    setBusy(true);
    try {
      const payload = ajustarReceptor(buildBase());
      const res = await dispatch(emitirFactura(payload)).unwrap();
      setDraftId(res.id);
      await Swal.fire({
        icon: "success",
        title: "DTE emitido (simulado)",
        html: `<p class="text-start mb-1"><strong>Control:</strong> ${res.numeroControl}</p>
          <p class="text-start mb-1"><strong>Código generación:</strong> ${res.codigoGeneracion}</p>
          <p class="text-start mb-0"><strong>Total:</strong> $${Number(res.totalPagar).toFixed(2)}</p>`,
        confirmButtonText: "Ver detalle",
        showCancelButton: true,
        cancelButtonText: "Cerrar",
      }).then((r) => {
        if (r.isConfirmed) navigate(`/facturacion/facturas/${res.id}`);
      });
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb
            title={labelTipoDte(tipoDte)}
            pageTitle="Facturación electrónica"
          />
          <div className="mb-3">
            <Button tag={Link} color="light" to="/facturacion/facturas">
              <i className="ri-arrow-left-line me-1" />
              Volver al listado
            </Button>
          </div>
          <Row>
            <Col xl={8}>
              <Card className="mb-3">
                <CardHeader>
                  <h5 className="card-title mb-0">Encabezado</h5>
                </CardHeader>
                <CardBody>
                  <Row className="g-3">
                    <Col md={6}>
                      <Label className="form-label">Tipo de DTE</Label>
                      <Input readOnly value={labelTipoDte(tipoDte)} />
                    </Col>
                    <Col md={6}>
                      <Label className="form-label">Fecha de emisión</Label>
                      <Input
                        type="date"
                        value={fechaEmision}
                        onChange={(e) => setFechaEmision(e.target.value)}
                      />
                    </Col>
                    <Col md={6}>
                      <Label className="form-label">Condición de operación</Label>
                      <Input
                        type="select"
                        value={condicionOperacion}
                        onChange={(e) =>
                          setCondicionOperacion(Number(e.target.value))
                        }
                      >
                        {CONDICIONES_OPERACION.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </Input>
                    </Col>
                  </Row>
                </CardBody>
              </Card>

              <Card className="mb-3">
                <CardHeader>
                  <h5 className="card-title mb-0">Receptor</h5>
                </CardHeader>
                <CardBody>
                  {tipoDte === "01" && (
                    <Alert color="info" className="mb-3">
                      El receptor es requerido si el total ≥ ${UMBRAL_RECEPTOR.toFixed(2)}.
                    </Alert>
                  )}
                  {tipoDte === "03" && (
                    <Alert color="warning" className="mb-3">
                      En crédito fiscal el receptor es siempre obligatorio.
                    </Alert>
                  )}
                  <Label className="form-label">Buscar cliente</Label>
                  <Input
                    placeholder="Nombre o documento..."
                    value={buscaCliente}
                    onChange={(e) => setBuscaCliente(e.target.value)}
                    onFocus={() => setShowCli(true)}
                    onBlur={() => setTimeout(() => setShowCli(false), 200)}
                  />
                  {showCli && clientesFiltrados.length > 0 && (
                    <ListGroup className="mt-1 shadow-sm position-relative z-3">
                      {clientesFiltrados.map((c) => (
                        <ListGroupItem
                          key={c.id}
                          action
                          tag="button"
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setReceptor(clienteAReceptor(c));
                            setBuscaCliente(c.nombre);
                            setShowCli(false);
                          }}
                        >
                          {c.nombre}{" "}
                          <span className="text-muted small">({c.numDocumento})</span>
                        </ListGroupItem>
                      ))}
                    </ListGroup>
                  )}
                  {receptor && (
                    <div className="mt-3 p-3 bg-light rounded">
                      <div className="fw-medium">{receptor.nombre}</div>
                      <div className="text-muted small">
                        {receptor.numDocumento}
                        {receptor.nrc ? ` · NRC ${receptor.nrc}` : ""}
                      </div>
                      <div className="text-muted small">{receptor.complemento}</div>
                      <Button
                        color="link"
                        size="sm"
                        className="p-0 mt-2"
                        onClick={() => {
                          setReceptor(null);
                          setBuscaCliente("");
                        }}
                      >
                        Quitar receptor
                      </Button>
                    </div>
                  )}
                </CardBody>
              </Card>

              <Card className="mb-3">
                <CardHeader className="d-flex justify-content-between align-items-center">
                  <h5 className="card-title mb-0">Detalle</h5>
                  <Button color="soft-success" size="sm" onClick={addLine}>
                    <i className="ri-add-line me-1" />
                    Agregar ítem
                  </Button>
                </CardHeader>
                <CardBody className="p-0">
                  <div className="table-responsive">
                    <Table className="align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Producto</th>
                          <th>Cant.</th>
                          <th>P. unit.</th>
                          <th>Desc.</th>
                          <th>Subtotal</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((l, idx) => {
                          const sub =
                            Number(l.cantidad) * Number(l.precioUnit) -
                            Number(l.descuento || 0);
                          return (
                            <tr key={l.key}>
                              <td>{idx + 1}</td>
                              <td>
                                <Input
                                  type="select"
                                  value={l.productoId || ""}
                                  onChange={(e) => {
                                    const id = e.target.value;
                                    const prod = productos.find(
                                      (p) => String(p.id) === id
                                    );
                                    if (prod) seleccionarProducto(l.key, prod);
                                    else {
                                      updateLine(l.key, "productoId", "");
                                    }
                                  }}
                                >
                                  <option value="">— Seleccionar —</option>
                                  {productos.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.codigo} — {p.descripcion}
                                    </option>
                                  ))}
                                </Input>
                                <Input
                                  className="mt-1"
                                  placeholder="Descripción"
                                  value={l.descripcion}
                                  onChange={(e) =>
                                    updateLine(l.key, "descripcion", e.target.value)
                                  }
                                />
                              </td>
                              <td className="text-nowrap">
                                <Input
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={l.cantidad}
                                  onChange={(e) =>
                                    updateLine(l.key, "cantidad", e.target.value)
                                  }
                                />
                              </td>
                              <td className="text-nowrap">
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={l.precioUnit}
                                  onChange={(e) =>
                                    updateLine(l.key, "precioUnit", e.target.value)
                                  }
                                />
                              </td>
                              <td className="text-nowrap">
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={l.descuento}
                                  onChange={(e) =>
                                    updateLine(l.key, "descuento", e.target.value)
                                  }
                                />
                              </td>
                              <td>${Number.isFinite(sub) ? sub.toFixed(2) : "0.00"}</td>
                              <td>
                                <Button
                                  color="soft-danger"
                                  size="sm"
                                  className="btn-icon"
                                  onClick={() => delLine(l.key)}
                                >
                                  <i className="ri-delete-bin-line" />
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </div>
                </CardBody>
              </Card>

              {condicionOperacion === 1 && (
                <Card className="mb-3">
                  <CardHeader className="d-flex justify-content-between align-items-center">
                    <h5 className="card-title mb-0">Pagos (contado)</h5>
                    <Button color="soft-primary" size="sm" onClick={addPago}>
                      Agregar forma de pago
                    </Button>
                  </CardHeader>
                  <CardBody>
                    {pagos.map((p) => (
                      <Row key={p.key} className="g-2 mb-2 align-items-end">
                        <Col md={4}>
                          <Label className="form-label">Forma</Label>
                          <Input
                            type="select"
                            value={p.formaPago}
                            onChange={(e) =>
                              updatePago(p.key, "formaPago", e.target.value)
                            }
                          >
                            {FORMAS_PAGO.map((f) => (
                              <option key={f.value} value={f.value}>
                                {f.label}
                              </option>
                            ))}
                          </Input>
                        </Col>
                        <Col md={3}>
                          <Label className="form-label">Monto</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={p.monto}
                            onChange={(e) =>
                              updatePago(p.key, "monto", e.target.value)
                            }
                          />
                        </Col>
                        <Col md={4}>
                          <Label className="form-label">Referencia</Label>
                          <Input
                            value={p.referencia}
                            onChange={(e) =>
                              updatePago(p.key, "referencia", e.target.value)
                            }
                          />
                        </Col>
                        <Col md={1}>
                          <Button
                            color="soft-danger"
                            className="btn-icon"
                            onClick={() => delPago(p.key)}
                          >
                            <i className="ri-close-line" />
                          </Button>
                        </Col>
                      </Row>
                    ))}
                  </CardBody>
                </Card>
              )}

              <div className="d-flex flex-wrap gap-2 mb-4">
                <Button color="secondary" disabled={busy} onClick={guardarBorrador}>
                  Guardar borrador
                </Button>
                <Button color="success" disabled={busy} onClick={emitir}>
                  Emitir DTE
                </Button>
              </div>
            </Col>

            <Col xl={4}>
              <Card className="sticky-top">
                <CardHeader>
                  <h5 className="card-title mb-0">Resumen</h5>
                </CardHeader>
                <CardBody>
                  <p className="d-flex justify-content-between">
                    <span>Total no sujeto</span>
                    <span>$0.00</span>
                  </p>
                  <p className="d-flex justify-content-between">
                    <span>Total exento</span>
                    <span>$0.00</span>
                  </p>
                  <p className="d-flex justify-content-between fw-medium">
                    <span>Total gravado</span>
                    <span>${totales.totalGravado.toFixed(2)}</span>
                  </p>
                  <p className="d-flex justify-content-between fw-medium">
                    <span>IVA (13%)</span>
                    <span>${totales.iva.toFixed(2)}</span>
                  </p>
                  <hr />
                  <p className="d-flex justify-content-between fs-5 text-primary">
                    <span>Total a pagar</span>
                    <span>${totales.totalPagar.toFixed(2)}</span>
                  </p>
                  <p className="text-muted small mt-2 mb-0">
                    {montoALetras(totales.totalPagar)}
                  </p>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default NuevaFactura;
