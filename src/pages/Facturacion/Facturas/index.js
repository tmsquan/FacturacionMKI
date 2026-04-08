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
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import { getFacturas } from "../../../slices/thunks";

const badgeTipo = (tipo) =>
  tipo === "03" ? { color: "warning", text: "CCF" } : { color: "primary", text: "FC" };

const badgeEstado = (estado) => {
  if (estado === "PROCESADO") return { color: "success", text: "PROCESADO" };
  if (estado === "RECHAZADO") return { color: "danger", text: "RECHAZADO" };
  return { color: "warning", text: "PENDIENTE" };
};

const Facturas = () => {
  document.title = "Facturas | Sigismund DTE";
  const dispatch = useDispatch();
  const { facturas, loading } = useSelector((s) => s.Facturas);
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [fechaIni, setFechaIni] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [ddOpen, setDdOpen] = useState(false);

  useEffect(() => {
    dispatch(getFacturas());
  }, [dispatch]);

  const filtered = useMemo(() => {
    return facturas.filter((f) => {
      if (filtroTipo && f.tipoDte !== filtroTipo) return false;
      if (filtroEstado && f.estado !== filtroEstado) return false;
      if (fechaIni && f.fechaEmision < fechaIni) return false;
      if (fechaFin && f.fechaEmision > fechaFin) return false;
      return true;
    });
  }, [facturas, filtroTipo, filtroEstado, fechaIni, fechaFin]);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Facturas emitidas" pageTitle="Facturación electrónica" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <h5 className="card-title mb-0">Documentos tributarios electrónicos</h5>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <Input
                      type="select"
                      className="form-select w-auto"
                      value={filtroTipo}
                      onChange={(e) => setFiltroTipo(e.target.value)}
                    >
                      <option value="">Todos los tipos</option>
                      <option value="01">Factura electrónica (01)</option>
                      <option value="03">Crédito fiscal (03)</option>
                    </Input>
                    <Input
                      type="select"
                      className="form-select w-auto"
                      value={filtroEstado}
                      onChange={(e) => setFiltroEstado(e.target.value)}
                    >
                      <option value="">Todos los estados</option>
                      <option value="PROCESADO">PROCESADO</option>
                      <option value="PENDIENTE">PENDIENTE</option>
                      <option value="RECHAZADO">RECHAZADO</option>
                    </Input>
                    <Input
                      type="date"
                      className="form-control w-auto"
                      value={fechaIni}
                      onChange={(e) => setFechaIni(e.target.value)}
                    />
                    <Input
                      type="date"
                      className="form-control w-auto"
                      value={fechaFin}
                      onChange={(e) => setFechaFin(e.target.value)}
                    />
                    <Dropdown isOpen={ddOpen} toggle={() => setDdOpen(!ddOpen)}>
                      <DropdownToggle color="success" caret>
                        <i className="ri-add-line align-middle me-1" />
                        Nueva factura
                      </DropdownToggle>
                      <DropdownMenu end>
                        <DropdownItem tag={Link} to="/facturacion/facturas/nueva/01">
                          Factura electrónica
                        </DropdownItem>
                        <DropdownItem tag={Link} to="/facturacion/facturas/nueva/03">
                          Crédito fiscal (CCF)
                        </DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th># Control</th>
                          <th>Tipo DTE</th>
                          <th>Cliente</th>
                          <th>Fecha</th>
                          <th>Total</th>
                          <th>Estado</th>
                          <th className="text-end">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading && filtered.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="text-center py-4">
                              Cargando...
                            </td>
                          </tr>
                        ) : filtered.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="text-center text-muted py-4">
                              Sin resultados
                            </td>
                          </tr>
                        ) : (
                          filtered.map((f) => {
                            const bt = badgeTipo(f.tipoDte);
                            const be = badgeEstado(f.estado);
                            return (
                              <tr key={f.id}>
                                <td className="text-muted small">{f.numeroControl || "—"}</td>
                                <td>
                                  <Badge color={bt.color}>{bt.text}</Badge>{" "}
                                  <span className="text-muted small">({f.tipoDte})</span>
                                </td>
                                <td>{f.clienteNombre || "—"}</td>
                                <td>{f.fechaEmision}</td>
                                <td>${Number(f.totalPagar || 0).toFixed(2)}</td>
                                <td>
                                  <Badge color={be.color}>{be.text}</Badge>
                                </td>
                                <td className="text-end">
                                  <Button
                                    tag={Link}
                                    to={`/facturacion/facturas/${f.id}`}
                                    color="soft-info"
                                    size="sm"
                                    className="btn-icon"
                                  >
                                    <i className="ri-eye-line" />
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

export default Facturas;
