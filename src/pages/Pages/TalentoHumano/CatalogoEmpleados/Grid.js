import React, { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, CardBody, Col, Container, Input, Row } from "reactstrap";
import Select from "react-select";
import BreadCrumb from "../../../../Components/Common/BreadCrumb";
import { fetchCandidates } from "./candidatesData";

const CandidateGrid = () => {
  const location     = useLocation();
  document.title = "Expediente Personal | PandaDev";

  const [allCandidates, setAllCandidates]   = useState([]);
  const [unidadesSelect, setUnidadesSelect] = useState([]);
  const [loading, setLoading]               = useState(true);
  const [searchTerm, setSearchTerm]         = useState("");
  const [unidadSel, setUnidadSel]           = useState(null);
  const [currentPage, setCurrentPage]       = useState(1);

  // ── Carga inicial ────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { candidates, unidadesSelect: unis } = await fetchCandidates();
        setAllCandidates(candidates);
        setUnidadesSelect(unis);

        // Si venimos del catálogo con una unidad preseleccionada
        const { uniCodigo, uniNombre } = location.state ?? {};
        if (uniCodigo && unis.length) {
          const match = unis.find((u) => u.value === uniCodigo);
          if (match) setUnidadSel(match);
          else setUnidadSel({ value: uniCodigo, label: uniNombre ?? "" });
        }
      } catch (err) {
        console.error("Error cargando empleados:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ── Filtrado combinado ───────────────────────────────────────
  const filteredCandidates = useMemo(() => {
    let lista = allCandidates;

    if (unidadSel?.value) {
      lista = lista.filter((c) => c.uniCodigo === unidadSel.value);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      lista = lista.filter(
        (c) =>
          c.candidateName.toLowerCase().includes(term) ||
          c.designation.toLowerCase().includes(term)
      );
    }

    return lista;
  }, [searchTerm, unidadSel, allCandidates]);

  // Reset página al filtrar
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, unidadSel]);

  // ── Paginación ───────────────────────────────────────────────
  const perPageData  = 20;
  const indexOfLast  = currentPage * perPageData;
  const indexOfFirst = indexOfLast - perPageData;
  const currentData  = useMemo(
    () => filteredCandidates.slice(indexOfFirst, indexOfLast),
    [filteredCandidates, indexOfFirst, indexOfLast]
  );

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Grid View" pageTitle="Expediente Personal" />

          {/* ── Barra de filtros: mitad buscador / mitad dropdown ── */}
          <Row className="g-3 mb-4 align-items-center">
            <Col md={5}>
              <div className="search-box">
                <Input
                  type="text"
                  className="form-control search"
                  placeholder="Buscar por nombre o cargo..."
                  autoComplete="off"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <i className="ri-search-line search-icon"></i>
              </div>
            </Col>

            <Col md={5}>
              <Select
                placeholder="Todas las unidades"
                value={unidadSel}
                onChange={(sel) => setUnidadSel(sel)}
                options={unidadesSelect}
                isClearable
                classNamePrefix="select2-selection"
              />
            </Col>

            <Col md={2} className="text-end">
              {!loading && (
                <span className="text-muted fs-13">
                  <i className="ri-user-line me-1"></i>
                  <strong>{filteredCandidates.length}</strong> empleados
                </span>
              )}
            </Col>
          </Row>

          {/* ── Loading ── */}
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          )}

          {/* ── Sin resultados ── */}
          {!loading && filteredCandidates.length === 0 && (
            <div className="text-center py-5 text-muted">
              <i className="ri-user-search-line fs-1 d-block mb-2"></i>
              No se encontraron empleados.
            </div>
          )}

          {/* ── Grid ── */}
          {!loading && currentData.length > 0 && (
            <Row className="gy-3 mb-3" id="candidate-list">
              {currentData.map((item) => (
                <Col xxl={3} md={6} key={item.id}>
                  <Card className="h-100" style={{ minHeight: "110px", maxHeight: "110px" }}>
                    <CardBody className="d-flex align-items-center overflow-hidden py-3">
                      {/* Avatar */}
                      <div
                        className="flex-shrink-0 avatar-title border bg-primary-subtle
                          text-primary rounded text-uppercase fs-18 fw-bold"
                        style={{ width: 56, height: 56, minWidth: 56 }}
                      >
                        {item.nickname}
                      </div>

                      {/* Info */}
                      <div className="flex-grow-1 ms-3 overflow-hidden">
                        <Link to={`/talento/expediente/${item.id}`}>
                          <h6 className="fs-14 mb-1" style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }} title={item.candidateName}>
                            {item.candidateName}
                          </h6>
                        </Link>
                        <p className="text-muted fs-12 mb-1" style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }} title={item.designation}>
                          {item.designation}
                        </p>
                        <small className="text-muted d-block text-truncate" title={item.uniNombre}>
                          <i className="ri-government-line text-primary me-1"></i>
                          {item.uniNombre}
                        </small>
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {/* ── Paginación ── */}
          {!loading && filteredCandidates.length > perPageData && (
            <Row className="g-0 justify-content-end mb-4 align-items-center">
              <Col className="col-auto">
                <ul className="pagination pagination-separated mb-0">
                  {/* Primera */}
                  <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage(1)}>«</button>
                  </li>
                  {/* Anterior */}
                  <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>‹ Ant.</button>
                  </li>

                  {/* Páginas */}
                  {Array.from({ length: Math.ceil(filteredCandidates.length / perPageData) }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === Math.ceil(filteredCandidates.length / perPageData) || Math.abs(p - currentPage) <= 2)
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, idx) =>
                      p === "..." ? (
                        <li key={`ellipsis-${idx}`} className="page-item disabled">
                          <span className="page-link">…</span>
                        </li>
                      ) : (
                        <li key={p} className={`page-item ${currentPage === p ? "active" : ""}`}>
                          <button className="page-link" onClick={() => setCurrentPage(p)}>{p}</button>
                        </li>
                      )
                    )}

                  {/* Siguiente */}
                  <li className={`page-item ${currentPage === Math.ceil(filteredCandidates.length / perPageData) ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>Sig. ›</button>
                  </li>
                  {/* Última */}
                  <li className={`page-item ${currentPage === Math.ceil(filteredCandidates.length / perPageData) ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage(Math.ceil(filteredCandidates.length / perPageData))}>»</button>
                  </li>
                </ul>
              </Col>
              <Col className="col-auto ms-3">
                <span className="text-muted fs-13">
                  Mostrando <strong>{indexOfFirst + 1}</strong> a <strong>{Math.min(indexOfLast, filteredCandidates.length)}</strong> de <strong>{filteredCandidates.length}</strong>
                </span>
              </Col>
            </Row>
          )}
        </Container>
      </div>
    </React.Fragment>
  );
};

export default CandidateGrid;