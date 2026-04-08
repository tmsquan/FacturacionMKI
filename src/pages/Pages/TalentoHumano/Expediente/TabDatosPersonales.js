import React from "react";
import { Col, Form, Input, Label, Row } from "reactstrap";
import Flatpickr from "react-flatpickr";
import Select from "react-select";

/**
 * TabDatosPersonales
 * Props:
 *   datosPersonales         — objeto completo del API
 *   fechaNacimiento         — Date | null
 *   setFechaNacimiento      — setter
 *   selectedEstadoCivil     — string
 *   setSelectedEstadoCivil  — setter
 *   selectedNacionalidad    — string
 *   setSelectedNacionalidad — setter
 *   selectedPais            — string
 *   setSelectedPais         — setter
 *   selectedDepartamento    — string
 *   setSelectedDepartamento — setter
 *   selectedMunicipio       — string
 *   setSelectedMunicipio    — setter
 *   estadosCiviles          — array
 *   nacionalidades          — array de strings
 *   paises                  — array
 *   filteredDepartamentos   — array
 *   filteredMunicipios      — array
 *   mostrarBotonActualizar  — boolean
 *   onActualizar            — handler
 */
const TabDatosPersonales = ({
  datosPersonales,
  fechaNacimiento,
  setFechaNacimiento,
  selectedEstadoCivil,
  setSelectedEstadoCivil,
  selectedNacionalidad,
  setSelectedNacionalidad,
  selectedPais,
  setSelectedPais,
  selectedDepartamento,
  setSelectedDepartamento,
  selectedMunicipio,
  setSelectedMunicipio,
  estadosCiviles,
  nacionalidades,
  paises,
  filteredDepartamentos,
  filteredMunicipios,
  mostrarBotonActualizar,
  onActualizar,
}) => {
  return (
    <Form>
      <h3 className="form-label">Datos Personales</h3>
      <Row>
        <Col lg={3}>
          <div className="mb-3">
            <Label htmlFor="firstnameInput" className="form-label">Primer Nombre</Label>
            <Input type="text" className="form-control" id="firstnameInput"
              placeholder="Ingresa tu nombre"
              defaultValue={datosPersonales?.empleado?.primerNombre || ""} />
          </div>
        </Col>
        <Col lg={3}>
          <div className="mb-3">
            <Label htmlFor="secondnameInput" className="form-label">Segundo Nombre</Label>
            <Input type="text" className="form-control" id="secondnameInput"
              placeholder="Ingresa tu nombre"
              defaultValue={datosPersonales?.empleado?.segundoNombre || ""} />
          </div>
        </Col>
        <Col lg={3}>
          <div className="mb-3">
            <Label htmlFor="firstlastnameInput" className="form-label">Primer Apellido</Label>
            <Input type="text" className="form-control" id="firstlastnameInput"
              placeholder="Ingresa tu apellido"
              defaultValue={datosPersonales?.empleado?.primerApellido || ""} />
          </div>
        </Col>
        <Col lg={3}>
          <div className="mb-3">
            <Label htmlFor="secondlastnameInput" className="form-label">Segundo Apellido</Label>
            <Input type="text" className="form-control" id="secondlastnameInput"
              placeholder="Ingresa tu apellido"
              defaultValue={datosPersonales?.empleado?.segundoApellido || ""} />
          </div>
        </Col>

        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="birthdateInput" className="form-label">Fecha de nacimiento</Label>
            <Flatpickr className="form-control" value={fechaNacimiento}
              options={{ dateFormat: "d M, Y" }}
              onChange={(dates) => setFechaNacimiento(dates[0] ?? null)} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="sexInput" className="form-label">Sexo</Label>
            <select className="form-select mb-3" id="sexInput"
              defaultValue={datosPersonales?.empleado?.sexo || ""}>
              <option value="">Seleccione</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
            </select>
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="civilInput" className="form-label">Estado Civil</Label>
            <select id="civilInput" className="form-select mb-3"
              value={selectedEstadoCivil}
              onChange={(e) => setSelectedEstadoCivil(e.target.value)}>
              <option value="">Seleccione</option>
              {estadosCiviles.map((ec) => (
                <option key={ec.codigo} value={ec.codigoCivil}>{ec.nombre}</option>
              ))}
            </select>
          </div>
        </Col>

        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="phonenumberInput" className="form-label">Teléfono</Label>
            <Input type="text" className="form-control" id="phonenumberInput"
              placeholder="Ingresa tu número de teléfono"
              defaultValue={datosPersonales?.empleado?.telefono || ""} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="duiInput" className="form-label">DUI</Label>
            <Input type="text" className="form-control" id="duiInput"
              placeholder="Ingresa tu número de dui"
              defaultValue={datosPersonales?.empleado?.dui || ""} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="nrcInput" className="form-label">NRC</Label>
            <Input type="text" className="form-control" id="nrcInput"
              placeholder="Ingrese si posee"
              defaultValue={datosPersonales?.empleado?.nrc || ""} />
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="emailInput" className="form-label">Correo electrónico</Label>
            <Input type="email" className="form-control" id="emailInput"
              placeholder="Ingresa tu correo"
              defaultValue={datosPersonales?.empleado?.correo || ""} />
          </div>
        </Col>

        <Col lg={12}>
          <div className="mb-3">
            <Label htmlFor="nacionalidadInput" className="form-label">Nacionalidad</Label>
            <select id="nacionalidadInput" className="form-select mb-3"
              value={selectedNacionalidad}
              onChange={(e) => setSelectedNacionalidad(e.target.value)}
              disabled={!nacionalidades.length}>
              <option value="">{nacionalidades.length ? "Seleccione" : "No hay nacionalidades disponibles"}</option>
              {nacionalidades.map((nac) => (
                <option key={nac} value={nac}>{nac}</option>
              ))}
            </select>
          </div>
        </Col>

        <hr className="my-4" />
        <h3 className="form-label">Información de Residencia</h3>

        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="paisInput" className="form-label">País</Label>
            <select id="paisInput" className="form-select mb-3"
              value={selectedPais}
              onChange={(e) => setSelectedPais(e.target.value)}>
              <option value="">Seleccione</option>
              {paises.map((p) => (
                <option key={p.codigo} value={String(p.codigo)}>{p.nombre}</option>
              ))}
            </select>
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="departamentoInput" className="form-label">Departamento</Label>
            <select id="departamentoInput" className="form-select mb-3"
              value={selectedDepartamento}
              onChange={(e) => setSelectedDepartamento(e.target.value)}
              disabled={!selectedPais}>
              <option value="">{selectedPais ? "Seleccione" : "Seleccione un país primero"}</option>
              {filteredDepartamentos.map((d) => (
                <option key={d.codigo} value={String(d.codigo)}>{d.nombre}</option>
              ))}
            </select>
          </div>
        </Col>
        <Col lg={4}>
          <div className="mb-3">
            <Label htmlFor="municipioInput" className="form-label">Municipio</Label>
            <select id="municipioInput" className="form-select mb-3"
              value={selectedMunicipio}
              onChange={(e) => setSelectedMunicipio(e.target.value)}
              disabled={!selectedDepartamento}>
              <option value="">{selectedDepartamento ? "Seleccione" : "Seleccione un departamento primero"}</option>
              {filteredMunicipios.map((m) => (
                <option key={m.codigo} value={String(m.codigo)}>{m.nombre}</option>
              ))}
            </select>
          </div>
        </Col>

        <Col lg={12}>
          <div className="mb-3 pb-2">
            <Label htmlFor="direccionFormControlTextarea" className="form-label">Dirección</Label>
            <textarea className="form-control" id="direccionFormControlTextarea" rows="3"
              defaultValue={datosPersonales?.empleado?.direccion || ""} />
          </div>
        </Col>

        {mostrarBotonActualizar && (
          <Col lg={12}>
            <div className="hstack gap-2 justify-content-end">
              <button type="button" className="btn btn-primary" onClick={onActualizar}>
                Actualizar
              </button>
              <button type="button" className="btn btn-soft-danger">Cancelar</button>
            </div>
          </Col>
        )}
      </Row>
    </Form>
  );
};

export default TabDatosPersonales;