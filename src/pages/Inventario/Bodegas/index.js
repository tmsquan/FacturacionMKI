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
import FormBodega from "./FormBodega";
import {
  getBodegas,
  createBodega,
  updateBodega,
  toggleBodega,
} from "../../../slices/thunks";

const BodegasInventario = () => {
  document.title = "Bodegas | Inventario";
  const dispatch = useDispatch();
  const { bodegas, loading } = useSelector((s) => s.Bodegas);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState(null);

  useEffect(() => {
    dispatch(getBodegas());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return bodegas;
    return bodegas.filter(
      (b) =>
        (b.nombre || "").toLowerCase().includes(t) ||
        (b.ubicacion || "").toLowerCase().includes(t)
    );
  }, [bodegas, q]);

  const onSubmit = async (data) => {
    try {
      if (edit) {
        await dispatch(updateBodega({ ...data, id: edit.id })).unwrap();
        toast.success("Bodega actualizada");
      } else {
        await dispatch(createBodega(data)).unwrap();
        toast.success("Bodega creada");
      }
      setModal(false);
    } catch (e) {
      toast.error(String(e));
    }
  };

  const onToggle = (b) => {
    const v = b.activo ? "desactivar" : "activar";
    Swal.fire({
      title: `¿${v} esta bodega?`,
      text: b.nombre,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#405189",
      cancelButtonColor: "#f06548",
    }).then((r) => {
      if (r.isConfirmed) {
        dispatch(toggleBodega(b.id))
          .unwrap()
          .then(() => toast.success("Listo"))
          .catch((e) => toast.error(String(e)));
      }
    });
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Bodegas" pageTitle="Inventario" />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <h5 className="card-title mb-0">Bodegas</h5>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <div className="search-box">
                      <Input
                        type="search"
                        placeholder="Buscar..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                      />
                    </div>
                    <Button
                      color="success"
                      onClick={() => {
                        setEdit(null);
                        setModal(true);
                      }}
                    >
                      <i className="ri-add-line me-1" />
                      Nueva bodega
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="table-responsive">
                    <Table className="align-middle table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Nombre</th>
                          <th>Ubicación</th>
                          <th>Estado</th>
                          <th className="text-end">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading && !filtered.length ? (
                          <tr>
                            <td colSpan={4} className="text-center py-4">
                              Cargando...
                            </td>
                          </tr>
                        ) : !filtered.length ? (
                          <tr>
                            <td colSpan={4} className="text-center text-muted">
                              Sin datos
                            </td>
                          </tr>
                        ) : (
                          filtered.map((b) => (
                            <tr key={b.id}>
                              <td>{b.nombre}</td>
                              <td>{b.ubicacion}</td>
                              <td>
                                <Badge color={b.activo ? "success" : "danger"}>
                                  {b.activo ? "Activa" : "Inactiva"}
                                </Badge>
                              </td>
                              <td className="text-end">
                                <Button
                                  color="soft-primary"
                                  size="sm"
                                  className="btn-icon me-1"
                                  onClick={() => {
                                    setEdit(b);
                                    setModal(true);
                                  }}
                                >
                                  <i className="ri-pencil-line" />
                                </Button>
                                <Button
                                  color={
                                    b.activo ? "soft-warning" : "soft-success"
                                  }
                                  size="sm"
                                  className="btn-icon"
                                  onClick={() => onToggle(b)}
                                >
                                  <i
                                    className={
                                      b.activo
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
      <FormBodega
        isOpen={modal}
        toggle={() => setModal(false)}
        onSubmit={onSubmit}
        initial={edit}
        isEdit={!!edit}
      />
    </React.Fragment>
  );
};

export default BodegasInventario;
