import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  CardBody,
  CardHeader,
  Col,
  Container,
  Row,
  Label,
  Input,
  Table,
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import { getBodegas, getMovimientos, getProductos } from "../../../slices/thunks";
import {
  labelSubTipo,
  productoGestionaStockKardex,
  PRODUCTOS_KARDEX_SELECT_MOCK,
} from "../../../helpers/catalogosInventario";

function buildKardexRows(movimientos, productoId, varianteFilter, bodegaFilter) {
  const relevant = movimientos.filter((m) => {
    if (m.productoId !== productoId) return false;
    if (varianteFilter != null && varianteFilter !== "") {
      const vid = m.varianteId ?? null;
      if (vid !== Number(varianteFilter)) return false;
    }
    return true;
  });

  const rows = [];
  for (const m of relevant) {
    if (m.tipo === "ENTRADA") {
      if (!bodegaFilter || m.bodegaDestinoId === bodegaFilter) {
        rows.push({
          key: `${m.id}-in`,
          fecha: m.fecha,
          hora: m.hora,
          tipo: "ENTRADA",
          subTipoLabel: labelSubTipo(m.tipo, m.subTipo),
          entrada: m.cantidad,
          salida: 0,
          referencia: m.referencia || "—",
        });
      }
    } else if (m.tipo === "SALIDA") {
      if (!bodegaFilter || m.bodegaOrigenId === bodegaFilter) {
        rows.push({
          key: `${m.id}-out`,
          fecha: m.fecha,
          hora: m.hora,
          tipo: "SALIDA",
          subTipoLabel: labelSubTipo(m.tipo, m.subTipo),
          entrada: 0,
          salida: m.cantidad,
          referencia: m.referencia || "—",
        });
      }
    } else if (m.tipo === "TRASLADO") {
      if (!bodegaFilter || m.bodegaOrigenId === bodegaFilter) {
        rows.push({
          key: `${m.id}-tro`,
          fecha: m.fecha,
          hora: m.hora,
          tipo: "SALIDA",
          subTipoLabel: "Traslado (origen)",
          entrada: 0,
          salida: m.cantidad,
          referencia: m.referencia || "—",
        });
      }
      if (!bodegaFilter || m.bodegaDestinoId === bodegaFilter) {
        rows.push({
          key: `${m.id}-trd`,
          fecha: m.fecha,
          hora: m.hora,
          tipo: "ENTRADA",
          subTipoLabel: "Traslado (destino)",
          entrada: m.cantidad,
          salida: 0,
          referencia: m.referencia || "—",
        });
      }
    }
  }

  rows.sort((a, b) => {
    const da = `${a.fecha}T${a.hora || "00:00:00"}`;
    const db = `${b.fecha}T${b.hora || "00:00:00"}`;
    const c = da.localeCompare(db);
    if (c !== 0) return c;
    return String(a.key).localeCompare(String(b.key));
  });

  let saldo = 0;
  return rows.map((r) => {
    saldo += r.entrada - r.salida;
    return { ...r, saldo };
  });
}

