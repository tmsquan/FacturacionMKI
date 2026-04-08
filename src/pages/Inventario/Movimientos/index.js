import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  CardBody,
  CardHeader,
  Col,
  Container,
  Row,
  Button,
  Input,
  Table,
  Badge,
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import { getMovimientos } from "../../../slices/thunks";
import {
  labelSubTipo,
  colorTipoMovimiento,
  TIPOS_MOVIMIENTO,
} from "../../../helpers/catalogosInventario";

function varianteLabel(productos, productoId, varianteId) {
  if (varianteId == null) return "—";
  const p = productos.find((x) => x.id === productoId);
  const v = (p?.variantes || []).find((x) => x.id === varianteId);
  return v ? v.sku : `#${varianteId}`;
}

function bodegaLabel(bodegas, origenId, destinoId, tipo) {
  if (tipo === "ENTRADA")
    return bodegas.find((b) => b.id === destinoId)?.nombre || "—";
  if (tipo === "SALIDA")
    return bodegas.find((b) => b.id === origenId)?.nombre || "—";
  const o = bodegas.find((b) => b.id === origenId)?.nombre || "?";
  const d = bodegas.find((b) => b.id === destinoId)?.nombre || "?";
  return `${o} → ${d}`;
}

const MovimientosInventario = () => {
  document.title = "Movimientos | Inventario";
  const dispatch = useDispatch();
  const movimientos = useSelector((s) => s.InventarioMovimientos.movimientos);
  const loading = useSelector((s) => s.InventarioMovimientos.loading);
  const productos = useSelector((s) => s.Productos.productos);
  const bodegas = useSelector((s) => s.Bodegas.bodegas);

  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroProducto, setFiltroProducto] = useState("");
  const [filtroBodega, setFiltroBodega] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  useEffect(() => {
    dispatch(getMovimientos());
  }, [dispatch]);

  const sorted = useMemo(
    () =>
      [...movimientos].sort((a, b) => {
        const da = `${a.fecha}T${a.hora || "00:00:00"}`;
        const db = `${b.fecha}T${b.hora || "00:00:00"}`;
        return db.localeCompare(da);
      }),
    [movimientos]
  );

  const filtrados = useMemo(() => {
    return sorted.filter((m) => {
      if (filtroTipo && m.tipo !== filtroTipo) return false;
      if (filtroProducto && m.productoId !== Number(filtroProducto))
        return false;
      if (filtroBodega) {
        const bid = Number(filtroBodega);
        const hit =
          m.bodegaOrigenId === bid ||
          m.bodegaDestinoId === bid;
        if (!hit) return false;
      }
      if (fechaDesde && m.fecha < fechaDesde) return false;
      if (fechaHasta && m.fecha > fechaHasta) return false;
      return true;
    });
  }, [
    sorted,
    filtroTipo,
    filtroProducto,
    filtroBodega,
    fechaDesde,
    fechaHasta,
  ]);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Movimientos" pageTitle="Inventario" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <h5 className="card-title mb-0">Historial de movimientos</h5>
                  <Button
                    tag={Link}
                    to="/inventario/movimientos/nuevo"
                    color="success"
                  >
                    <i className="ri-add-line me-1" />
                    Nuevo movimiento
                  </Button>
                </CardHeader>
                <CardBody>
                  <Row className="g-2 mb-3">
                    <Col md={6} lg={2}>
                      <Input
                        type="select"
                        value={filtroTipo}
                        onChange={(e) => setFiltroTipo(e.target.value)}
                      >
                        <option value="">Tipo (todos)</option>
                        {TIPOS_MOVIMIENTO.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </Input>
                    </Col>
                    <Col md={6} lg={3}>
                      <Input
                        type="select"
                        value={filtroProducto}
                        onChange={(e) => setFiltroProducto(e.target.value)}
                      >
                        <option value="">Producto (todos)</option>
                        {productos
                          .filter((p) => p.gestionaStock)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.codigo}
                            </option>
                          ))}
                      </Input>
                    </Col>
                    <Col md={6} lg={3}>
                      <Input
                        type="select"
                        value={filtroBodega}
                        onChange={(e) => setFiltroBodega(e.target.value)}
                      >
                        <option value="">Bodega (todas)</option>
                        {bodegas.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.nombre}
                          </option>
                        ))}
                      </Input>
                    </Col>
                    <Col md={6} lg={2}>
                      <Input
                        type="date"
                        value={fechaDesde}
                        onChange={(e) => setFechaDesde(e.target.value)}
                      />
                    </Col>
                    <Col md={6} lg={2}>
                      <Input
                        type="date"
                        value={fechaHasta}
                        onChange={(e) => setFechaHasta(e.target.value)}
                      />
                    </Col>
                  </Row>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Fecha</th>
                          <th>Tipo</th>
                          <th>Subtipo</th>
                          <th>Producto</th>
                          <th>Variante</th>
                          <th>Bodega</th>
                          <th>Cantidad</th>
                          <th>Referencia</th>
                          <th className="text-end">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading && !filtrados.length ? (
                          <tr>
                            <td colSpan={9} className="text-center py-4">
                              Cargando...
                            </td>
                          </tr>
                        ) : !filtrados.length ? (
                          <tr>
                            <td colSpan={9} className="text-center text-muted">
                              Sin movimientos
                            </td>
                          </tr>
                        ) : (
                          filtrados.map((m) => {
                            const prod = productos.find(
                              (p) => p.id === m.productoId
                            );
                            return (
                              <tr key={m.id}>
                                <td>
                                  {m.fecha}{" "}
                                  <small className="text-muted">{m.hora}</small>
                                </td>
                                <td>
                                  <Badge color={colorTipoMovimiento(m.tipo)}>
                                    {m.tipo}
                                  </Badge>
                                </td>
                                <td>
                                  {labelSubTipo(m.tipo, m.subTipo)}
                                </td>
                                <td>
                                  {prod ? (
                                    <>
                                      <code>{prod.codigo}</code>
                                      <div className="small text-muted text-truncate" style={{ maxWidth: 180 }}>
                                        {prod.descripcion}
                                      </div>
                                    </>
                                  ) : (
                                    `#${m.productoId}`
                                  )}
                                </td>
                                <td>
                                  {varianteLabel(
                                    productos,
                                    m.productoId,
                                    m.varianteId
                                  )}
                                </td>
                                <td>
                                  {bodegaLabel(
                                    bodegas,
                                    m.bodegaOrigenId,
                                    m.bodegaDestinoId,
                                    m.tipo
                                  )}
                                </td>
                                <td>{m.cantidad}</td>
                                <td>
                                  <small>{m.referencia || "—"}</small>
                                </td>
                                <td className="text-end">
                                  <Button
                                    tag={Link}
                                    to="/inventario/kardex"
                                    color="soft-primary"
                                    size="sm"
                                    className="btn-icon"
                                    title="Ver en kardex"
                                  >
                                    <i className="ri-file-list-3-line" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </Table>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default MovimientosInventario;
