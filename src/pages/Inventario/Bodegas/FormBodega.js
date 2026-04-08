import React, { useEffect, useState } from "react";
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

const empty = { nombre: "", ubicacion: "", activo: true };

const FormBodega = ({ isOpen, toggle, onSubmit, initial, isEdit }) => {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial) setForm({ ...empty, ...initial });
    else setForm(empty);
    setErrors({});
  }, [initial, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({
      ...p,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };

  const save = () => {
    const e = {};
    if (!(form.nombre || "").trim()) e.nombre = "Requerido";
    setErrors(e);
    if (Object.keys(e).length) return;
    onSubmit({
      nombre: form.nombre.trim(),
      ubicacion: (form.ubicacion || "").trim(),
      activo: !!form.activo,
    });
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>
        {isEdit ? "Editar bodega" : "Nueva bodega"}
      </ModalHeader>
      <ModalBody>
        <Row className="g-3">
          <Col md={12}>
            <Label className="form-label">Nombre</Label>
            <Input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              invalid={!!errors.nombre}
            />
            <FormFeedback>{errors.nombre}</FormFeedback>
          </Col>
          <Col md={12}>
            <Label className="form-label">Ubicación</Label>
            <Input
              name="ubicacion"
              value={form.ubicacion}
              onChange={handleChange}
            />
          </Col>
          <Col md={12}>
            <FormGroup check>
              <Input
                type="checkbox"
                name="activo"
                id="bod-activo"
                checked={!!form.activo}
                onChange={handleChange}
              />
              <Label check htmlFor="bod-activo">
                Activa
              </Label>
            </FormGroup>
          </Col>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="light" onClick={toggle}>
          Cancelar
        </Button>
        <Button color="primary" onClick={save}>
          Guardar
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default FormBodega;
