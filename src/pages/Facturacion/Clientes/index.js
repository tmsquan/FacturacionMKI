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
import FormCliente from "./FormCliente";
import {
  getClientes,
  createCliente,
  updateCliente,
  toggleCliente,
} from "../../../slices/thunks";
import { TIPOS_DOCUMENTO } from "../../../helpers/catalogosDTE";

const labelTipoDoc = (v) =>
  TIPOS_DOCUMENTO.find((t) => t.value === v)?.label || v;

const Clientes = () => {
  document.title = "Clientes | Sigismund DTE";
  const dispatch = useDispatch();
  const { clientes, loading } = useSelector((s) => s.Clientes);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  useEffect(() => {
    dispatch(getClientes());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (!t) return clientes;
    return clientes.filter(
      (c) =>
        (c.nombre || "").toLowerCase().includes(t) ||
        (c.numDocumento || "").toLowerCase().includes(t)
    );
  }, [clientes, search]);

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
        await dispatch(updateCliente({ ...data, id: editRow.id })).unwrap();
        toast.success("Cliente actualizado");
      } else {
        await dispatch(createCliente(data)).unwrap();
        toast.success("Cliente creado");
      }
      setModal(false);
    } catch (e) {
      toast.error(String(e || "Error"));
    }
  };

  const onToggle = (row) => {
    const accion = row.activo ? "desactivar" : "activar";
    Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} cliente?`,
      text: row.nombre,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#405189",
      cancelButtonColor: "#f06548",
      confirmButtonText: "Sí",
      cancelButtonText: "No",
    }).then((r) => {
      if (r.isConfirmed) {
        dispatch(toggleCliente(row.id))
          .unwrap()
          .then(() => toast.success(`Cliente ${accion === "activar" ? "activado" : "desactivado"}`))
          .catch((e) => toast.error(String(e)));
      }
    });
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Clientes" pageTitle="Facturación electrónica" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <h5 className="card-title mb-0">Catálogo de clientes</h5>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <div className="search-box me-2">
                      <Input
                        type="search"
                        className="form-control"
                        placeholder="Buscar por nombre o documento..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <Button color="success" onClick={openCreate}>
                      <i className="ri-add-line align-middle me-1" />
                      Nuevo cliente
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Tipo doc.</th>
                          <th>N° documento</th>
                          <th>NRC</th>
                          <th>Nombre</th>
                          <th>Teléfono</th>
                          <th>Correo</th>
                          <th>Estado</th>
                          <th className="text-end">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading && filtered.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center py-4">
                              Cargando...
                            </td>
                          </tr>
                        ) : filtered.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center text-muted py-4">
                              Sin resultados
                            </td>
                          </tr>
                        ) : (
                          filtered.map((c) => (
                            <tr key={c.id}>
                              <td>{labelTipoDoc(c.tipoDocumento)}</td>
                              <td>{c.numDocumento}</td>
                              <td>{c.nrc || "—"}</td>
                              <td>{c.nombre}</td>
                              <td>{c.telefono}</td>
                              <td>{c.correo}</td>
                              <td>
                                <Badge color={c.activo ? "success" : "danger"}>
                                  {c.activo ? "Activo" : "Inactivo"}
                                </Badge>
                              </td>
                              <td className="text-end">
                                <Button
                                  color="soft-primary"
                                  size="sm"
                                  className="btn-icon me-1"
                                  onClick={() => openEdit(c)}
                                >
                                  <i className="ri-pencil-line" />
                                </Button>
                                <Button
                                  color={c.activo ? "soft-warning" : "soft-success"}
                                  size="sm"
                                  className="btn-icon"
                                  onClick={() => onToggle(c)}
                                >
                                  <i
                                    className={
                                      c.activo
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
      <FormCliente
        isOpen={modal}
        toggle={toggleModal}
        onSubmit={onSubmitForm}
        initial={editRow}
        isEdit={!!editRow}
      />
    </React.Fragment>
  );
};

export default Clientes;
