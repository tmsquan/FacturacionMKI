import React, { useEffect, useState } from "react";
import {
  Col,
  Container,
  Row,
  Card,
  CardBody,
  Input,
} from "reactstrap";
import BreadCrumb from "../../../../Components/Common/BreadCrumb";
import UnidadColumn from "./UnidadColumn";
import { fetchEmpleadosPorUnidad } from "./EmpleadosData";

const ReporteEmpleados = () => {
  const [columnas, setColumnas]   = useState([]);
  const [filtradas, setFiltradas] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // ── Carga inicial ────────────────────────────────────────────
  useEffect(() => {
    const cargar = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchEmpleadosPorUnidad();
        setColumnas(data);
        setFiltradas(data);
      } catch (err) {
        console.error("Error cargando reporte de empleados:", err);
        setError("No se pudo cargar el reporte. Intente nuevamente.");
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  // ── Búsqueda: filtra por nombre de unidad o nombre de empleado ──
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFiltradas(columnas);
      return;
    }
    const term = searchTerm.toLowerCase();
    const resultado = columnas
      .map((col) => ({
        ...col,
        subItems: col.subItems.filter(
          (emp) =>
            emp.nombre.toLowerCase().includes(term) ||
            String(emp.codigo).includes(term)
        ),
      }))
      .filter(
        (col) =>
          col.title.toLowerCase().includes(term) || col.subItems.length > 0
      );
    setFiltradas(resultado);
  }, [searchTerm, columnas]);

  document.title = "Colaboradores pendientes de actualizacion | PandaDev";

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Colaboradores pendientes de actualizacion" pageTitle="Talento Humano" />

          {/* ── Barra de búsqueda y totales ── */}
          <Card>
            <CardBody>
              <Row className="g-3 align-items-center">
                <Col md={4}>
                  <div className="search-box">
                    <Input
                      type="text"
                      className="form-control search"
                      placeholder="Buscar por unidad o empleado..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <i className="ri-search-line search-icon"></i>
                  </div>
                </Col>

                {!loading && columnas.length > 0 && (
                  <Col md="auto" className="ms-auto">
                    <span className="text-muted fs-13">
                      <i className="ri-government-line me-1"></i>
                      <strong>{columnas.length}</strong> unidades &nbsp;·&nbsp;
                      <i className="ri-user-line me-1"></i>
                      <strong>
                        {columnas.reduce((s, c) => s + c.total, 0)}
                      </strong>{" "}
                      empleados activos
                    </span>
                  </Col>
                )}
              </Row>
            </CardBody>
          </Card>

          {/* ── Loading ── */}
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
              <p className="text-muted mt-2 mb-0">Cargando empleados...</p>
            </div>
          )}

          {/* ── Error ── */}
          {!loading && error && (
            <div className="alert alert-danger" role="alert">
              <i className="ri-error-warning-line me-2"></i>
              {error}
            </div>
          )}

          {/* ── Sin resultados ── */}
          {!loading && !error && filtradas.length === 0 && (
            <div className="text-center py-5 text-muted">
              <i className="ri-inbox-line fs-1 d-block mb-2"></i>
              No se encontraron resultados.
            </div>
          )}

          {/* ── Kanban de unidades ── */}
          {!loading && !error && filtradas.length > 0 && (
            <Row className="row-cols-xxl-5 row-cols-lg-3 row-cols-md-2 row-cols-1">
              {filtradas.map((unidad, idx) => (
                <UnidadColumn key={unidad.id} unidad={unidad} index={idx} />
              ))}
            </Row>
          )}

        </Container>
      </div>
    </React.Fragment>
  );
};

export default ReporteEmpleados;