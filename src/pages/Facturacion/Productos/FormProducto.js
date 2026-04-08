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
import { TIPOS_ITEM, UNIDADES_MEDIDA } from "../../../helpers/catalogosDTE";

const empty = {
  codigo: "",
  descripcion: "",
  precio: "",
  tipoItem: 2,
  uniMedida: 99,
  activo: true,
};

const FormProducto = ({ isOpen, toggle, onSubmit, initial, isEdit }) => {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial) {
      setForm({
        ...empty,
        ...initial,
        precio: String(initial.precio ?? ""),
      });
    } else {
      setForm(empty);
    }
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

  const validate = () => {
    const e = {};
    if (!(form.descripcion || "").trim()) e.descripcion = "Requerido";
    const precio = Number(form.precio);
    if (!Number.isFinite(precio) || precio < 0) e.precio = "Precio numérico válido";
    if (!(form.codigo || "").trim()) e.codigo = "Código requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSubmit({
      codigo: form.codigo.trim(),
      descripcion: form.descripcion.trim(),
      precio: Math.round(Number(form.precio) * 100) / 100,
      tipoItem: Number(form.tipoItem),
      uniMedida: Number(form.uniMedida),
      activo: !!form.activo,
    });
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>
        {isEdit ? "Editar producto" : "Nuevo producto"}
      </ModalHeader>
      <ModalBody>
        <Row className="g-3">
          <Col md={6}>
            <Label className="form-label">Código interno</Label>
            <Input
              name="codigo"
              value={form.codigo}
              onChange={handleChange}
              invalid={!!errors.codigo}
            />
            <FormFeedback>{errors.codigo}</FormFeedback>
          </Col>
          <Col md={6}>
            <Label className="form-label">Precio unitario</Label>
            <Input
              type="number"
              step="0.01"
              name="precio"
              value={form.precio}
              onChange={handleChange}
              invalid={!!errors.precio}
            />
            <FormFeedback>{errors.precio}</FormFeedback>
          </Col>
          <Col md={12}>
            <Label className="form-label">Descripción</Label>
            <Input
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              invalid={!!errors.descripcion}
            />
            <FormFeedback>{errors.descripcion}</FormFeedback>
          </Col>
          <Col md={6}>
            <Label className="form-label">Tipo de ítem</Label>
            <Input
              type="select"
              name="tipoItem"
              value={form.tipoItem}
              onChange={handleChange}
            >
              {TIPOS_ITEM.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Input>
          </Col>
          <Col md={6}>
            <Label className="form-label">Unidad de medida</Label>
            <Input
              type="select"
              name="uniMedida"
              value={form.uniMedida}
              onChange={handleChange}
            >
              {UNIDADES_MEDIDA.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </Input>
          </Col>
          <Col md={12}>
            <FormGroup check>
              <Input
                type="checkbox"
                name="activo"
                id="prod-activo"
                checked={!!form.activo}
                onChange={handleChange}
              />
              <Label check htmlFor="prod-activo">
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

export default FormProducto;
