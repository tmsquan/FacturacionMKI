import React, { useMemo } from "react";
import { Card, CardBody, Col, Label, Row } from "reactstrap";
import Flatpickr from "react-flatpickr";
import Select from "react-select";
import AttachmentsCard from "../../../../Components/Files/AttachmentsCard";

// Helpers
const formatearFecha = (fecha) => {
  if (!fecha) return "Actualidad";
  return new Date(fecha).toLocaleDateString("es-ES", {
    year: "numeric", month: "long", day: "numeric",
  });
};

const getIniciales = (texto) => {
  if (!texto) return "P";
  const palabras = texto.trim().split(" ");
  if (palabras.length === 1) return palabras[0].charAt(0).toUpperCase();
  return (palabras[0].charAt(0) + palabras[palabras.length - 1].charAt(0)).toUpperCase();
};

const getAvatarColor = (index) => {
  const colores = ["success", "primary", "info", "warning", "danger"];
  return colores[index % colores.length];
};

const construirTituloCompleto = (personaDiploma, tiposDiploma, diplomas) => {
  const partes = [];
  if (personaDiploma.tipoA) {
    const t = tiposDiploma.find((x) => x.tipoId === personaDiploma.tipoA && x.categoria === "A");
    if (t) partes.push(t.tipoNombre);
  }
  if (personaDiploma.tipoB) {
    const t = tiposDiploma.find((x) => x.tipoId === personaDiploma.tipoB && x.categoria === "B");
    if (t) partes.push(t.tipoNombre);
  }
  if (personaDiploma.tipoC) {
    const t = tiposDiploma.find((x) => x.tipoId === personaDiploma.tipoC && x.categoria === "C");
    if (t) partes.push(t.tipoNombre);
  }
  if (personaDiploma.diplomaIdRef) {
    const d = diplomas.find((x) => x.diplomaId === personaDiploma.diplomaIdRef);
    if (d) partes.push(`en ${d.diplomaNombre}`);
  }
  return partes.join(" ") || "Título sin información completa";
};

/**
 * TabAtestados
 * Props:
 *   user                       — usuario logueado
 *   diplomasxpersona           — array de diplomas del empleado
 *   tiposDiploma               — catálogo del LS
 *   diplomas                   — catálogo del LS
 *   instituciones              — catálogo del LS
 *   mostrarFormulario          — boolean
 *   setMostrarFormulario       — setter
 *   selectedTipoA/B/C          — string
 *   setSelectedTipoA/B/C       — setter
 *   selectedDiploma            — string
 *   setSelectedDiploma         — setter
 *   selectedInstitucion        — string
 *   setSelectedInstitucion     — setter
 *   fechaInicioDiploma         — Date | null
 *   setFechaInicioDiploma      — setter
 *   fechaFinDiploma            — Date | null
 *   setFechaFinDiploma         — setter
 *   diplomaSeleccionado        — objeto | null
 *   setDiplomaSeleccionado     — setter
 *   acordeonAbierto            — registroId | null
 *   setAcordeonAbierto         — setter
 *   onGuardarDiploma           — handler del botón Guardar
 */
