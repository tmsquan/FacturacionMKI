import React, { useEffect, useMemo, useState } from "react";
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
  Collapse,
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import FormVariantes from "./FormVariantes";
import { getProductos } from "../../../slices/thunks";
import { TIPOS_INVENTARIO } from "../../../helpers/catalogosInventario";

function tipoLabel(v) {
  return TIPOS_INVENTARIO.find((t) => t.value === v)?.label || v;
}

function totalStockProduct(stockRows, productoId) {
  return stockRows
    .filter((r) => r.productoId === productoId)
    .reduce((a, r) => a + (r.cantidad || 0), 0);
}

function stockPorBodega(stockRows, bodegas, productoId) {
  return bodegas.map((b) => {
    const row = stockRows.find(
      (s) =>
        s.productoId === productoId &&
        (s.varianteId ?? null) === null &&
        s.bodegaId === b.id
    );
    return { bodega: b, cantidad: row ? row.cantidad : 0 };
  });
}

/** Suma por bodega todas las filas de stock del producto (incl. variantes). */
function stockPorBodegaTotal(stockRows, bodegas, productoId) {
  return bodegas.map((b) => {
    const sum = stockRows
      .filter((s) => s.productoId === productoId && s.bodegaId === b.id)
      .reduce((a, r) => a + (r.cantidad || 0), 0);
    return { bodega: b, cantidad: sum };
  });
}

const ProductosInventario = () => {
  document.title = "Stock de productos | Inventario";
  const dispatch = useDispatch();
  const productos = useSelector((s) => s.Productos.productos);
  const stockRows = useSelector((s) => s.InventarioStock.stock);
  const bodegas = useSelector((s) => s.Bodegas.bodegas);
  const [q, setQ] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [varModal, setVarModal] = useState(false);
  const [varProducto, setVarProducto] = useState(null);

  useEffect(() => {
    dispatch(getProductos());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    let list = [...productos];
    if (t) {
      list = list.filter(
        (p) =>
          (p.codigo || "").toLowerCase().includes(t) ||
          (p.descripcion || "").toLowerCase().includes(t)
      );
    }
    return list.sort((a, b) => (a.codigo || "").localeCompare(b.codigo || ""));
  }, [productos, q]);

  const estadoStock = (p, total) => {
    if (!p.gestionaStock) return { label: "Sin stock", color: "secondary" };
    if (total === 0) return { label: "Agotado", color: "danger" };
    if (total <= (p.stockMinimo || 0)) return { label: "Bajo", color: "warning" };
    return { label: "Normal", color: "success" };
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Stock de productos" pageTitle="Inventario" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <h5 className="card-title mb-0">Inventario por producto</h5>
                  <div className="search-box">
                    <Input
                      type="search"
                      placeholder="Buscar código o descripción..."
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                    />
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Código</th>
                          <th>Descripción</th>
                          <th>Tipo</th>
                          <th>Stock total</th>
                          <th>Stock mínimo</th>
                          <th>Estado stock</th>
                          <th className="text-end">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((p) => {
                          const total = totalStockProduct(stockRows, p.id);
                          const est = estadoStock(p, total);
                          const inv = !!p.gestionaStock;
                          return (
                            <React.Fragment key={p.id}>
                              <tr>
                                <td>
                                  <code>{p.codigo}</code>
                                </td>
                                <td>{p.descripcion}</td>
                                <td>{tipoLabel(p.tipoInventario)}</td>
                                <td>
                                  {inv ? (
                                    <strong>{total}</strong>
                                  ) : (
                                    <span className="text-muted">—</span>
                                  )}
                                </td>
                                <td>{inv ? p.stockMinimo : "—"}</td>
                                <td>
                                  <Badge color={est.color}>{est.label}</Badge>
                                </td>
                                <td className="text-end">
                                  {inv ? (
                                    <>
                                      <Button
                                        color="soft-info"
                                        size="sm"
                                        className="me-1"
                                        onClick={() =>
                                          setExpandedId(
                                            expandedId === p.id ? null : p.id
                                          )
                                        }
                                      >
                                        <i className="ri-building-2-line me-1" />
                                        {expandedId === p.id
                                          ? "Ocultar"
                                          : "Ver stock por bodega"}
                                      </Button>
                                      {p.tieneVariantes ? (
                                        <Button
                                          color="soft-primary"
                                          size="sm"
                                          onClick={() => {
                                            setVarProducto(p);
                                            setVarModal(true);
                                          }}
                                        >
                                          <i className="ri-layout-grid-line me-1" />
                                          Variantes
                                        </Button>
                                      ) : null}
                                    </>
                                  ) : (
                                    <Badge color="light" className="text-dark">
                                      Sin stock
                                    </Badge>
                                  )}
                                </td>
                              </tr>
                              {inv ? (
                                <tr>
                                  <td colSpan={7} className="p-0 border-0">
                                    <Collapse isOpen={expandedId === p.id}>
                                      <div className="p-3 bg-light border-top">
                                        <h6 className="mb-2">
                                          Stock por bodega
                                        </h6>
                                        <Table
                                          size="sm"
                                          bordered
                                          className="mb-0 bg-white"
                                        >
                                          <thead>
                                            <tr>
                                              <th>Bodega</th>
                                              <th>Cantidad</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {(
                                              p.tieneVariantes
                                                ? stockPorBodegaTotal(
                                                    stockRows,
                                                    bodegas,
                                                    p.id
                                                  )
                                                : stockPorBodega(
                                                    stockRows,
                                                    bodegas,
                                                    p.id
                                                  )
                                            ).map(({ bodega, cantidad }) => (
                                              <tr key={bodega.id}>
                                                <td>{bodega.nombre}</td>
                                                <td>{cantidad}</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </Table>
                                      </div>
                                    </Collapse>
                                  </td>
                                </tr>
                              ) : null}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </Table>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
      <FormVariantes
        isOpen={varModal}
        toggle={() => {
          setVarModal(false);
          setVarProducto(null);
        }}
        producto={varProducto}
      />
    </React.Fragment>
  );
};

export default ProductosInventario;
