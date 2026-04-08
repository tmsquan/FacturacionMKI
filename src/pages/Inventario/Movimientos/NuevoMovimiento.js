import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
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
  FormFeedback,
} from "reactstrap";
import { toast } from "react-toastify";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import {
  crearMovimientoInventario,
  getBodegas,
  getProductos,
} from "../../../slices/thunks";
import { SUB_TIPOS_MOVIMIENTO } from "../../../helpers/catalogosInventario";
import { selectStockCantidad } from "../../../slices/inventario/movimientos/thunk";

const SALIDA_MANUAL_SUBS = SUB_TIPOS_MOVIMIENTO.SALIDA.filter(
  (s) => s.value !== "VENTA"
);

const NuevoMovimiento = () => {
  document.title = "Nuevo movimiento | Inventario";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const productos = useSelector((s) => s.Productos.productos);
  const bodegas = useSelector((s) => s.Bodegas.bodegas);
  const stockState = useSelector((s) => s);

  const [step, setStep] = useState(1);
  const [movKind, setMovKind] = useState("ENTRADA");
  const [subTipo, setSubTipo] = useState("COMPRA");
  const [productoId, setProductoId] = useState("");
  const [varianteId, setVarianteId] = useState("");
  const [bodegaOrigenId, setBodegaOrigenId] = useState("");
  const [bodegaDestinoId, setBodegaDestinoId] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [referencia, setReferencia] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [prodQuery, setProdQuery] = useState("");
  const [showProdList, setShowProdList] = useState(false);
  const [errors, setErrors] = useState({});

  const conStock = useMemo(
    () => productos.filter((p) => p.gestionaStock),
    [productos]
  );

  const producto = useMemo(
    () => conStock.find((p) => p.id === Number(productoId)),
    [conStock, productoId]
  );

  useEffect(() => {
    dispatch(getProductos());
    dispatch(getBodegas());
  }, [dispatch]);

  useEffect(() => {
    const st = location.state;
    if (st?.productoId) {
      setProductoId(String(st.productoId));
      setMovKind(st.tipo === "SALIDA" ? "SALIDA_MANUAL" : "ENTRADA");
      setSubTipo(
        st.tipo === "SALIDA" ? "MERMA" : st.subTipo || "COMPRA"
      );
      if (st.bodegaId) {
        setBodegaDestinoId(String(st.bodegaId));
        setBodegaOrigenId(String(st.bodegaId));
      }
      if (st.varianteId != null && st.varianteId !== "") {
        setVarianteId(String(st.varianteId));
      }
      setStep(2);
    }
  }, [location.state]);

  useEffect(() => {
    const st = location.state;
    const pid = st?.productoId;
    if (!pid || !productos.length) return;
    const p = productos.find((x) => x.id === Number(pid));
    if (p) setProdQuery(`${p.codigo} — ${p.descripcion}`);
  }, [location.state, productos]);

  useEffect(() => {
    if (movKind === "ENTRADA") {
      setSubTipo((s) =>
        SUB_TIPOS_MOVIMIENTO.ENTRADA.some((x) => x.value === s)
          ? s
          : "COMPRA"
      );
    } else if (movKind === "SALIDA_MANUAL") {
      setSubTipo((s) =>
        SALIDA_MANUAL_SUBS.some((x) => x.value === s) ? s : "MERMA"
      );
    } else {
      setSubTipo("TRASLADO_INTERNO");
    }
  }, [movKind]);

  const subTipoOptions = useMemo(() => {
    if (movKind === "ENTRADA") return SUB_TIPOS_MOVIMIENTO.ENTRADA;
    if (movKind === "SALIDA_MANUAL") return SALIDA_MANUAL_SUBS;
    return SUB_TIPOS_MOVIMIENTO.TRASLADO;
  }, [movKind]);

  const tipoThunk = useMemo(() => {
    if (movKind === "ENTRADA") return "ENTRADA";
    if (movKind === "SALIDA_MANUAL") return "SALIDA";
    return "TRASLADO";
  }, [movKind]);

  const vid = varianteId === "" ? null : Number(varianteId);

  const stockHint = useMemo(() => {
    if (!producto) return null;
    if (tipoThunk === "ENTRADA") {
      const bid = Number(bodegaDestinoId);
      if (!bid) return null;
      return selectStockCantidad(stockState, producto.id, vid, bid);
    }
    if (tipoThunk === "SALIDA" || tipoThunk === "TRASLADO") {
      const bid = Number(bodegaOrigenId);
      if (!bid) return null;
      return selectStockCantidad(stockState, producto.id, vid, bid);
    }
    return null;
  }, [
    producto,
    tipoThunk,
    bodegaDestinoId,
    bodegaOrigenId,
    vid,
    stockState,
  ]);

  const prodFiltered = useMemo(() => {
    const t = prodQuery.trim().toLowerCase();
    if (!t) return conStock.slice(0, 8);
    return conStock
      .filter(
        (p) =>
          (p.codigo || "").toLowerCase().includes(t) ||
          (p.descripcion || "").toLowerCase().includes(t)
      )
      .slice(0, 12);
  }, [conStock, prodQuery]);

  const pickProducto = (p) => {
    setVarianteId("");
    setProductoId(String(p.id));
    setProdQuery(`${p.codigo} — ${p.descripcion}`);
    setShowProdList(false);
  };

  const validate = () => {
    const e = {};
    if (!productoId) e.productoId = "Seleccione producto";
    if (
      producto?.tieneVariantes &&
      (varianteId === "" || varianteId == null)
    ) {
      e.varianteId = "Seleccione variante";
    }
    const qty = Number(cantidad);
    if (!Number.isFinite(qty) || qty <= 0) e.cantidad = "Cantidad inválida";

    if (tipoThunk === "ENTRADA") {
      if (!bodegaDestinoId) e.bodegaDestinoId = "Requerido";
    } else if (tipoThunk === "SALIDA") {
      if (!bodegaOrigenId) e.bodegaOrigenId = "Requerido";
    } else {
      if (!bodegaOrigenId) e.bodegaOrigenId = "Requerido";
      if (!bodegaDestinoId) e.bodegaDestinoId = "Requerido";
      if (
        bodegaOrigenId &&
        bodegaDestinoId &&
        bodegaOrigenId === bodegaDestinoId
      ) {
        e.bodegaDestinoId = "Debe ser distinta del origen";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const guardar = async () => {
    if (!validate()) return;
    const qty = Number(cantidad);
    const payload = {
      tipo: tipoThunk,
      subTipo,
      productoId: Number(productoId),
      varianteId: producto?.tieneVariantes ? vid : null,
      bodegaOrigenId:
        tipoThunk === "ENTRADA" ? null : Number(bodegaOrigenId),
      bodegaDestinoId:
        tipoThunk === "SALIDA" ? null : Number(bodegaDestinoId),
      cantidad: qty,
      referencia,
      observaciones,
    };
    try {
      await dispatch(crearMovimientoInventario(payload)).unwrap();
      toast.success("Movimiento registrado");
      navigate("/inventario/movimientos");
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Nuevo movimiento" pageTitle="Inventario" />
          <Row>
            <Col lg={8}>
              <Card>
                <CardHeader>
                  <h5 className="card-title mb-0">Registrar movimiento</h5>
                </CardHeader>
                <CardBody>
                  <div className="mb-4">
                    <div className="d-flex gap-2 mb-2">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={`badge ${
                            step >= n ? "bg-primary" : "bg-light text-dark"
                          }`}
                        >
                          Paso {n}
                        </span>
                      ))}
                    </div>
                  </div>

                  {step === 1 && (
                    <Row className="g-3">
                      <Col md={12}>
                        <Label>Tipo de movimiento</Label>
                        <Input
                          type="select"
                          value={movKind}
                          onChange={(e) => setMovKind(e.target.value)}
                        >
                          <option value="ENTRADA">Entrada</option>
                          <option value="SALIDA_MANUAL">
                            Salida manual (merma / ajuste)
                          </option>
                          <option value="TRASLADO">Traslado</option>
                        </Input>
                      </Col>
                      <Col md={12}>
                        <Label>Subtipo</Label>
                        <Input
                          type="select"
                          value={subTipo}
                          onChange={(e) => setSubTipo(e.target.value)}
                        >
                          {subTipoOptions.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </Input>
                      </Col>
                      <Col md={12}>
                        <Button color="primary" onClick={() => setStep(2)}>
                          Siguiente
                        </Button>
                      </Col>
                    </Row>
                  )}

                  {step === 2 && (
                    <Row className="g-3">
                      <Col md={12} className="position-relative">
                        <Label>Producto (con stock)</Label>
                        <Input
                          value={prodQuery}
                          invalid={!!errors.productoId}
                          onChange={(e) => {
                            setProdQuery(e.target.value);
                            setShowProdList(true);
                            setProductoId("");
                            setVarianteId("");
                            setErrors((x) => ({ ...x, productoId: "" }));
                          }}
                          onFocus={() => setShowProdList(true)}
                          placeholder="Buscar por código o nombre..."
                        />
                        {showProdList && prodFiltered.length ? (
                          <div
                            className="border rounded bg-white shadow-sm position-absolute w-100 mt-1"
                            style={{ zIndex: 10, maxHeight: 220, overflowY: "auto" }}
                          >
                            {prodFiltered.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                className="dropdown-item text-start w-100 py-2 border-0 bg-transparent"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => pickProducto(p)}
                              >
                                <strong>{p.codigo}</strong> — {p.descripcion}
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {errors.productoId ? (
                          <FormFeedback className="d-block">
                            {errors.productoId}
                          </FormFeedback>
                        ) : null}
                      </Col>
                      {producto?.tieneVariantes ? (
                        <Col md={12}>
                          <Label>Variante</Label>
                          <Input
                            type="select"
                            value={varianteId}
                            invalid={!!errors.varianteId}
                            onChange={(e) => setVarianteId(e.target.value)}
                          >
                            <option value="">Seleccione…</option>
                            {(producto.variantes || []).map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.sku} ({v.talla} / {v.color})
                              </option>
                            ))}
                          </Input>
                          <FormFeedback>{errors.varianteId}</FormFeedback>
                        </Col>
                      ) : null}
                      {producto ? (
                        <Col md={12}>
                          <small className="text-muted">
                            Stock en contexto seleccionado:{" "}
                            <strong>
                              {stockHint != null ? stockHint : "—"}
                            </strong>
                          </small>
                        </Col>
                      ) : null}
                      <Col md={12} className="d-flex gap-2">
                        <Button
                          color="light"
                          onClick={() => setStep(1)}
                        >
                          Atrás
                        </Button>
                        <Button
                          color="primary"
                          onClick={() => {
                            const e = {};
                            if (!productoId) e.productoId = "Requerido";
                            if (
                              producto?.tieneVariantes &&
                              varianteId === ""
                            ) {
                              e.varianteId = "Requerido";
                            }
                            setErrors(e);
                            if (!Object.keys(e).length) setStep(3);
                          }}
                        >
                          Siguiente
                        </Button>
                      </Col>
                    </Row>
                  )}

                  {step === 3 && (
                    <Row className="g-3">
                      {tipoThunk === "ENTRADA" && (
                        <Col md={12}>
                          <Label>Bodega destino</Label>
                          <Input
                            type="select"
                            value={bodegaDestinoId}
                            invalid={!!errors.bodegaDestinoId}
                            onChange={(e) =>
                              setBodegaDestinoId(e.target.value)
                            }
                          >
                            <option value="">Seleccione…</option>
                            {bodegas.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.nombre}
                              </option>
                            ))}
                          </Input>
                          <FormFeedback>
                            {errors.bodegaDestinoId}
                          </FormFeedback>
                        </Col>
                      )}
                      {tipoThunk === "SALIDA" && (
                        <Col md={12}>
                          <Label>Bodega origen</Label>
                          <Input
                            type="select"
                            value={bodegaOrigenId}
                            invalid={!!errors.bodegaOrigenId}
                            onChange={(e) => setBodegaOrigenId(e.target.value)}
                          >
                            <option value="">Seleccione…</option>
                            {bodegas.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.nombre}
                              </option>
                            ))}
                          </Input>
                          <FormFeedback>{errors.bodegaOrigenId}</FormFeedback>
                        </Col>
                      )}
                      {tipoThunk === "TRASLADO" && (
                        <>
                          <Col md={6}>
                            <Label>Bodega origen</Label>
                            <Input
                              type="select"
                              value={bodegaOrigenId}
                              invalid={!!errors.bodegaOrigenId}
                              onChange={(e) =>
                                setBodegaOrigenId(e.target.value)
                              }
                            >
                              <option value="">Seleccione…</option>
                              {bodegas.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.nombre}
                                </option>
                              ))}
                            </Input>
                            <FormFeedback>
                              {errors.bodegaOrigenId}
                            </FormFeedback>
                          </Col>
                          <Col md={6}>
                            <Label>Bodega destino</Label>
                            <Input
                              type="select"
                              value={bodegaDestinoId}
                              invalid={!!errors.bodegaDestinoId}
                              onChange={(e) =>
                                setBodegaDestinoId(e.target.value)
                              }
                            >
                              <option value="">Seleccione…</option>
                              {bodegas.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.nombre}
                                </option>
                              ))}
                            </Input>
                            <FormFeedback>
                              {errors.bodegaDestinoId}
                            </FormFeedback>
                          </Col>
                        </>
                      )}
                      <Col md={6}>
                        <Label>Cantidad</Label>
                        <Input
                          type="number"
                          min={1}
                          value={cantidad}
                          invalid={!!errors.cantidad}
                          onChange={(e) => setCantidad(e.target.value)}
                        />
                        <FormFeedback>{errors.cantidad}</FormFeedback>
                      </Col>
                      <Col md={6}>
                        <Label>Referencia</Label>
                        <Input
                          value={referencia}
                          onChange={(e) => setReferencia(e.target.value)}
                        />
                      </Col>
                      <Col md={12}>
                        <Label>Observaciones</Label>
                        <Input
                          type="textarea"
                          rows={2}
                          value={observaciones}
                          onChange={(e) => setObservaciones(e.target.value)}
                        />
                      </Col>
                      {producto ? (
                        <Col md={12}>
                          <small className="text-muted">
                            Stock disponible (origen / destino según tipo):{" "}
                            <strong>
                              {stockHint != null ? stockHint : "—"}
                            </strong>
                          </small>
                        </Col>
                      ) : null}
                      <Col md={12} className="d-flex gap-2">
                        <Button
                          color="light"
                          onClick={() => setStep(2)}
                        >
                          Atrás
                        </Button>
                        <Button color="success" onClick={guardar}>
                          Guardar movimiento
                        </Button>
                      </Col>
                    </Row>
                  )}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default NuevoMovimiento;