const TabAtestados = ({
  user,
  diplomasxpersona,
  tiposDiploma,
  diplomas,
  instituciones,
  mostrarFormulario,
  setMostrarFormulario,
  selectedTipoA, setSelectedTipoA,
  selectedTipoB, setSelectedTipoB,
  selectedTipoC, setSelectedTipoC,
  selectedDiploma, setSelectedDiploma,
  selectedInstitucion, setSelectedInstitucion,
  fechaInicioDiploma, setFechaInicioDiploma,
  fechaFinDiploma, setFechaFinDiploma,
  diplomaSeleccionado, setDiplomaSeleccionado,
  acordeonAbierto, setAcordeonAbierto,
  onGuardarDiploma,
}) => {
  const fpOptions = useMemo(() => ({ dateFormat: "d M, Y", allowInput: false }), []);

  const institucionesOptions = instituciones.map((inst) => ({
    value: inst.codigo,
    label: inst.nombre,
  }));

  return (
    <Row>
      {/* Columna izquierda */}
      <Col lg={8}>
        <div className="mb-4 pb-2">
          <h5 className="card-title mb-3">Títulos y Diplomas</h5>
          <div className="d-flex flex-column flex-sm-row mb-4 mb-sm-0">
            <div className="flex-grow-1">
              <h6 className="fs-14 mb-1">Gestión de Títulos Académicos</h6>
              <p className="text-muted mb-0">
                Visualiza y administra los títulos académicos, diplomas y certificaciones.
              </p>
            </div>
            <div className="flex-shrink-0 ms-sm-3 align-self-center">
              <span className="badge bg-primary-subtle text-primary">
                <i className="ri-graduation-cap-line me-1"></i>
                {diplomasxpersona?.length || 0} Atestados registrados
              </span>
            </div>
          </div>
        </div>

        {/* Botón agregar */}
        <div className="mb-3">
          <button type="button" className="btn btn-success"
            onClick={() => setMostrarFormulario(!mostrarFormulario)}>
            <i className="ri-add-line align-bottom me-1"></i>
            {mostrarFormulario ? "Cancelar" : "Agregar Nuevo Atestado"}
          </button>
        </div>

        {/* Formulario colapsable */}
        {mostrarFormulario && (
          <Card className="mb-3">
            <CardBody>
              <h5 className="card-title mb-3">Agregar Nuevo Atestado</h5>
              <Row>
                <Col lg={6}>
                  <div className="mb-3">
                    <label htmlFor="tipoASelect" className="form-label">Nivel Educativo</label>
                    <select id="tipoASelect" className="form-select"
                      value={selectedTipoA} onChange={(e) => setSelectedTipoA(e.target.value)}>
                      <option value="">Seleccione</option>
                      {tiposDiploma.filter((t) => t.categoria === "A").map((t) => (
                        <option key={t.tipoId} value={t.tipoId}>{t.tipoNombre}</option>
                      ))}
                    </select>
                  </div>
                </Col>
                <Col lg={6}>
                  <div className="mb-3">
                    <label htmlFor="tipoBSelect" className="form-label">Grado Académico</label>
                    <select id="tipoBSelect" className="form-select"
                      value={selectedTipoB} onChange={(e) => setSelectedTipoB(e.target.value)}>
                      <option value="">Seleccione</option>
                      {tiposDiploma.filter((t) => t.categoria === "B").map((t) => (
                        <option key={t.tipoId} value={t.tipoId}>{t.tipoNombre}</option>
                      ))}
                    </select>
                  </div>
                </Col>
                <Col lg={6}>
                  <div className="mb-3">
                    <label htmlFor="tipoCSelect" className="form-label">Tipo de Formación</label>
                    <select id="tipoCSelect" className="form-select"
                      value={selectedTipoC} onChange={(e) => setSelectedTipoC(e.target.value)}>
                      <option value="">Seleccione</option>
                      {tiposDiploma.filter((t) => t.categoria === "C").map((t) => (
                        <option key={t.tipoId} value={t.tipoId}>{t.tipoNombre}</option>
                      ))}
                    </select>
                  </div>
                </Col>
                <Col lg={6}>
                  <div className="mb-3">
                    <label htmlFor="diplomaSelect" className="form-label">Área de Estudio</label>
                    <select id="diplomaSelect" className="form-select"
                      value={selectedDiploma} onChange={(e) => setSelectedDiploma(e.target.value)}>
                      <option value="">Seleccione</option>
                      {diplomas.map((d) => (
                        <option key={d.diplomaId} value={d.diplomaId}>{d.diplomaNombre}</option>
                      ))}
                    </select>
                  </div>
                </Col>
                <Col lg={8}>
                  <div className="mb-3">
                    <label className="form-label">Institución Educativa <span className="text-danger">*</span></label>
                    <Select
                      value={institucionesOptions.find((o) => o.value === selectedInstitucion) || null}
                      onChange={(sel) => setSelectedInstitucion(sel ? sel.value : "")}
                      options={institucionesOptions}
                      placeholder="Buscar institución..."
                      isClearable isSearchable
                      noOptionsMessage={() => "No se encontraron instituciones"}
                      classNamePrefix="react-select"
                    />
                  </div>
                </Col>
                <Col lg={6}>
                  <div className="mb-3">
                    <label className="form-label">Fecha Inicio</label>
                    <Flatpickr className="form-control" value={fechaInicioDiploma}
                      options={fpOptions} placeholder="Seleccione fecha"
                      onChange={(dates) => setFechaInicioDiploma(dates[0] ?? null)} />
                  </div>
                </Col>
                <Col lg={6}>
                  <div className="mb-3">
                    <label className="form-label">Fecha Fin</label>
                    <Flatpickr className="form-control" value={fechaFinDiploma}
                      options={fpOptions} placeholder="Seleccione fecha"
                      onChange={(dates) => setFechaFinDiploma(dates[0] ?? null)} />
                  </div>
                </Col>
                <Col lg={12} style={{ paddingTop: "30px" }}>
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-primary" onClick={onGuardarDiploma}>
                      <i className="ri-save-line align-bottom me-1"></i> Guardar Atestado
                    </button>
                    <button type="button" className="btn btn-soft-danger"
                      onClick={() => {
                        setMostrarFormulario(false);
                        setSelectedTipoA(""); setSelectedTipoB(""); setSelectedTipoC("");
                        setSelectedDiploma(""); setSelectedInstitucion("");
                      }}>
                      <i className="ri-close-line align-bottom me-1"></i> Cancelar
                    </button>
                  </div>
                </Col>
              </Row>
            </CardBody>
          </Card>
        )}

        {/* Listado de atestados */}
        <div className="mb-3">
          <h3 className="form-label">Listado de Atestados</h3>
          <div className="profile-timeline">
            <div className="accordion accordion-flush" id="diplomasAccordion">
              {diplomasxpersona?.length > 0 ? diplomasxpersona.map((pd, index) => {
                const titulo = construirTituloCompleto(pd, tiposDiploma, diplomas);
                const estaAbierto = acordeonAbierto === pd.registroId;
                return (
                  <div key={pd.registroId} className="accordion-item border-0">
                    <div className="accordion-header">
                      <button
                        className={`accordion-button p-2 shadow-none ${!estaAbierto ? "collapsed" : ""}`}
                        type="button"
                        onClick={() => {
                          setAcordeonAbierto(estaAbierto ? null : pd.registroId);
                          setDiplomaSeleccionado(pd);
                        }}>
                        <div className="d-flex w-100">
                          <div className="flex-shrink-0 avatar-xs">
                            <div className={`avatar-title bg-light text-${getAvatarColor(index)} rounded-circle`}>
                              {getIniciales(titulo)}
                            </div>
                          </div>
                          <div className="flex-grow-1 ms-3">
                            <h6 className="fs-14 mb-1">{titulo}</h6>
                            <small className="text-muted">
                              {formatearFecha(pd.desde)} - {formatearFecha(pd.hasta)}
                            </small>
                          </div>
                        </div>
                      </button>
                    </div>
                    {estaAbierto && (
                      <div className="accordion-collapse collapse show">
                        <div className="accordion-body ms-2 ps-5">
                          <div className="mb-2"><strong>Título:</strong> {titulo}</div>
                          <div className="mb-2">
                            <strong>Institución:</strong>{" "}
                            {instituciones.find((i) => i.codigo === pd.institucionId)?.nombre || "No encontrada"}
                          </div>
                          {pd.desde && <div className="mb-2"><strong>Fecha inicio:</strong> {formatearFecha(pd.desde)}</div>}
                          <div className="mb-2"><strong>Fecha finalización:</strong> {formatearFecha(pd.hasta)}</div>
                          <div className="mb-2"><strong>Creado por:</strong> {pd.creadoPor || "N/A"}</div>
                          <div className="mb-2"><strong>Fecha de registro:</strong> {formatearFecha(pd.creadoEl)}</div>
                          <div className="mt-3">
                            <span className="badge bg-info">Registro ID: {pd.registroId}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }) : (
                <div className="text-center py-4">
                  <p className="text-muted">No hay Atestados disponibles</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Col>

      {/* Columna derecha — Archivos adjuntos */}
      <Col lg={4}>
        <div style={{ position: "sticky", top: "20px" }}>
          {diplomaSeleccionado ? (
            <AttachmentsCard
              key={`diploma-${diplomaSeleccionado.registroId}`}
              codigoEmpleado={user.id_usuario}
              numeroSolicitud={"Atestado" + diplomaSeleccionado.registroId}
              idusuario={diplomaSeleccionado.empleadoId}
              dataId={diplomaSeleccionado.registroId}
            />
          ) : (
            <Card>
              <CardBody className="text-center py-5">
                <i className="ri-file-list-3-line display-4 text-muted mb-3"></i>
                <p className="text-muted mb-0">Selecciona un atestado para ver sus archivos adjuntos</p>
              </CardBody>
            </Card>
          )}
        </div>
      </Col>
    </Row>
  );
};

export default TabAtestados;