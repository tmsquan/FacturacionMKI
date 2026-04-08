import React, { useEffect, useState, useMemo } from "react";
import {
  Card, CardBody, CardHeader, Col, Container, Row,
  TabContent, TabPane,
} from "reactstrap";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

import { useProfile } from "../../../../Components/Hooks/UserHooks";
import { getDatosPersonales } from "../../../../helpers/backend_helper";
import { LS_KEYS, getLS } from "../../../../utils/localStorage";

import { crearDiploma } from "../../../../slices/diplomas/thunk";
import { clearMessages } from "../../../../slices/diplomas/reducer";
import { subirFoto, obtenerFotoPerfil } from "../../../../slices/archivos/thunk";
import { limpiarMensajes, limpiarFotoPerfil } from "../../../../slices/archivos/reducer";
import { actualizarDatosPersonales } from "../../../../slices/auth/login/thunk";

// Subcomponentes
import ProfileSidebar      from "./ProfileSidebar";
import ProfileTabs         from "./ProfileTabs";
import TabDatosPersonales  from "./TabDatosPersonales";
import TabDatosLaborales   from "./TabDatosLaborales";
import TabAtestados        from "./TabAtestados";

// Helper ISO
const toISO = (val) => {
  if (val == null || val === "") return null;
  if (val instanceof Date) return isNaN(val) ? null : val.toISOString();
  if (typeof val === "string") {
    let s = val.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T00:00";
    if (s.includes(" ")) s = s.replace(" ", "T");
    const d = new Date(s);
    return isNaN(d) ? null : d.toISOString();
  }
  if (Array.isArray(val) && val.length > 0) {
    for (const v of val) { const r = toISO(v); if (r) return r; }
    return null;
  }
  return null;
};

