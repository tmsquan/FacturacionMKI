import React from "react";
import { Col, Input, Label, Row } from "reactstrap";
import Flatpickr from "react-flatpickr";
import { UncontrolledCollapse } from "reactstrap";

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

/**
 * TabDatosLaborales
 * Props:
 *   datosPersonales — objeto completo del API
 *   fechaIngreso    — Date | null
 *   setFechaIngreso — setter
 *   plazaHistorial  — array de historial de plazas
 */
const TabDatosLaborales = ({ datosPersonales, fechaIngreso, setFechaIngreso, plazaHistorial }) => {
  return (
    <form>
      <Row>
        <h3 className="form-label">Información de Plaza</h3>

        <Col lg={6}>
          <div className="mb-3">
            <Label htmlFor="puestonombreInput" className="form-label">Nombre de plaza</Label>
            <Input type="text" className="form-control" id="puestonombreInput"
              disabled defaultValue={datosPersonales?.empleado?.plaza?.nombre || ""} />
          </div>
        </Col>
        <Col lg={6}>
          <div className="mb-3">
            <Label htmlFor="unidadnombreInput" className="form-label">Unidad</Label>
            <Input type="text" className="form-control" id="unidadnombreInput"
              disabled defaultValue={datosPersonales?.empleado?.unidad?.nombre || ""} />
          </div>
        </Col>
        <Col lg={6}>
          <div className="mb-3">
            <Label htmlFor="jefeInput" className="form-label">Jefe inmediato</Label>
            <Input type="text" className="form-control" id="jefeInput"
              disabled defaultValue={datosPersonales?.empleado?.unidad?.nombre || ""} />
          </div>
        </Col>
        <Col lg={3}>
          <div className="mb-3">
            <Label htmlFor="JoiningdatInput" className="form-label">Fecha de ingreso</Label>
            <Flatpickr className="form-control" disabled value={fechaIngreso}
              options={{ dateFormat: "d M, Y" }}
              onChange={(dates) => setFechaIngreso(dates[0])} />
          </div>
        </Col>

        <h3 className="form-label">Información de Pago</h3>

        <Col lg={2}>
          <div className="mb-3">
            <Label htmlFor="salarioInput" className="form-label">Salario</Label>
            <Input type="text" className="form-control" disabled id="salarioInput" defaultValue="*" />
          </div>
        </Col>
        <Col lg={2}>
          <div className="mb-3">
            <Label htmlFor="formapagoInput" className="form-label">Pago</Label>
            <Input type="text" className="form-control" disabled id="formapagoInput"
              defaultValue={datosPersonales?.empleado?.formaPago || ""} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="nupInput" className="form-label">NUP</Label>
            <Input type="text" className="form-control" disabled id="nupInput"
              defaultValue={datosPersonales?.empleado?.nup || ""} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="isssInput" className="form-label">ISSS</Label>
            <Input type="text" className="form-control" disabled id="isssInput"
              defaultValue={datosPersonales?.empleado?.isss || ""} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="ncuentaInput" className="form-label">Número de Cuenta</Label>
            <Input type="text" className="form-control" disabled id="ncuentaInput"
              defaultValue={datosPersonales?.empleado?.numeroCuenta || ""} />
          </div>
        </Col>

        {/* Historial de plazas */}
        <Col lg={12}>
          <div className="mb-3">
            <h3 className="form-label">Historial de Puestos PandaDev</h3>
            <div className="profile-timeline">
              <div className="accordion accordion-flush" id="plazaHistorialAccordion">
                {plazaHistorial?.length > 0 ? plazaHistorial.map((plaza, index) => {
                  const collapseId = `collapse${index}`;
                  return (
                    <div key={index} className="accordion-item border-0">
                      <div className="accordion-header">
                        <button className="accordion-button p-2 shadow-none"
                          type="button" id={collapseId}>
                          <div className="d-flex">
                            <div className="flex-shrink-0 avatar-xs">
                              <div className={`avatar-title bg-light text-${getAvatarColor(index)} rounded-circle`}>
                                {getIniciales(plaza.plazanombre)}
                              </div>
                            </div>
                            <div className="flex-grow-1 ms-3">
                              <h6 className="fs-14 mb-1">{plaza.plazanombre}</h6>
                              <small className="text-muted">
                                {formatearFecha(plaza.plazafechaingreso)} - {formatearFecha(plaza.plazafechafinalizacion)}
                                {" | "}
                                {plaza.plazaanos > 0 && `${plaza.plazaanos} año${plaza.plazaanos !== 1 ? "s" : ""}`}
                                {plaza.plazaanos > 0 && plaza.plazameses > 0 && " y "}
                                {plaza.plazameses > 0 && `${plaza.plazameses} mes${plaza.plazameses !== 1 ? "es" : ""}`}
                              </small>
                            </div>
                          </div>
                        </button>
                      </div>
                      <UncontrolledCollapse toggler={`#${collapseId}`} defaultOpen={index === 0}>
                        <div className="accordion-body ms-2 ps-5">
                          <div className="mb-2"><strong>Unidad:</strong> {plaza.unidadnombre}</div>
                          <div className="mb-2"><strong>Fecha de ingreso:</strong> {formatearFecha(plaza.plazafechaingreso)}</div>
                          {plaza.plazafechafinalizacion && (
                            <div className="mb-2"><strong>Fecha de finalización:</strong> {formatearFecha(plaza.plazafechafinalizacion)}</div>
                          )}
                          <div className="mb-2">
                            <strong>Tiempo en la plaza:</strong>{" "}
                            {plaza.plazaanos > 0 && `${plaza.plazaanos} año${plaza.plazaanos !== 1 ? "s" : ""}`}
                            {plaza.plazaanos > 0 && plaza.plazameses > 0 && " y "}
                            {plaza.plazameses > 0 && `${plaza.plazameses} mes${plaza.plazameses !== 1 ? "es" : ""}`}
                          </div>
                          {!plaza.plazafechafinalizacion && (
                            <div className="mt-3"><span className="badge bg-success">Plaza Actual</span></div>
                          )}
                        </div>
                      </UncontrolledCollapse>
                    </div>
                  );
                }) : (
                  <div className="text-center py-4">
                    <p className="text-muted">No hay historial de plazas disponible</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </form>
  );
};

export default TabDatosLaborales;