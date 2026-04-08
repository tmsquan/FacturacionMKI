import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Card, CardBody, CardHeader, Col, Container,
  Input, Row, Modal, ModalHeader, ModalBody, ModalFooter,
  Button, Label, Form, FormFeedback,
} from "reactstrap";
import BreadCrumb from "../../../../Components/Common/BreadCrumb";
import Swal from "sweetalert2";
import {
  fetchJobCategories,
  createUnidad,
  updateUnidad,
  deleteUnidad,
} from "./jobCategoriesData";

const EMPTY_FORM = {
  uniCodreg:      0,
  uniCodigo:      0,
  uniNombre:      "",
  uniCodUniPadre: 0,
  uniCodCuc:      "",
  uniPrefix:      "",
};

const Index = () => {
  document.title = "Catálogo de Unidades | PandaDev";

  const [categories, setCategories]       = useState([]);
  const [filtered, setFiltered]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [searchTerm, setSearchTerm]       = useState("");

  // Modal
  const [modal, setModal]                 = useState(false);
  const [isEdit, setIsEdit]               = useState(false);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [errors, setErrors]               = useState({});
  const [saving, setSaving]               = useState(false);

  const navigate = useNavigate();

  // ── Navegar al grid filtrando por unidad ──────────────────────
  const irAlGrid = (item) => {
    navigate("/expedientepersonal", {
      state: { uniCodigo: item.uniCodigo, uniNombre: item.lable },
    });
  };

  // ── Carga ────────────────────────────────────────────────────
  const cargar = async () => {
    setLoading(true);
    try {
      const data = await fetchJobCategories();
      setCategories(data);
      setFiltered(data);
    } catch (err) {
      console.error("Error cargando unidades:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  // ── Búsqueda ─────────────────────────────────────────────────
  useEffect(() => {
    if (!searchTerm.trim()) { setFiltered(categories); return; }
    const term = searchTerm.toLowerCase();
    setFiltered(categories.filter((c) => c.lable.toLowerCase().includes(term)));
  }, [searchTerm, categories]);

  // ── Modal helpers ─────────────────────────────────────────────
  const toggleModal = () => { setModal((p) => !p); setErrors({}); };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setIsEdit(false);
    setModal(true);
  };

  const openEdit = (item) => {
    setForm({
      uniCodreg:      item.uniCodreg,
      uniCodigo:      item.uniCodigo,
      uniNombre:      item.uniNombre,
      uniCodUniPadre: item.uniCodUniPadre ?? 0,
      uniCodCuc:      item.uniCodCuc ?? "",
      uniPrefix:      item.uniPrefix ?? "",
    });
    setIsEdit(true);
    setModal(true);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((p) => ({ ...p, [id]: value }));
    setErrors((p) => ({ ...p, [id]: "" }));
  };

  // ── Validación ────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.uniNombre.trim())     e.uniNombre  = "El nombre es requerido";
    if (!form.uniCodreg || form.uniCodreg <= 0) e.uniCodreg = "El código de región es requerido";
    if (!isEdit && (!form.uniCodigo || form.uniCodigo <= 0)) e.uniCodigo = "El código es requerido";
    return e;
  };

  // ── Guardar ───────────────────────────────────────────────────
  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    setSaving(true);
    try {
      const payload = {
        uniCodreg:      parseInt(form.uniCodreg),
        uniCodigo:      parseInt(form.uniCodigo),
        uniNombre:      form.uniNombre.trim(),
        uniCodUniPadre: parseInt(form.uniCodUniPadre) || 0,
        uniCodCuc:      form.uniCodCuc !== "" ? parseInt(form.uniCodCuc) : null,
        uniPrefix:      form.uniPrefix || null,
      };

      if (isEdit) {
        await updateUnidad(payload.uniCodreg, payload.uniCodigo, payload);
      } else {
        await createUnidad(payload);
      }

      toggleModal();
      await cargar();
      Swal.fire({ icon: "success", title: isEdit ? "Unidad actualizada" : "Unidad creada",
        toast: true, position: "top-end", showConfirmButton: false, timer: 2500 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: err || "Ocurrió un error al guardar" });
    } finally {
      setSaving(false);
    }
  };

  // ── Eliminar ──────────────────────────────────────────────────
  const handleDelete = (item) => {
    Swal.fire({
      title: `¿Eliminar "${item.lable}"?`,
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#d33",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        await deleteUnidad(item.uniCodreg, item.uniCodigo);
        await cargar();
        Swal.fire({ icon: "success", title: "Unidad eliminada",
          toast: true, position: "top-end", showConfirmButton: false, timer: 2500 });
      } catch (err) {
        Swal.fire({ icon: "error", title: "Error al eliminar", text: err || "Ocurrió un error" });
      }
    });
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Catálogo de Unidades" pageTitle="Talento Humano" />

          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader>
                  <Row className="justify-content-between gy-3 align-items-center">
                    <Col lg={4}>
                      <div className="search-box">
                        <Input
                          type="text"
                          className="form-control search"
                          placeholder="Buscar unidad..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <i className="ri-search-line search-icon"></i>
                      </div>
                    </Col>
                    <Col className="col-lg-auto">
                      <button className="btn btn-primary" onClick={openCreate}>
                        <i className="ri-add-fill me-1 align-bottom"></i> Nueva Unidad
                      </button>
                    </Col>
                  </Row>
                </CardHeader>
              </Card>
            </Col>
          </Row>

          {/* ── Loading ── */}
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          )}

          {/* ── Sin resultados ── */}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-5 text-muted">
              <i className="ri-inbox-line fs-1 d-block mb-2"></i>
              No se encontraron unidades.
            </div>
          )}

          {/* ── Grid ── */}
          {!loading && filtered.length > 0 && (
            <Row className="row-cols-xxl-5 row-cols-lg-3 row-cols-md-2 row-cols-1">
              {filtered.map((item, idx) => (
                <Col key={item.id}>
                  <Card>
                    <CardBody className="text-center py-4">
                      <lord-icon
                        src={item.icon}
                        trigger="hover"
                        colors="primary:#405189"
                        target="div"
                        style={{ width: "50px", height: "50px", cursor: "pointer" }}
                        onClick={() => irAlGrid(item)}
                      ></lord-icon>

                      <h5 className="mt-4 mb-1">{item.lable}</h5>
                      <p className="text-muted mb-3">{item.position}</p>

                      {/* Acciones */}
                      <div className="d-flex justify-content-center gap-2">
                        <button
                          className="btn btn-sm btn-soft-primary"
                          onClick={() => openEdit(item)}
                          title="Editar"
                        >
                          <i className="ri-pencil-line"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-soft-danger"
                          onClick={() => handleDelete(item)}
                          title="Eliminar"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </div>

      {/* ── Modal Crear / Editar ── */}
      <Modal isOpen={modal} toggle={toggleModal} centered size="md">
        <ModalHeader toggle={toggleModal} className="bg-light p-3">
          {isEdit ? "Editar Unidad" : "Nueva Unidad"}
        </ModalHeader>
        <Form>
          <ModalBody>
            <Row className="g-3">

              <Col md={6}>
                <Label htmlFor="uniCodreg" className="form-label">Código de Región <span className="text-danger">*</span></Label>
                <Input id="uniCodreg" type="number" value={form.uniCodreg}
                  onChange={handleChange} disabled={isEdit}
                  invalid={!!errors.uniCodreg} />
                <FormFeedback>{errors.uniCodreg}</FormFeedback>
              </Col>

              <Col md={6}>
                <Label htmlFor="uniCodigo" className="form-label">Código <span className="text-danger">*</span></Label>
                <Input id="uniCodigo" type="number" value={form.uniCodigo}
                  onChange={handleChange} disabled={isEdit}
                  invalid={!!errors.uniCodigo} />
                <FormFeedback>{errors.uniCodigo}</FormFeedback>
              </Col>

              <Col md={12}>
                <Label htmlFor="uniNombre" className="form-label">Nombre <span className="text-danger">*</span></Label>
                <Input id="uniNombre" type="text" value={form.uniNombre}
                  onChange={handleChange} placeholder="Nombre de la unidad"
                  invalid={!!errors.uniNombre} />
                <FormFeedback>{errors.uniNombre}</FormFeedback>
              </Col>

              <Col md={6}>
                <Label htmlFor="uniCodUniPadre" className="form-label">Unidad Padre</Label>
                <Input id="uniCodUniPadre" type="number" value={form.uniCodUniPadre}
                  onChange={handleChange} placeholder="0" />
              </Col>

              <Col md={6}>
                <Label htmlFor="uniCodCuc" className="form-label">Código CUC</Label>
                <Input id="uniCodCuc" type="number" value={form.uniCodCuc}
                  onChange={handleChange} placeholder="Opcional" />
              </Col>

              <Col md={6}>
                <Label htmlFor="uniPrefix" className="form-label">Prefijo</Label>
                <Input id="uniPrefix" type="text" value={form.uniPrefix}
                  onChange={handleChange} placeholder="Ej: ADM"
                  maxLength={6} />
              </Col>

            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="light" onClick={toggleModal} disabled={saving}>Cancelar</Button>
            <Button color="primary" onClick={handleSave} disabled={saving}>
              {saving
                ? <><span className="spinner-border spinner-border-sm me-1"></span>Guardando...</>
                : <><i className="ri-save-line me-1"></i>{isEdit ? "Actualizar" : "Guardar"}</>
              }
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </React.Fragment>
  );
};

export default Index;