const Settings = () => {
  document.title = "Portal Colaborador PandaDev";

  const dispatch = useDispatch();
  const { userProfile: user }            = useProfile() ?? {};
  const { loading, error, success, message } = useSelector((s) => s.Diplomas ?? {});
  const { fotoPerfil, loadingFoto, errorFoto } = useSelector((s) => s.Archivos ?? {});

  // ── Tabs ────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("1");

  // ── Datos del empleado ──────────────────────────────────────
  const [datosPersonales, setDatosPersonales]     = useState(null);
  const [diplomasxpersona, setDiplomasxpersona]   = useState([]);
  const [mostrarBotonActualizar, setMostrarBotonActualizar] = useState(false);

  // ── Fechas ──────────────────────────────────────────────────
  const [fechaIngreso, setFechaIngreso]       = useState(null);
  const [fechaNacimiento, setFechaNacimiento] = useState(null);

  // ── Selecciones datos personales ────────────────────────────
  const [selectedEstadoCivil,     setSelectedEstadoCivil]     = useState("");
  const [selectedNacionalidad,    setSelectedNacionalidad]    = useState("");
  const [selectedPais,            setSelectedPais]            = useState("");
  const [selectedDepartamento,    setSelectedDepartamento]    = useState("");
  const [selectedMunicipio,       setSelectedMunicipio]       = useState("");

  // ── Catálogos (LS) ──────────────────────────────────────────
  const [estadosCiviles]  = useState(() => getLS(LS_KEYS.ESTADO_CIVIL, []));
  const [paises]          = useState(() => getLS(LS_KEYS.PAISES, []));
  const [departamentos]   = useState(() => getLS(LS_KEYS.DEPARTAMENTOS, []));
  const [municipios]      = useState(() => getLS(LS_KEYS.MUNICIPIOS, []));
  const [plazaHistorial]  = useState(() => getLS(LS_KEYS.PLAZA_HISTORIAL, []));
  const tiposDiploma      = getLS(LS_KEYS.TIPOS_DIPLOMAS, []);
  const diplomas          = getLS(LS_KEYS.DIPLOMAS, []);
  const instituciones     = getLS(LS_KEYS.INSTITUCIONES, []);

  // ── Estados diplomas ────────────────────────────────────────
  const [mostrarFormularioDiploma,    setMostrarFormularioDiploma]    = useState(false);
  const [selectedTipoA,  setSelectedTipoA]  = useState("");
  const [selectedTipoB,  setSelectedTipoB]  = useState("");
  const [selectedTipoC,  setSelectedTipoC]  = useState("");
  const [selectedDiploma, setSelectedDiploma] = useState("");
  const [selectedInstitucion, setSelectedInstitucion] = useState("");
  const [fechaInicioDiploma, setFechaInicioDiploma] = useState(null);
  const [fechaFinDiploma,    setFechaFinDiploma]    = useState(null);
  const [diplomaSeleccionado, setDiplomaSeleccionado] = useState(null);
  const [acordeonAbierto,     setAcordeonAbierto]     = useState(null);

  // ── Listas derivadas ────────────────────────────────────────
  const nacionalidades = useMemo(() => {
    const set = new Set();
    paises.forEach((p) => {
      const n = (p.nacionalidad ?? "").trim();
      if (n && n.toUpperCase() !== "NULL") set.add(n);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [paises]);

  const filteredDepartamentos = useMemo(() =>
    selectedPais ? departamentos.filter((d) => String(d.codigoPais) === String(selectedPais)) : [],
    [departamentos, selectedPais]
  );

  const filteredMunicipios = useMemo(() =>
    selectedDepartamento ? municipios.filter((m) => String(m.codigoDepartamento) === String(selectedDepartamento)) : [],
    [municipios, selectedDepartamento]
  );

  // ── Effects ─────────────────────────────────────────────────
  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getDatosPersonales(user.id_usuario);
        if (data?.data) {
          setDatosPersonales(data.data);
          setDiplomasxpersona(data.data.personaDiplomas || []);
        }
      } catch (err) { console.error("Error fetchData:", err); }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (!datosPersonales?.empleado) return;
    const emp = datosPersonales.empleado;
    if (emp.fechaIngreso)    setFechaIngreso(new Date(emp.fechaIngreso));
    if (emp.fechaNacimiento) setFechaNacimiento(new Date(emp.fechaNacimiento));
    if (emp.estadoCivil)     setSelectedEstadoCivil(emp.estadoCivil);
    if (emp.pais?.codigo != null) setSelectedPais(String(emp.pais.codigo));
    if (emp.departamentoID != null) setSelectedDepartamento(String(emp.departamentoID));
    if (emp.municipioID != null)    setSelectedMunicipio(String(emp.municipioID));
    if (emp.pais?.nacionalidad)     setSelectedNacionalidad(emp.pais.nacionalidad);
    setMostrarBotonActualizar(emp.actualizar === 1);
  }, [datosPersonales]);

  useEffect(() => { setSelectedDepartamento(""); setSelectedMunicipio(""); }, [selectedPais]);
  useEffect(() => { setSelectedMunicipio(""); }, [selectedDepartamento]);

  useEffect(() => {
    if (!selectedPais) { setSelectedNacionalidad(""); return; }
    const p = paises.find((x) => String(x.codigo) === String(selectedPais));
    const n = (p?.nacionalidad ?? "").trim();
    setSelectedNacionalidad(n && n.toUpperCase() !== "NULL" ? n : "");
  }, [selectedPais, paises]);

  useEffect(() => {
    if (user?.id_usuario) dispatch(obtenerFotoPerfil(user.id_usuario));
    return () => dispatch(limpiarFotoPerfil());
  }, [user?.id_usuario, dispatch]);

  useEffect(() => {
    if (success && message) {
      Swal.fire({ icon: "success", title: "¡Atestado creado!", text: message,
        confirmButtonText: "Aceptar", confirmButtonColor: "#3085d6" })
        .then(async () => {
          dispatch(clearMessages());
          setMostrarFormularioDiploma(false);
          setSelectedTipoA(""); setSelectedTipoB(""); setSelectedTipoC("");
          setSelectedDiploma(""); setSelectedInstitucion("");
          setFechaInicioDiploma(null); setFechaFinDiploma(null);
          try {
            const data = await getDatosPersonales(user.id_usuario);
            if (data?.data) { setDatosPersonales(data.data); setDiplomasxpersona(data.data.personaDiplomas || []); }
          } catch (e) { toast.error("Error al actualizar atestados"); }
        });
    }
    if (error) {
      Swal.fire({ icon: "error", title: "Error", text: error,
        confirmButtonText: "Aceptar", confirmButtonColor: "#d33" });
      dispatch(clearMessages());
    }
  }, [success, error, message, dispatch, user?.id_usuario]);

  // ── Handlers ────────────────────────────────────────────────
  const handleSubirFoto = async (event) => {
    const archivo = event.target.files?.[0];
    if (!archivo) return;
    if (!["image/png", "image/jpeg", "image/jpg"].includes(archivo.type)) {
      toast.error("Solo se permiten imágenes PNG, JPEG o JPG"); return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      toast.error("La imagen no debe superar los 5MB"); return;
    }
    try {
      const resultado = await dispatch(subirFoto({ archivo, codigoEmpleado: user.id_usuario })).unwrap();
      if (resultado) {
        toast.success("Foto actualizada exitosamente");
        dispatch(obtenerFotoPerfil(user.id_usuario));
        event.target.value = "";
      }
    } catch (err) { toast.error(err?.message || "Error al subir la foto"); }
  };

  const handleActualizarDatos = async () => {
    try {
      const payload = {
        primerNombre:    document.getElementById("firstnameInput")?.value || null,
        segundoNombre:   document.getElementById("secondnameInput")?.value || null,
        primerApellido:  document.getElementById("firstlastnameInput")?.value || null,
        segundoApellido: document.getElementById("secondlastnameInput")?.value || null,
        fechaNacimiento: toISO(fechaNacimiento),
        sexo:            document.getElementById("sexInput")?.value || null,
        estadoCivil:     selectedEstadoCivil || null,
        telefono:        document.getElementById("phonenumberInput")?.value || null,
        dui:             document.getElementById("duiInput")?.value || null,
        nrc:             document.getElementById("nrcInput")?.value || null,
        correo:          document.getElementById("emailInput")?.value || null,
        nacionalidad:    selectedNacionalidad || null,
        paisId:          selectedPais ? parseInt(selectedPais) : null,
        departamentoId:  selectedDepartamento ? parseInt(selectedDepartamento) : null,
        municipioId:     selectedMunicipio ? parseInt(selectedMunicipio) : null,
        direccion:       document.getElementById("direccionFormControlTextarea")?.value || null,
      };
      const cambios = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined && v !== ""));
      await dispatch(actualizarDatosPersonales(user.id_usuario, cambios));
      setMostrarBotonActualizar(false);
      Swal.fire({ icon: "success", title: "Actualización realizada",
        text: "Tus datos personales se han actualizado correctamente.", confirmButtonText: "Aceptar" });
    } catch (err) { toast.error(err?.message || "Error al actualizar los datos"); }
  };

  const handleGuardarDiploma = () => {
    if (!selectedDiploma)    { alert("Debe seleccionar un título");       return; }
    if (!selectedInstitucion){ alert("Debe seleccionar una institución"); return; }
    dispatch(crearDiploma({
      empleadoId: user.id_usuario,
      data: {
        empleadoId:    parseInt(user.id_usuario),
        diplomaIdRef:  parseInt(selectedDiploma),
        institucionId: parseInt(selectedInstitucion),
        tipoA: selectedTipoA ? parseInt(selectedTipoA) : null,
        tipoB: selectedTipoB ? parseInt(selectedTipoB) : null,
        tipoC: selectedTipoC ? parseInt(selectedTipoC) : null,
        desde: toISO(fechaInicioDiploma),
        hasta: toISO(fechaFinDiploma),
      },
    }));
  };

  // ── Render ──────────────────────────────────────────────────
  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Row>
            {/* Sidebar */}
            <Col xxl={3}>
              <ProfileSidebar
                user={user}
                datosPersonales={datosPersonales}
                fotoPerfil={fotoPerfil}
                loadingFoto={loadingFoto}
                errorFoto={errorFoto}
                onSubirFoto={handleSubirFoto}
                onCerrarError={() => dispatch(limpiarMensajes())}
              />
            </Col>

            {/* Contenido con tabs */}
            <Col xxl={9}>
              <Card>
                <CardHeader>
                  <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
                </CardHeader>
                <CardBody className="p-4">
                  <TabContent activeTab={activeTab}>

                    <TabPane tabId="1">
                      <TabDatosPersonales
                        datosPersonales={datosPersonales}
                        fechaNacimiento={fechaNacimiento}
                        setFechaNacimiento={setFechaNacimiento}
                        selectedEstadoCivil={selectedEstadoCivil}
                        setSelectedEstadoCivil={setSelectedEstadoCivil}
                        selectedNacionalidad={selectedNacionalidad}
                        setSelectedNacionalidad={setSelectedNacionalidad}
                        selectedPais={selectedPais}
                        setSelectedPais={setSelectedPais}
                        selectedDepartamento={selectedDepartamento}
                        setSelectedDepartamento={setSelectedDepartamento}
                        selectedMunicipio={selectedMunicipio}
                        setSelectedMunicipio={setSelectedMunicipio}
                        estadosCiviles={estadosCiviles}
                        nacionalidades={nacionalidades}
                        paises={paises}
                        filteredDepartamentos={filteredDepartamentos}
                        filteredMunicipios={filteredMunicipios}
                        mostrarBotonActualizar={mostrarBotonActualizar}
                        onActualizar={handleActualizarDatos}
                      />
                    </TabPane>

                    <TabPane tabId="3">
                      <TabDatosLaborales
                        datosPersonales={datosPersonales}
                        fechaIngreso={fechaIngreso}
                        setFechaIngreso={setFechaIngreso}
                        plazaHistorial={plazaHistorial}
                      />
                    </TabPane>

                    <TabPane tabId="4">
                      <TabAtestados
                        user={user}
                        diplomasxpersona={diplomasxpersona}
                        tiposDiploma={tiposDiploma}
                        diplomas={diplomas}
                        instituciones={instituciones}
                        mostrarFormulario={mostrarFormularioDiploma}
                        setMostrarFormulario={setMostrarFormularioDiploma}
                        selectedTipoA={selectedTipoA}      setSelectedTipoA={setSelectedTipoA}
                        selectedTipoB={selectedTipoB}      setSelectedTipoB={setSelectedTipoB}
                        selectedTipoC={selectedTipoC}      setSelectedTipoC={setSelectedTipoC}
                        selectedDiploma={selectedDiploma}  setSelectedDiploma={setSelectedDiploma}
                        selectedInstitucion={selectedInstitucion} setSelectedInstitucion={setSelectedInstitucion}
                        fechaInicioDiploma={fechaInicioDiploma}   setFechaInicioDiploma={setFechaInicioDiploma}
                        fechaFinDiploma={fechaFinDiploma}         setFechaFinDiploma={setFechaFinDiploma}
                        diplomaSeleccionado={diplomaSeleccionado} setDiplomaSeleccionado={setDiplomaSeleccionado}
                        acordeonAbierto={acordeonAbierto}         setAcordeonAbierto={setAcordeonAbierto}
                        onGuardarDiploma={handleGuardarDiploma}
                      />
                    </TabPane>

                  </TabContent>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default Settings;