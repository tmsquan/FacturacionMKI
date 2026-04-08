import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Label,
  Input,
  FormFeedback,
  Row,
  Col,
  FormGroup,
} from "reactstrap";
import {
  TIPOS_DOCUMENTO,
  DEPARTAMENTOS,
  MUNICIPIOS,
} from "../../../helpers/catalogosDTE";

const empty = {
  tipoDocumento: "36",
  numDocumento: "",
  nrc: "",
  nombre: "",
  nombreComercial: "",
  codActividad: "",
  descActividad: "",
  departamento: "06",
  municipio: "20",
  complemento: "",
  telefono: "",
  correo: "",
  activo: true,
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarDocumento(tipo, num) {
  const s = (num || "").trim();
  if (!s) return "El número de documento es requerido";
  if (tipo === "36" && s.replace(/-/g, "").length < 12)
    return "NIT: verifique el formato (14 caracteres típicos)";
  if (tipo === "13" && s.length < 8) return "DUI: formato incompleto";
  return "";
}

const FormCliente = ({ isOpen, toggle, onSubmit, initial, isEdit }) => {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial) {
      setForm({ ...empty, ...initial });
    } else {
      setForm(empty);
    }
    setErrors({});
  }, [initial, isOpen]);

  const municipiosOpts = useMemo(
    () => MUNICIPIOS[form.departamento] || [],
    [form.departamento]
  );

  useEffect(() => {
    if (!municipiosOpts.find((m) => m.value === form.municipio)) {
      setForm((p) => ({
        ...p,
        municipio: municipiosOpts[0]?.value || "",
      }));
    }
  }, [form.departamento, municipiosOpts, form.municipio]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({
      ...p,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!(form.nombre || "").trim()) e.nombre = "Requerido";
    const docErr = validarDocumento(form.tipoDocumento, form.numDocumento);
    if (docErr) e.numDocumento = docErr;
    if ((form.codActividad || "").length > 0 && (form.codActividad || "").length !== 4)
      e.codActividad = "Debe tener 4 dígitos";
    if ((form.correo || "").trim() && !emailRe.test(form.correo.trim()))
      e.correo = "Correo no válido";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSubmit({
      ...form,
      nrc: (form.nrc || "").trim() || null,
      nombreComercial: (form.nombreComercial || "").trim() || null,
    });
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered size="lg">
      <ModalHeader toggle={toggle}>
        {isEdit ? "Editar cliente" : "Nuevo cliente"}
      </ModalHeader>
      <ModalBody>
        <Row className="g-3">
          <Col md={4}>
            <Label className="form-label">Tipo de documento</Label>
            <Input
              type="select"
              name="tipoDocumento"
              value={form.tipoDocumento}
              onChange={handleChange}
            >
              {TIPOS_DOCUMENTO.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Input>
          </Col>
          <Col md={8}>
            <Label className="form-label">N° documento</Label>
            <Input
              name="numDocumento"
              value={form.numDocumento}
              onChange={handleChange}
              invalid={!!errors.numDocumento}
            />
            <FormFeedback>{errors.numDocumento}</FormFeedback>
          </Col>
          <Col md={6}>
            <Label className="form-label">NRC (opcional)</Label>
            <Input name="nrc" value={form.nrc || ""} onChange={handleChange} />
          </Col>
          <Col md={6}>
            <Label className="form-label">Nombre / razón social</Label>
            <Input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              invalid={!!errors.nombre}
            />
            <FormFeedback>{errors.nombre}</FormFeedback>
          </Col>
          <Col md={12}>
            <Label className="form-label">Nombre comercial (opcional)</Label>
            <Input
              name="nombreComercial"
              value={form.nombreComercial || ""}
              onChange={handleChange}
            />
          </Col>
          <Col md={4}>
            <Label className="form-label">Código actividad (4 dígitos)</Label>
            <Input
              name="codActividad"
              value={form.codActividad}
              onChange={handleChange}
              maxLength={4}
              invalid={!!errors.codActividad}
            />
            <FormFeedback>{errors.codActividad}</FormFeedback>
          </Col>
          <Col md={8}>
            <Label className="form-label">Descripción actividad</Label>
            <Input
              name="descActividad"
              value={form.descActividad}
              onChange={handleChange}
            />
          </Col>
          <Col md={6}>
            <Label className="form-label">Departamento</Label>
            <Input
              type="select"
              name="departamento"
              value={form.departamento}
              onChange={handleChange}
            >
              {DEPARTAMENTOS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Input>
          </Col>
          <Col md={6}>
            <Label className="form-label">Municipio</Label>
            <Input
              type="select"
              name="municipio"
              value={form.municipio}
              onChange={handleChange}
            >
              {municipiosOpts.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </Input>
          </Col>
          <Col md={12}>
            <Label className="form-label">Complemento / dirección</Label>
            <Input
              type="textarea"
              name="complemento"
              rows={2}
              value={form.complemento}
              onChange={handleChange}
            />
          </Col>
          <Col md={6}>
            <Label className="form-label">Teléfono</Label>
            <Input name="telefono" value={form.telefono} onChange={handleChange} />
          </Col>
          <Col md={6}>
            <Label className="form-label">Correo electrónico</Label>
            <Input
              type="email"
              name="correo"
              value={form.correo}
              onChange={handleChange}
              invalid={!!errors.correo}
            />
            <FormFeedback>{errors.correo}</FormFeedback>
          </Col>
          <Col md={12}>
            <FormGroup check className="mt-2">
              <Input
                type="checkbox"
                name="activo"
                id="cli-activo"
                checked={!!form.activo}
                onChange={handleChange}
              />
              <Label check htmlFor="cli-activo">
                Activo
              </Label>
            </FormGroup>
          </Col>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="light" onClick={toggle}>
          Cancelar
        </Button>
        <Button color="primary" onClick={handleSave}>
          Guardar
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default FormCliente;