const Kardex = () => {
  document.title = "Kardex | Inventario";
  const dispatch = useDispatch();
  const movimientos = useSelector((s) => s.InventarioMovimientos.movimientos);
  const productos = useSelector((s) => s.Productos.productos);
  const bodegas = useSelector((s) => s.Bodegas.bodegas);

  const [productoId, setProductoId] = useState("");
  const [varianteId, setVarianteId] = useState("");
  const [bodegaId, setBodegaId] = useState("");

  useEffect(() => {
    dispatch(getMovimientos());
    dispatch(getProductos());
    dispatch(getBodegas());
  }, [dispatch]);

  const conStock = useMemo(() => {
    const fromStore = productos.filter(productoGestionaStockKardex);
    const list =
      fromStore.length > 0 ? fromStore : [...PRODUCTOS_KARDEX_SELECT_MOCK];
    return list.sort((a, b) => (a.codigo || "").localeCompare(b.codigo || ""));
  }, [productos]);

  const producto = useMemo(
    () => conStock.find((p) => p.id === Number(productoId)),
    [conStock, productoId]
  );

  useEffect(() => {
    setVarianteId("");
  }, [productoId]);

  const kardexRows = useMemo(() => {
    const pid = Number(productoId);
    if (!pid) return [];
    const bf = bodegaId === "" ? null : Number(bodegaId);
    const vf = varianteId === "" ? null : varianteId;
    return buildKardexRows(movimientos, pid, vf, bf);
  }, [movimientos, productoId, varianteId, bodegaId]);

  const totales = useMemo(() => {
    const te = kardexRows.reduce((a, r) => a + r.entrada, 0);
    const ts = kardexRows.reduce((a, r) => a + r.salida, 0);
    const sf = kardexRows.length ? kardexRows[kardexRows.length - 1].saldo : 0;
    return { te, ts, sf };
  }, [kardexRows]);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Kardex" pageTitle="Inventario" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader>
                  <h5 className="card-title mb-0">Consulta de kardex</h5>
                </CardHeader>
                <CardBody>
                  <Row className="g-3 mb-4">
                    <Col md={4}>
                      <Label>Producto</Label>
                      <Input
                        type="select"
                        value={productoId}
                        onChange={(e) => setProductoId(e.target.value)}
                      >
                        <option value="">Seleccione…</option>
                        {conStock.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.codigo} — {p.descripcion}
                          </option>
                        ))}
                      </Input>
                    </Col>
                    <Col md={4}>
                      <Label>Variante</Label>
                      <Input
                        type="select"
                        value={varianteId}
                        onChange={(e) => setVarianteId(e.target.value)}
                        disabled={!producto?.tieneVariantes}
                      >
                        <option value="">Todas</option>
                        {(producto?.variantes || []).map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.sku}
                          </option>
                        ))}
                      </Input>
                    </Col>
                    <Col md={4}>
                      <Label>Bodega</Label>
                      <Input
                        type="select"
                        value={bodegaId}
                        onChange={(e) => setBodegaId(e.target.value)}
                      >
                        <option value="">Todas</option>
                        {bodegas.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.nombre}
                          </option>
                        ))}
                      </Input>
                    </Col>
                  </Row>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Fecha</th>
                          <th>Hora</th>
                          <th>Tipo</th>
                          <th>Subtipo</th>
                          <th>Entrada</th>
                          <th>Salida</th>
                          <th>Saldo</th>
                          <th>Referencia</th>
                        </tr>
                      </thead>
                      <tbody>
                        {!productoId ? (
                          <tr>
                            <td colSpan={8} className="text-center text-muted">
                              Elija un producto para ver el historial.
                            </td>
                          </tr>
                        ) : !kardexRows.length ? (
                          <tr>
                            <td colSpan={8} className="text-center text-muted">
                              Sin movimientos para los filtros seleccionados.
                            </td>
                          </tr>
                        ) : (
                          kardexRows.map((r) => (
                            <tr key={r.key}>
                              <td>{r.fecha}</td>
                              <td>{r.hora}</td>
                              <td>{r.tipo}</td>
                              <td>{r.subTipoLabel}</td>
                              <td>{r.entrada || "—"}</td>
                              <td>{r.salida || "—"}</td>
                              <td>
                                <strong>{r.saldo}</strong>
                              </td>
                              <td>
                                <small>{r.referencia}</small>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                      {kardexRows.length ? (
                        <tfoot className="table-light fw-semibold">
                          <tr>
                            <td colSpan={4}>Totales</td>
                            <td>{totales.te}</td>
                            <td>{totales.ts}</td>
                            <td>{totales.sf}</td>
                            <td />
                          </tr>
                        </tfoot>
                      ) : null}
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

export default Kardex;
