import React from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Button,
  Table,
  Badge,
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import { EMISOR_MOCK, montoALetras, labelTipoDte } from "../../../helpers/catalogosDTE";

const badgeEstado = (estado) => {
  if (estado === "PROCESADO") return { color: "success", text: "PROCESADO" };
  if (estado === "RECHAZADO") return { color: "danger", text: "RECHAZADO" };
  return { color: "warning", text: "PENDIENTE" };
};

const DetalleFactura = () => {
  const { id } = useParams();
  const factura = useSelector((s) =>
    s.Facturas.facturas.find((f) => String(f.id) === String(id))
  );

  document.title = factura
    ? `DTE ${factura.numeroControl || id} | Sigismund DTE`
    : "Detalle | Sigismund DTE";

  const handlePrint = () => {
    window.print();
  };

  if (!factura) {
    return (
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="No encontrado" pageTitle="Facturación" />
          <Card>
            <CardBody>
              <p className="mb-3">No existe la factura solicitada.</p>
              <Button tag={Link} color="primary" to="/facturacion/facturas">
                Volver al listado
              </Button>
            </CardBody>
          </Card>
        </Container>
      </div>
    );
  }

  const be = badgeEstado(factura.estado);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Detalle DTE" pageTitle="Facturación electrónica" />
          <div className="mb-3 d-print-none">
            <Button tag={Link} color="light" to="/facturacion/facturas" className="me-2">
              <i className="ri-arrow-left-line me-1" />
              Volver
            </Button>
            <Button color="primary" onClick={handlePrint}>
              <i className="ri-printer-line me-1" />
              Imprimir
            </Button>
          </div>
          <Row>
            <Col lg={10} className="mx-auto">
              <Card className="border shadow-sm">
                <CardBody className="p-4">
                  <Row className="align-items-start mb-4">
                    <Col md={8}>
                      <div className="avatar-lg bg-light rounded p-3 d-inline-flex mb-3">
                        <i className="ri-building-4-line fs-1 text-primary" />
                      </div>
                      <h4 className="mb-1">{EMISOR_MOCK.nombreComercial}</h4>
                      <p className="text-muted mb-1 small">{EMISOR_MOCK.nombre}</p>
                      <p className="text-muted mb-0 small">
                        NIT {EMISOR_MOCK.nit} · NRC {EMISOR_MOCK.nrc}
                      </p>
                      <p className="text-muted small mb-0">{EMISOR_MOCK.complemento}</p>
                      <p className="text-muted small mb-0">
                        Tel. {EMISOR_MOCK.telefono} · {EMISOR_MOCK.correo}
                      </p>
                    </Col>
                    <Col md={4} className="text-md-end mt-3 mt-md-0">
                      <Badge color="primary" className="mb-2">
                        {labelTipoDte(factura.tipoDte)}
                      </Badge>
                      <div>
                        <Badge color={be.color}>{be.text}</Badge>
                      </div>
                      <h5 className="mt-3 mb-1">Número de control</h5>
                      <p className="font-monospace small mb-2">
                        {factura.numeroControl || "—"}
                      </p>
                      <h6 className="mb-1 text-muted">Código de generación</h6>
                      <p className="font-monospace small mb-2">
                        {factura.codigoGeneracion || "—"}
                      </p>
                      <h6 className="mb-1 text-muted">Sello recibido</h6>
                      <p className="font-monospace small text-break mb-0">
                        {factura.selloRecibido || "—"}
                      </p>
                    </Col>
                  </Row>

                  <Row className="mb-4">
                    <Col sm={6}>
                      <h6 className="text-muted text-uppercase fs-12">Fecha y hora de emisión</h6>
                      <p className="mb-0">
                        {factura.fechaEmision} {factura.horaEmision}
                      </p>
                      <p className="text-muted small mb-0">
                        Ambiente: {factura.ambiente || "00"}
                      </p>
                    </Col>
                    <Col sm={6} className="mt-3 mt-sm-0">
                      <h6 className="text-muted text-uppercase fs-12">Condición</h6>
                      <p className="mb-0">
                        {factura.condicionOperacion === 1
                          ? "Contado"
                          : factura.condicionOperacion === 2
                            ? "Crédito"
                            : "Otro"}
                      </p>
                    </Col>
                  </Row>

                  {factura.receptor && (
                    <div className="border rounded p-3 mb-4 bg-light-subtle">
                      <h5 className="fs-14 text-uppercase text-muted mb-3">Receptor</h5>
                      <p className="fw-medium mb-1">{factura.receptor.nombre}</p>
                      {factura.receptor.nombreComercial && (
                        <p className="text-muted small mb-1">
                          {factura.receptor.nombreComercial}
                        </p>
                      )}
                      <p className="small mb-1">
                        Doc. {factura.receptor.numDocumento}
                        {factura.receptor.nrc ? ` · NRC ${factura.receptor.nrc}` : ""}
                      </p>
                      <p className="small text-muted mb-0">
                        {factura.receptor.complemento}
                      </p>
                    </div>
                  )}

                  {!factura.receptor && factura.tipoDte === "01" && (
                    <div className="border rounded p-3 mb-4">
                      <p className="mb-0 text-muted">Receptor: consumidor final</p>
                    </div>
                  )}

                  <h5 className="fs-14 text-uppercase text-muted mb-3">Ítems</h5>
                  <div className="table-responsive mb-4">
                    <Table className="table-bordered align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Descripción</th>
                          <th className="text-end">Cant.</th>
                          <th className="text-end">P. unit.</th>
                          <th className="text-end">Desc.</th>
                          <th className="text-end">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(factura.items || []).map((it, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td>{it.descripcion}</td>
                            <td className="text-end">{it.cantidad}</td>
                            <td className="text-end">
                              ${Number(it.precioUnit).toFixed(2)}
                            </td>
                            <td className="text-end">
                              ${Number(it.descuento || 0).toFixed(2)}
                            </td>
                            <td className="text-end fw-medium">
                              ${Number(it.subtotal).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>

                  <Row>
                    <Col md={6} className="ms-md-auto">
                      <Table borderless className="mb-0">
                        <tbody>
                          <tr>
                            <td>Total no sujeto</td>
                            <td className="text-end">
                              ${Number(factura.totalNoSujeto || 0).toFixed(2)}
                            </td>
                          </tr>
                          <tr>
                            <td>Total exento</td>
                            <td className="text-end">
                              ${Number(factura.totalExento || 0).toFixed(2)}
                            </td>
                          </tr>
                          <tr>
                            <td className="fw-medium">Total gravado</td>
                            <td className="text-end fw-medium">
                              ${Number(factura.totalGravado).toFixed(2)}
                            </td>
                          </tr>
                          <tr>
                            <td className="fw-medium">IVA (13%)</td>
                            <td className="text-end fw-medium">
                              ${Number(factura.iva).toFixed(2)}
                            </td>
                          </tr>
                          <tr className="fs-5 text-primary">
                            <td>Total a pagar</td>
                            <td className="text-end">
                              ${Number(factura.totalPagar).toFixed(2)}
                            </td>
                          </tr>
                        </tbody>
                      </Table>
                      <p className="text-muted small mt-2">
                        {montoALetras(factura.totalPagar)}
                      </p>
                    </Col>
                  </Row>

                  <Row className="mt-5 pt-4 border-top">
                    <Col className="text-center">
                      <div className="border border-2 border-dashed rounded p-4 mx-auto d-inline-block bg-light">
                        <i className="ri-qr-code-line display-4 text-muted" />
                        <p className="text-muted small mb-0 mt-2">
                          QR de validación (placeholder)
                        </p>
                      </div>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default DetalleFactura;
