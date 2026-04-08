import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import ReactApexChart from "react-apexcharts";
import {
  Card,
  CardBody,
  CardHeader,
  Col,
  Container,
  Row,
  Table,
  Badge,
  Button,
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import {
  getBodegas,
  getMovimientos,
  getProductos,
} from "../../../slices/thunks";

function aggregateLast7Days(movs) {
  const hoy = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hoy);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const ent = days.map(() => 0);
  const sal = days.map(() => 0);
  movs.forEach((m) => {
    const di = days.indexOf(m.fecha);
    if (di < 0) return;
    if (m.tipo === "ENTRADA") ent[di] += m.cantidad;
    else if (m.tipo === "SALIDA") sal[di] += m.cantidad;
    else if (m.tipo === "TRASLADO") {
      ent[di] += m.cantidad;
      sal[di] += m.cantidad;
    }
  });
  const labels = days.map((iso) => {
    const [y, mo, da] = iso.split("-");
    return `${da}/${mo}`;
  });
  return { days, labels, ent, sal };
}

function buildAlertas(stockRows, productos, bodegas) {
  const out = [];
  for (const row of stockRows) {
    const p = productos.find((x) => x.id === row.productoId);
    if (!p || !p.gestionaStock || !p.activo) continue;
    const cant = row.cantidad || 0;
    const min = p.stockMinimo || 0;
    if (cant > min) continue;
    const b = bodegas.find((x) => x.id === row.bodegaId);
    let varianteTxt = "—";
    if (row.varianteId != null) {
      const v = (p.variantes || []).find((x) => x.id === row.varianteId);
      varianteTxt = v ? v.sku : `#${row.varianteId}`;
    }
    const key = `${row.productoId}-${row.varianteId ?? "n"}-${row.bodegaId}`;
    out.push({
      key,
      producto: p,
      bodega: b,
      varianteId: row.varianteId ?? null,
      varianteTxt,
      cantidad: cant,
      stockMinimo: min,
      diff: min - cant,
      severidad: cant === 0 ? "Agotado" : "Bajo",
    });
  }
  return out.sort((a, b) => a.diff - b.diff);
}

