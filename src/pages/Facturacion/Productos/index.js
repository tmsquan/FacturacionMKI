import React, { useEffect, useMemo, useState } from "react";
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
} from "reactstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import FormProducto from "./FormProducto";
import {
  getProductos,
  createProducto,
  updateProducto,
  toggleProducto,
} from "../../../slices/thunks";
import { TIPOS_ITEM, UNIDADES_MEDIDA } from "../../../helpers/catalogosDTE";

const labelTipo = (v) => TIPOS_ITEM.find((t) => t.value === v)?.label || v;
const labelUni = (v) => UNIDADES_MEDIDA.find((u) => u.value === v)?.label || v;

const Productos = () => {
  document.title = "Productos | Sigismund DTE";
  const dispatch = useDispatch();
  const { productos, loading } = useSelector((s) => s.Productos);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  useEffect(() => {
    dispatch(getProductos());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (!t) return productos;
    return productos.filter(
      (p) =>
        (p.descripcion || "").toLowerCase().includes(t) ||
        (p.codigo || "").toLowerCase().includes(t)
    );
  }, [productos, search]);

  const openCreate = () => {
    setEditRow(null);
    setModal(true);
  };

  const openEdit = (row) => {
    setEditRow(row);
    setModal(true);
  };

  const toggleModal = () => setModal(false);

  const onSubmitForm = async (data) => {
    try {
      if (editRow) {
        await dispatch(updateProducto({ ...data, id: editRow.id })).unwrap();
        toast.success("Producto actualizado");
      } else {
        await dispatch(createProducto(data)).unwrap();
        toast.success("Producto creado");
      }
      setModal(false);
    } catch (e) {
      toast.error(String(e || "Error"));
    }
  };

  const onToggle = (row) => {
    const accion = row.activo ? "desactivar" : "activar";
    Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} producto?`,
      text: row.descripcion,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#405189",
      cancelButtonColor: "#f06548",
      confirmButtonText: "Sí",
      cancelButtonText: "No",
    }).then((r) => {
      if (r.isConfirmed) {
        dispatch(toggleProducto(row.id))
          .unwrap()
          .then(() =>
            toast.success(
              `Producto ${accion === "activar" ? "activado" : "desactivado"}`
            )
          )
          .catch((e) => toast.error(String(e)));
      }
    });
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Productos" pageTitle="Facturación electrónica" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <h5 className="card-title mb-0">Catálogo de productos y servicios</h5>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <div className="search-box me-2">
                      <Input
                        type="search"
                        className="form-control"
                        placeholder="Buscar..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <Button color="success" onClick={openCreate}>
                      <i className="ri-add-line align-middle me-1" />
                      Nuevo producto
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Código</th>
                          <th>Descripción</th>
                          <th>Precio</th>
                          <th>Tipo ítem</th>
                          <th>Unidad</th>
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
                          filtered.map((p) => (
                            <tr key={p.id}>
                              <td>{p.codigo}</td>
                              <td>{p.descripcion}</td>
                              <td>${Number(p.precio).toFixed(2)}</td>
                              <td>{labelTipo(p.tipoItem)}</td>
                              <td>{labelUni(p.uniMedida)}</td>
                              <td>
                                <Badge color={p.activo ? "success" : "danger"}>
                                  {p.activo ? "Activo" : "Inactivo"}
                                </Badge>
                              </td>
                              <td className="text-end">
                                <Button
                                  color="soft-primary"
                                  size="sm"
                                  className="btn-icon me-1"
                                  onClick={() => openEdit(p)}
                                >
                                  <i className="ri-pencil-line" />
                                </Button>
                                <Button
                                  color={p.activo ? "soft-warning" : "soft-success"}
                                  size="sm"
                                  className="btn-icon"
                                  onClick={() => onToggle(p)}
                                >
                                  <i
                                    className={
                                      p.activo
                                        ? "ri-toggle-fill"
                                        : "ri-toggle-line"
                                    }
                                  />
                                </Button>
                              </td>
                            </tr>
                          ))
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
      <FormProducto
        isOpen={modal}
        toggle={toggleModal}
        onSubmit={onSubmitForm}
        initial={editRow}
        isEdit={!!editRow}
      />
    </React.Fragment>
  );
};

export default Productos;
