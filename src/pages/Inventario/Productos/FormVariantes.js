import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Table,
  Row,
  Col,
  Label,
  Input,
  Badge,
  FormFeedback,
} from "reactstrap";
import { toast } from "react-toastify";
import { TALLAS, COLORES } from "../../../helpers/catalogosInventario";
import { updateProductoVariantes } from "../../../slices/thunks";
import { useSelector } from "react-redux";

function abbrColor(color) {
  const s = (color || "").toUpperCase().replace(/\s+/g, "");
  return s.slice(0, 3).padEnd(3, "X");
}

function stockTotalVariante(stockRows, productoId, varianteId) {
  return stockRows
    .filter(
      (r) =>
        r.productoId === productoId &&
        (r.varianteId ?? null) === (varianteId ?? null)
    )
    .reduce((a, r) => a + (r.cantidad || 0), 0);
}

const FormVariantes = ({ isOpen, toggle, producto }) => {
  const dispatch = useDispatch();
  const stockRows = useSelector((s) => s.InventarioStock.stock);
  const [variantes, setVariantes] = useState([]);
  const [talla, setTalla] = useState("M");
  const [color, setColor] = useState("Negro");
  const [dupError, setDupError] = useState("");

  useEffect(() => {
    if (producto) setVariantes([...(producto.variantes || [])]);
    setDupError("");
  }, [producto, isOpen]);

  const codigo = producto?.codigo || "SKU";

  const saveAll = async () => {
    try {
      await dispatch(
        updateProductoVariantes({
          productoId: producto.id,
          variantes,
        })
      ).unwrap();
      toast.success("Variantes guardadas");
      toggle();
    } catch (e) {
      toast.error(String(e));
    }
  };

  const addVariante = () => {
    setDupError("");
    const exists = variantes.some(
      (v) => v.talla === talla && v.color === color
    );
    if (exists) {
      setDupError("Ya existe esa combinación talla + color");
      return;
    }
    const nextId = Math.max(0, ...variantes.map((v) => v.id), 0) + 1;
    const sku = `${codigo}-${talla}-${abbrColor(color)}`;
    setVariantes((v) => [
      ...v,
      {
        id: nextId,
        productoId: producto.id,
        talla,
        color,
        sku,
        activo: true,
      },
    ]);
  };

  const toggleActivo = (id) => {
    setVariantes((list) =>
      list.map((v) => (v.id === id ? { ...v, activo: !v.activo } : v))
    );
  };

  const rows = useMemo(() => {
    if (!producto) return [];
    return variantes.map((v) => ({
      ...v,
      stockTotal: stockTotalVariante(stockRows, producto.id, v.id),
    }));
  }, [variantes, stockRows, producto]);

  if (!producto) return null;

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg" centered scrollable>
      <ModalHeader toggle={toggle}>
        Variantes — {producto.descripcion}
      </ModalHeader>
      <ModalBody>
        <Row className="g-2 mb-3 align-items-end">
          <Col sm={3}>
            <Label className="form-label">Talla</Label>
            <Input
              type="select"
              value={talla}
              onChange={(e) => setTalla(e.target.value)}
            >
              {TALLAS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Input>
          </Col>
          <Col sm={4}>
            <Label className="form-label">Color</Label>
            <Input
              type="select"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            >
              {COLORES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Input>
          </Col>
          <Col sm="auto">
            <Button color="success" onClick={addVariante}>
              <i className="ri-add-line me-1" />
              Agregar variante
            </Button>
          </Col>
        </Row>
        {dupError ? (
          <p className="text-danger small mb-2">
            <FormFeedback className="d-block">{dupError}</FormFeedback>
          </p>
        ) : null}
        <p className="text-muted small">
          SKU automático: <code>{`{código}-{talla}-{3 letras color}`}</code>
        </p>
        <div className="table-responsive">
          <Table size="sm" className="align-middle">
            <thead className="table-light">
              <tr>
                <th>SKU</th>
                <th>Talla</th>
                <th>Color</th>
                <th>Stock total</th>
                <th>Activo</th>
              </tr>
            </thead>
            <tbody>
              {!rows.length ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted">
                    Sin variantes
                  </td>
                </tr>
              ) : (
                rows.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <code>{v.sku}</code>
                    </td>
                    <td>{v.talla}</td>
                    <td>{v.color}</td>
                    <td>{v.stockTotal}</td>
                    <td>
                      <Badge
                        color={v.activo ? "success" : "secondary"}
                        role="button"
                        onClick={() => toggleActivo(v.id)}
                        title="Clic para cambiar"
                      >
                        {v.activo ? "Sí" : "No"}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button color="light" onClick={toggle}>
          Cerrar
        </Button>
        <Button color="primary" onClick={saveAll}>
          Guardar cambios
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default FormVariantes;