const DashboardInventario = () => {
  document.title = "Inventario";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const productos = useSelector((s) => s.Productos.productos);
  const stockRows = useSelector((s) => s.InventarioStock.stock);
  const movimientos = useSelector((s) => s.InventarioMovimientos.movimientos);
  const bodegas = useSelector((s) => s.Bodegas.bodegas);

  useEffect(() => {
    dispatch(getProductos());
    dispatch(getMovimientos());
    dispatch(getBodegas());
  }, [dispatch]);

  const hoyIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const totalProductosStock = useMemo(
    () => productos.filter((p) => p.gestionaStock && p.activo).length,
    [productos]
  );

  const productosBajoMinimo = useMemo(() => {
    const ids = new Set();
    for (const row of stockRows) {
      const p = productos.find((x) => x.id === row.productoId);
      if (!p || !p.gestionaStock || !p.activo) continue;
      if ((row.cantidad || 0) <= (p.stockMinimo || 0)) ids.add(p.id);
    }
    return ids.size;
  }, [stockRows, productos]);

  const movimientosHoy = useMemo(
    () => movimientos.filter((m) => m.fecha === hoyIso).length,
    [movimientos, hoyIso]
  );

  const valorEstimado = useMemo(() => {
    let t = 0;
    for (const row of stockRows) {
      const p = productos.find((x) => x.id === row.productoId);
      if (!p) continue;
      t += (row.cantidad || 0) * (Number(p.precio) || 0);
    }
    return t;
  }, [stockRows, productos]);

  const alertas = useMemo(
    () => buildAlertas(stockRows, productos, bodegas),
    [stockRows, productos, bodegas]
  );

  const chartData = useMemo(
    () => aggregateLast7Days(movimientos),
    [movimientos]
  );

  const chartOptions = useMemo(
    () => ({
      chart: { toolbar: { show: false }, zoom: { enabled: false } },
      plotOptions: { bar: { horizontal: false, columnWidth: "55%" } },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 2, colors: ["transparent"] },
      xaxis: { categories: chartData.labels },
      yaxis: { title: { text: "Unidades" } },
      fill: { opacity: 1 },
      colors: ["#0ab39c", "#f06548"],
      legend: { position: "top" },
    }),
    [chartData.labels]
  );

  const chartSeries = useMemo(
    () => [
      { name: "Entradas", data: chartData.ent },
      { name: "Salidas", data: chartData.sal },
    ],
    [chartData.ent, chartData.sal]
  );

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Dashboard Inventario" pageTitle="Inventario" />
          <Row>
            <Col xl={3} md={6}>
              <Card className="card-animate">
                <CardBody>
                  <p className="text-uppercase fw-medium text-muted mb-3">
                    Total productos con stock
                  </p>
                  <h4 className="fs-22 fw-semibold mb-2">
                    {totalProductosStock}
                  </h4>
                  <p className="text-muted mb-0 small">Activos y gestionan stock</p>
                </CardBody>
              </Card>
            </Col>
            <Col xl={3} md={6}>
              <Card className="card-animate">
                <CardBody>
                  <p className="text-uppercase fw-medium text-muted mb-3">
                    Productos bajo mínimo
                  </p>
                  <h4 className="fs-22 fw-semibold mb-2 d-flex align-items-center gap-2">
                    {productosBajoMinimo}
                    {productosBajoMinimo > 0 ? (
                      <Badge color="danger" pill>
                        !
                      </Badge>
                    ) : null}
                  </h4>
                  <p className="text-muted mb-0 small">
                    Al menos una ubicación ≤ mínimo
                  </p>
                </CardBody>
              </Card>
            </Col>
            <Col xl={3} md={6}>
              <Card className="card-animate">
                <CardBody>
                  <p className="text-uppercase fw-medium text-muted mb-3">
                    Movimientos hoy
                  </p>
                  <h4 className="fs-22 fw-semibold mb-2">{movimientosHoy}</h4>
                  <p className="text-muted mb-0 small">{hoyIso}</p>
                </CardBody>
              </Card>
            </Col>
            <Col xl={3} md={6}>
              <Card className="card-animate">
                <CardBody>
                  <p className="text-uppercase fw-medium text-muted mb-3">
                    Valor estimado
                  </p>
                  <h4 className="fs-22 fw-semibold mb-2">
                    ${valorEstimado.toFixed(2)}
                  </h4>
                  <p className="text-muted mb-0 small">
                    Stock × precio unitario (referencial)
                  </p>
                </CardBody>
              </Card>
            </Col>
          </Row>

          <Row className="mt-2">
            <Col xl={7}>
              <Card>
                <CardHeader>
                  <h5 className="card-title mb-0">
                    Movimientos últimos 7 días
                  </h5>
                </CardHeader>
                <CardBody>
                  <ReactApexChart
                    options={chartOptions}
                    series={chartSeries}
                    type="bar"
                    height={320}
                  />
                </CardBody>
              </Card>
            </Col>
            <Col xl={5}>
              <Card className="h-100">
                <CardHeader>
                  <h5 className="card-title mb-0">Últimos 10 movimientos</h5>
                </CardHeader>
                <CardBody className="pt-0">
                  <div className="table-responsive">
                    <Table size="sm" className="mb-0">
                      <thead>
                        <tr>
                          <th>Fecha</th>
                          <th>Tipo</th>
                          <th>Prod.</th>
                          <th>Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...movimientos]
                          .sort((a, b) => {
                            const da = `${a.fecha}T${a.hora || "00:00:00"}`;
                            const db = `${b.fecha}T${b.hora || "00:00:00"}`;
                            return db.localeCompare(da);
                          })
                          .slice(0, 10)
                          .map((m) => {
                            const p = productos.find(
                              (x) => x.id === m.productoId
                            );
                            return (
                              <tr key={m.id}>
                                <td>
                                  <small>{m.fecha}</small>
                                </td>
                                <td>
                                  <Badge
                                    color={
                                      m.tipo === "ENTRADA"
                                        ? "success"
                                        : m.tipo === "SALIDA"
                                        ? "danger"
                                        : "info"
                                    }
                                    className="text-uppercase"
                                  >
                                    {m.tipo?.slice(0, 3)}
                                  </Badge>
                                </td>
                                <td>
                                  <small>{p?.codigo || m.productoId}</small>
                                </td>
                                <td>{m.cantidad}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </Table>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          <Row className="mt-2">
            <Col lg={12}>
              <Card>
                <CardHeader>
                  <h5 className="card-title mb-0">
                    Productos que requieren reposición
                  </h5>
                </CardHeader>
                <CardBody>
                  <div className="table-responsive">
                    <Table className="align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Producto</th>
                          <th>Variante</th>
                          <th>Bodega</th>
                          <th>Stock actual</th>
                          <th>Stock mínimo</th>
                          <th>Diferencia</th>
                          <th>Severidad</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {!alertas.length ? (
                          <tr>
                            <td colSpan={8} className="text-center text-muted">
                              No hay alertas por stock mínimo.
                            </td>
                          </tr>
                        ) : (
                          alertas.map((a) => (
                            <tr key={a.key}>
                              <td>
                                <code>{a.producto.codigo}</code>
                                <div className="small text-muted">
                                  {a.producto.descripcion}
                                </div>
                              </td>
                              <td>{a.varianteTxt}</td>
                              <td>{a.bodega?.nombre || "—"}</td>
                              <td>{a.cantidad}</td>
                              <td>{a.stockMinimo}</td>
                              <td>{a.diff}</td>
                              <td>
                                <Badge
                                  color={
                                    a.severidad === "Agotado"
                                      ? "danger"
                                      : "warning"
                                  }
                                >
                                  {a.severidad}
                                </Badge>
                              </td>
                              <td className="text-end">
                                <Button
                                  color="primary"
                                  size="sm"
                                  onClick={() =>
                                    navigate(
                                      "/inventario/movimientos/nuevo",
                                      {
                                        state: {
                                          productoId: a.producto.id,
                                          bodegaId: a.bodega?.id,
                                          varianteId: a.varianteId,
                                          tipo: "ENTRADA",
                                          subTipo: "COMPRA",
                                        },
                                      }
                                    )
                                  }
                                >
                                  Registrar entrada
                                </Button>
                              </td>
                            </tr>
                          ))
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

export default DashboardInventario;
