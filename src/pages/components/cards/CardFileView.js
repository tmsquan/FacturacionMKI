import '../../../assets/css/cardfile.css';
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { getFileNI } from '../../../helpers/backend_helper';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../../../slices/auth/login/reducer';
//import { updateSessionRemovingDeber } from './../../../helpers/solicitudes_helper';
import { useProfile } from '../../../Components/Hooks/UserHooks.js';
const MySwal = withReactContent(Swal);

// ============================================
// DISEÑO 1: CARD MODERNO CON DRAG & DROP VISUAL
// ============================================
const CardFileDesign1 = ({ codper, codcil_ingreso, documentos, doc_per, listDocs = [], all = false, data, setDatos, deberes = null }) => {
  const { userProfile: user } = useProfile();
  const dispatch = useDispatch();
  const [files, setFiles] = useState({});
  const [dragActive, setDragActive] = useState({});

  const deberesArr = useMemo(() => {
    const list = Array.isArray(user?.deberes) ? user.deberes : [];
    // Normaliza tipos para evitar "3" vs 3
    return list.filter((d) => Number(d.perde_coddeb) === 3);
  }, [user?.deberes]);

  const handleChangeFile = (e, name, codigo) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      MySwal.fire({
        title: 'Información',
        html: 'Debe seleccionar un archivo tipo PDF',
        icon: 'info',
        showConfirmButton: true,
        confirmButtonText: 'Entendido',
      });
      return;
    }
    setFiles({ ...files, [name]: file });
  };

  const handleDrag = (e, codigo) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive({ ...dragActive, [codigo]: true });
    } else if (e.type === 'dragleave') {
      setDragActive({ ...dragActive, [codigo]: false });
    }
  };

  const handleDrop = (e, name, codigo) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive({ ...dragActive, [codigo]: false });

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== 'application/pdf') {
        MySwal.fire({
          title: 'Información',
          html: 'Debe seleccionar un archivo tipo PDF',
          icon: 'info',
          showConfirmButton: true,
          confirmButtonText: 'Entendido',
        });
        return;
      }
      setFiles({ ...files, [name]: file });
    }
  };

  const sendFile = async (codigo, namedoc) => {
    const docfiles = new FormData();
    docfiles.append('codigo', codigo);
    docfiles.append('archivo', files[`file${codigo}`]);
    docfiles.append('per_codcil_ingreso', codcil_ingreso);
    docfiles.append('per_codigo', codper);
    docfiles.append('nombre', namedoc);

    try {
      MySwal.fire({
        title: 'Guardando',
        html: '<center>Subiendo archivo...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const result = await portal.postSaveFileExpediente(docfiles);
      MySwal.close();

      if (result.succeeded) {
        const docs = [
          ...data.doc_per,
          {
            ni_coddoc: codigo,
            ni_codigo: '0',
            ni_codper: codper,
            ni_estado: 1,
            ni_fecha: getFormattedDate(),
          },
        ];
        setDatos({ ...data, doc_per: docs });

        // Limpiar el archivo seleccionado
        setFiles({ ...files, [`file${codigo}`]: null });

        await MySwal.fire({
          icon: 'success',
          title: 'Archivo guardado',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
        });
        //actualizar los deberes de tipo entrega de documento
        /*updateSessionRemovingDeber({
          codDeb: 3,
          authUser: user,
          authToken: user.token,
          dispatch,
          loginSuccess,
          onAfter: () => {} /*setDeberAdmision(null), // 👈 limpia tu state local
          codDoc: codigo,
        });*/
      } else {
        MySwal.fire({
          icon: 'error',
          title: 'Error al guardar',
          text: result.message || 'Intente nuevamente',
          showConfirmButton: true,
          confirmButtonText: 'Entendido',
        });
      }
    } catch (er) {
      console.log('Error subir archivo', er);
      MySwal.close();
    }
  };

  const handleViewFile = async (codigo, namedoc) => {
    const docfiles = {
      per_codcil_ingreso: codcil_ingreso,
      per_codigo: codper,
      nombre: namedoc,
    };
    try {
      const data = await getFileNI(docfiles);
      if (data) {
        window.open(data, '_blank');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const isDelivered = (codigo) => (doc_per || []).some((ele) => Number(ele.ni_coddoc) === Number(codigo));
  //const isDisabled = (codigo) => !(user.codcil_ingreso === user.ciclo); /*|| !(deberesArr || []).some((ele) => Number(ele.perde_coddoc) === Number(codigo))*/ //!(deberes?.length ?? 0) > 0;
  const isDisabled = (codigo, delivered = false) => {
    const esNuevoIngreso = user?.codcil_ingreso === user?.ciclo;

    // solo bloquear el doc/menú específico para nuevo ingreso
    if (esNuevoIngreso && !delivered) return false;

    // regla general: si no está en deberesArr, disabled
    return !(deberesArr ?? []).some((ele) => Number(ele.perde_coddoc) === Number(codigo));
  };

  return (
    <div className="row g-3">
      {documentos &&
        listDocs.length > 5 &&
        documentos
          .filter((one) => one.ni_tipo.trim() !== 'A' && (listDocs.includes(one.ni_codigo) || all))
          .map((obj, index) => {
            const delivered = isDelivered(obj.ni_codigo);
            const hasFile = files[`file${obj.ni_codigo}`];
            const disabled = isDisabled(obj.ni_codigo, delivered);

            return (
              <div key={`documentos${index}`} className="col-12 col-md-6 col-xl-4">
                <div
                  className={`card h-100 shadow-sm border-0 ${delivered ? 'border-start border-success border-4 bg-success-subtle' : 'border-start border-danger border-4'}`}
                >
                  <div className="card-body">
                    {/* Header */}
                    <div className="d-flex align-items-start justify-content-between mb-3">
                      <div className="flex-grow-1">
                        <h6 className="card-title mb-1 fw-bold">{obj.ni_nombre}</h6>
                        <small className="text-muted">
                          <i className="ri-file-pdf-line me-1"></i>
                          Formato PDF
                        </small>
                      </div>
                      <span className={`badge ${delivered ? 'bg-success' : 'bg-danger'} rounded-pill`}>
                        <i className={`${delivered ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'} me-1`}></i>
                        {delivered ? 'Entregado' : 'Pendiente'}
                      </span>
                    </div>

                    {/* Drag & Drop Zone */}
                    {/* <div
                      className={`border-2 border-dashed rounded-3 p-4 text-center mb-3 transition-all ${
                        dragActive[obj.ni_codigo]
                          ? 'border-primary bg-primary bg-opacity-10'
                          : hasFile
                            ? 'border-success bg-success bg-opacity-10'
                            : 'border-secondary bg-light'
                      }`}
                      onDragEnter={(e) => handleDrag(e, obj.ni_codigo)}
                      onDragLeave={(e) => handleDrag(e, obj.ni_codigo)}
                      onDragOver={(e) => handleDrag(e, obj.ni_codigo)}
                      onDrop={(e) => handleDrop(e, `file${obj.ni_codigo}`, obj.ni_codigo)}
                    > */}
                    <div
                      className={`border-2 border-dashed rounded-3 p-4 text-center mb-3 transition-all ${
                        disabled
                          ? 'opacity-50 pe-none' // Bootstrap: pointer-events none (si no lo tienes, usa style abajo)
                          : dragActive[obj.ni_codigo]
                            ? 'border-primary bg-primary bg-opacity-10'
                            : hasFile
                              ? 'border-success bg-success bg-opacity-10'
                              : 'border-secondary bg-light'
                      }`}
                      style={disabled ? { pointerEvents: 'none' } : undefined}
                      onDragEnter={disabled ? undefined : (e) => handleDrag(e, obj.ni_codigo)}
                      onDragLeave={disabled ? undefined : (e) => handleDrag(e, obj.ni_codigo)}
                      onDragOver={disabled ? undefined : (e) => handleDrag(e, obj.ni_codigo)}
                      onDrop={disabled ? undefined : (e) => handleDrop(e, `file${obj.ni_codigo}`, obj.ni_codigo)}
                    >
                      {hasFile ? (
                        <>
                          <i className="ri-file-pdf-2-fill text-success" style={{ fontSize: '3rem' }}></i>
                          <p className="mb-0 mt-2 fw-semibold text-success">{hasFile.name}</p>
                          <small className="text-muted">{(hasFile.size / 1024).toFixed(2)} KB</small>
                        </>
                      ) : (
                        <>
                          <i className="ri-upload-cloud-2-line text-muted" style={{ fontSize: '3rem' }}></i>
                          <p className="mb-2 mt-2 fw-semibold">Arrastra tu archivo aquí</p>
                          <p className="text-muted small mb-2">o</p>
                          <label htmlFor={`fileUpload${obj.ni_codigo}`} className="btn btn-sm btn-outline-primary">
                            <i className="ri-folder-open-line me-1"></i>
                            Seleccionar archivo
                          </label>
                          <input
                            type="file"
                            className="d-none"
                            id={`fileUpload${obj.ni_codigo}`}
                            accept=".pdf"
                            onChange={(e) => handleChangeFile(e, `file${obj.ni_codigo}`, obj.ni_codigo)}
                          />
                        </>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex gap-2">
                      {/* <button
                        type="button"
                        onClick={() =>
                          hasFile
                            ? sendFile(obj.ni_codigo, obj.ni_nombre_documento)
                            : MySwal.fire({
                                title: 'Información',
                                html: 'Debe seleccionar un archivo antes de poder realizar esta acción',
                                icon: 'info',
                                confirmButtonText: 'Entendido',
                              })
                        }
                        className={`btn btn-sm flex-fill ${hasFile ? 'btn-primary' : 'btn-outline-secondary'}`}
                        disabled={!hasFile}
                      >
                        <i className="ri-upload-2-fill me-1"></i>
                        Subir
                      </button> */}
                      <button
                        type="button"
                        onClick={() =>
                          delivered
                            ? handleViewFile(obj.ni_codigo, obj.ni_nombre_documento)
                            : MySwal.fire({
                                title: 'Información',
                                html: 'Debe haber entregado un archivo antes de poder realizar esta acción',
                                icon: 'info',
                                confirmButtonText: 'Entendido',
                              })
                        }
                        className={`btn btn-sm flex-fill ${delivered ? 'btn-success' : 'btn-outline-secondary'}`}
                        disabled={!delivered}
                      >
                        <i className={`${delivered ? 'ri-eye-line' : 'ri-eye-off-line'} me-1`}></i>
                        Ver
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
    </div>
  );
};
const CardFileByCode = ({ codper, codcil_ingreso, documentos, doc_per, listDocs = [], all = false, data, setDatos, deberes = null }) => {
  const { userProfile: user } = useProfile();
  const dispatch = useDispatch();
  const [files, setFiles] = useState({});
  const [dragActive, setDragActive] = useState({});

  const deberesArr = useMemo(() => {
    const list = Array.isArray(user?.deberes) ? user.deberes : [];
    // Normaliza tipos para evitar "3" vs 3
    return list.filter((d) => Number(d.perde_coddeb) === 3);
  }, [user?.deberes]);

  const handleChangeFile = (e, name, codigo) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      MySwal.fire({
        title: 'Información',
        html: 'Debe seleccionar un archivo tipo PDF',
        icon: 'info',
        showConfirmButton: true,
        confirmButtonText: 'Entendido',
      });
      return;
    }
    setFiles({ ...files, [name]: file });
  };

  const handleDrag = (e, codigo) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive({ ...dragActive, [codigo]: true });
    } else if (e.type === 'dragleave') {
      setDragActive({ ...dragActive, [codigo]: false });
    }
  };

  const handleDrop = (e, name, codigo) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive({ ...dragActive, [codigo]: false });

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== 'application/pdf') {
        MySwal.fire({
          title: 'Información',
          html: 'Debe seleccionar un archivo tipo PDF',
          icon: 'info',
          showConfirmButton: true,
          confirmButtonText: 'Entendido',
        });
        return;
      }
      setFiles({ ...files, [name]: file });
    }
  };

  const sendFile = async (codigo, namedoc) => {
    const docfiles = new FormData();
    docfiles.append('codigo', codigo);
    docfiles.append('archivo', files[`file${codigo}`]);
    docfiles.append('per_codcil_ingreso', codcil_ingreso);
    docfiles.append('per_codigo', codper);
    docfiles.append('nombre', namedoc);

    try {
      MySwal.fire({
        title: 'Guardando',
        html: '<center>Subiendo archivo...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const result = await portal.postSaveFileExpediente(docfiles);
      MySwal.close();

      if (result.succeeded) {
        const docs = [
          ...data.doc_per,
          {
            ni_coddoc: codigo,
            ni_codigo: '0',
            ni_codper: codper,
            ni_estado: 1,
            ni_fecha: getFormattedDate(),
          },
        ];
        setDatos({ ...data, doc_per: docs });

        // Limpiar el archivo seleccionado
        setFiles({ ...files, [`file${codigo}`]: null });

        await MySwal.fire({
          icon: 'success',
          title: 'Archivo guardado',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
        });
        //actualizar los deberes de tipo entrega de documento
        /*updateSessionRemovingDeber({
          codDeb: 3,
          authUser: user,
          authToken: user.token,
          dispatch,
          loginSuccess,
          onAfter: () => {} /*setDeberAdmision(null), // 👈 limpia tu state local
          codDoc: codigo,
        });*/
      } else {
        MySwal.fire({
          icon: 'error',
          title: 'Error al guardar',
          text: result.message || 'Intente nuevamente',
          showConfirmButton: true,
          confirmButtonText: 'Entendido',
        });
      }
    } catch (er) {
      console.log('Error subir archivo', er);
      MySwal.close();
    }
  };

  const handleViewFile = async (codigo, namedoc) => {
    const docfiles = {
      per_codcil_ingreso: codcil_ingreso,
      per_codigo: codper,
      nombre: namedoc,
    };
    try {
      const data = await getFileNI(docfiles);
      if (data) {
        window.open(data, '_blank');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const isDelivered = (codigo) => (doc_per || []).some((ele) => Number(ele.ni_coddoc) === Number(codigo));
  //const isDisabled = (codigo) => !(user.codcil_ingreso === user.ciclo); /*|| !(deberesArr || []).some((ele) => Number(ele.perde_coddoc) === Number(codigo))*/ //!(deberes?.length ?? 0) > 0;
  const isDisabled = (codigo, delivered = false) => {
    const esNuevoIngreso = user?.codcil_ingreso === user?.ciclo;

    // solo bloquear el doc/menú específico para nuevo ingreso
    if (esNuevoIngreso && !delivered) return false;

    // regla general: si no está en deberesArr, disabled
    return !(deberesArr ?? []).some((ele) => Number(ele.perde_coddoc) === Number(codigo));
  };
  return (
    <div className="row g-3">
      {documentos &&
        listDocs.length > 5 &&
        documentos
          .filter((one) => one.ni_tipo.trim() !== 'A' && (listDocs.includes(one.ni_codigo) || all))
          .map((obj, index) => {
            const delivered = isDelivered(obj.ni_codigo);
            const hasFile = files[`file${obj.ni_codigo}`];
            const disabled = isDisabled(obj.ni_codigo, delivered);

            return (
              <div key={`documentos${index}`} className="col-12 col-md-6 col-xl-4">
                <div
                  className={`card h-100 shadow-sm border-0 ${delivered ? 'border-start border-success border-4 bg-success-subtle' : 'border-start border-danger border-4'}`}
                >
                  <div className="card-body">
                    {/* Header */}
                    <div className="d-flex align-items-start justify-content-between mb-3">
                      <div className="flex-grow-1">
                        <h6 className="card-title mb-1 fw-bold">{obj.ni_nombre}</h6>
                        <small className="text-muted">
                          <i className="ri-file-pdf-line me-1"></i>
                          Formato PDF
                        </small>
                      </div>
                      <span className={`badge ${delivered ? 'bg-success' : 'bg-danger'} rounded-pill`}>
                        <i className={`${delivered ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'} me-1`}></i>
                        {delivered ? 'Entregado' : 'Pendiente'}
                      </span>
                    </div>

                    {/* Drag & Drop Zone */}
                    {/* <div
                      className={`border-2 border-dashed rounded-3 p-4 text-center mb-3 transition-all ${
                        dragActive[obj.ni_codigo]
                          ? 'border-primary bg-primary bg-opacity-10'
                          : hasFile
                            ? 'border-success bg-success bg-opacity-10'
                            : 'border-secondary bg-light'
                      }`}
                      onDragEnter={(e) => handleDrag(e, obj.ni_codigo)}
                      onDragLeave={(e) => handleDrag(e, obj.ni_codigo)}
                      onDragOver={(e) => handleDrag(e, obj.ni_codigo)}
                      onDrop={(e) => handleDrop(e, `file${obj.ni_codigo}`, obj.ni_codigo)}
                    > */}
                    <div
                      className={`border-2 border-dashed rounded-3 p-4 text-center mb-3 transition-all ${
                        disabled
                          ? 'opacity-50 pe-none' // Bootstrap: pointer-events none (si no lo tienes, usa style abajo)
                          : dragActive[obj.ni_codigo]
                            ? 'border-primary bg-primary bg-opacity-10'
                            : hasFile
                              ? 'border-success bg-success bg-opacity-10'
                              : 'border-secondary bg-light'
                      }`}
                      style={disabled ? { pointerEvents: 'none' } : undefined}
                      onDragEnter={disabled ? undefined : (e) => handleDrag(e, obj.ni_codigo)}
                      onDragLeave={disabled ? undefined : (e) => handleDrag(e, obj.ni_codigo)}
                      onDragOver={disabled ? undefined : (e) => handleDrag(e, obj.ni_codigo)}
                      onDrop={disabled ? undefined : (e) => handleDrop(e, `file${obj.ni_codigo}`, obj.ni_codigo)}
                    >
                      {hasFile ? (
                        <>
                          <i className="ri-file-pdf-2-fill text-success" style={{ fontSize: '3rem' }}></i>
                          <p className="mb-0 mt-2 fw-semibold text-success">{hasFile.name}</p>
                          <small className="text-muted">{(hasFile.size / 1024).toFixed(2)} KB</small>
                        </>
                      ) : (
                        <>
                          <i className="ri-upload-cloud-2-line text-muted" style={{ fontSize: '3rem' }}></i>
                          <p className="mb-2 mt-2 fw-semibold">Arrastra tu archivo aquí</p>
                          <p className="text-muted small mb-2">o</p>
                          <label htmlFor={`fileUpload${obj.ni_codigo}`} className="btn btn-sm btn-outline-primary">
                            <i className="ri-folder-open-line me-1"></i>
                            Seleccionar archivo
                          </label>
                          <input
                            type="file"
                            className="d-none"
                            id={`fileUpload${obj.ni_codigo}`}
                            accept=".pdf"
                            onChange={(e) => handleChangeFile(e, `file${obj.ni_codigo}`, obj.ni_codigo)}
                          />
                        </>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          hasFile
                            ? sendFile(obj.ni_codigo, obj.ni_nombre_documento)
                            : MySwal.fire({
                                title: 'Información',
                                html: 'Debe seleccionar un archivo antes de poder realizar esta acción',
                                icon: 'info',
                                confirmButtonText: 'Entendido',
                              })
                        }
                        className={`btn btn-sm flex-fill ${hasFile ? 'btn-primary' : 'btn-outline-secondary'}`}
                        disabled={!hasFile}
                      >
                        <i className="ri-upload-2-fill me-1"></i>
                        Subirs
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          delivered
                            ? handleViewFile(obj.ni_codigo, obj.ni_nombre_documento)
                            : MySwal.fire({
                                title: 'Información',
                                html: 'Debe haber entregado un archivo antes de poder realizar esta acción',
                                icon: 'info',
                                confirmButtonText: 'Entendido',
                              })
                        }
                        className={`btn btn-sm flex-fill ${delivered ? 'btn-success' : 'btn-outline-secondary'}`}
                        disabled={!delivered}
                      >
                        <i className={`${delivered ? 'ri-eye-line' : 'ri-eye-off-line'} me-1`}></i>
                        Ver
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
    </div>
  );
};

// ============================================
// DISEÑO 2: LISTA COMPACTA CON ICONOS GRANDES
// ============================================
const CardFileDesign2 = ({ codper, codcil_ingreso, documentos, doc_per, listDocs = [], all = false, data, setDatos }) => {
  const [files, setFiles] = useState({});

  const handleChangeFile = (e, name) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      MySwal.fire({
        title: 'Información',
        html: 'Debe seleccionar un archivo tipo PDF',
        icon: 'info',
        confirmButtonText: 'Entendido',
      });
      return;
    }
    setFiles({ ...files, [name]: file });
  };

  const sendFile = async (codigo, namedoc) => {
    const docfiles = new FormData();
    docfiles.append('codigo', codigo);
    docfiles.append('archivo', files[`file${codigo}`]);
    docfiles.append('per_codcil_ingreso', codcil_ingreso);
    docfiles.append('per_codigo', codper);
    docfiles.append('nombre', namedoc);

    try {
      MySwal.fire({
        title: 'Guardando',
        html: '<center>Subiendo archivo...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const result = await portal.postSaveFile(docfiles);
      MySwal.close();

      if (result.succeeded) {
        const docs = [
          ...data.doc_per,
          {
            ni_coddoc: codigo,
            ni_codigo: '0',
            ni_codper: codper,
            ni_estado: 1,
            ni_fecha: getFormattedDate(),
          },
        ];
        setDatos({ ...data, doc_per: docs });
        setFiles({ ...files, [`file${codigo}`]: null });

        await MySwal.fire({
          icon: 'success',
          title: 'Archivo guardado',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
        });
      }
    } catch (er) {
      console.log('Error subir archivo', er);
      MySwal.close();
    }
  };

  const handleViewFile = async (codigo, namedoc) => {
    const docfiles = {
      per_codcil_ingreso: codcil_ingreso,
      per_codigo: codper,
      nombre: namedoc,
    };
    try {
      const data = await portal.getFile(docfiles);
      if (data) window.open(data, '_blank');
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const isDelivered = (codigo) => doc_per.some((ele) => Number(ele.ni_coddoc) === Number(codigo));

  return (
    <div className="row g-3">
      {documentos &&
        documentos
          .filter((one) => one.ni_tipo.trim() !== 'A' && (listDocs.includes(one.ni_codigo) || all))
          .map((obj, index) => {
            const delivered = isDelivered(obj.ni_codigo);
            const hasFile = files[`file${obj.ni_codigo}`];

            return (
              <div key={`documentos${index}`} className="col-12">
                <div className="card shadow-sm border-0 overflow-hidden">
                  <div className="card-body p-0">
                    <div className="row g-0 align-items-center">
                      {/* PDF Icon Section */}
                      <div className={`col-auto p-4 ${delivered ? 'bg-success' : 'bg-danger'} bg-opacity-10`}>
                        <i className={`ri-file-pdf-2-fill ${delivered ? 'text-success' : 'text-danger'}`} style={{ fontSize: '3.5rem' }}></i>
                      </div>

                      {/* Document Info */}
                      <div className="col-12 col-md px-4 py-3">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <h5 className="mb-0 fw-bold">{obj.ni_nombre}</h5>
                          <span className={`badge ${delivered ? 'bg-success' : 'bg-danger'}`}>
                            <i className={`${delivered ? 'ri-checkbox-circle-fill' : 'ri-close-circle-fill'} me-1`}></i>
                            {delivered ? 'Entregado' : 'No Entregado'}
                          </span>
                        </div>

                        {hasFile && (
                          <div className="alert alert-success py-2 mb-0 d-flex align-items-center">
                            <i className="ri-file-check-line me-2 fs-5"></i>
                            <span className="small">
                              <strong>{hasFile.name}</strong> - {(hasFile.size / 1024).toFixed(2)} KB
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions Section */}
                      <div className="col-12 col-md-auto px-4 py-3 bg-light">
                        <div className="d-flex flex-column gap-2">
                          <label htmlFor={`fileUpload${obj.ni_codigo}`} className="btn btn-outline-primary btn-sm mb-0">
                            <i className="ri-folder-open-line me-2"></i>
                            Seleccionar PDF
                          </label>
                          <input
                            type="file"
                            className="d-none"
                            id={`fileUpload${obj.ni_codigo}`}
                            accept=".pdf"
                            onChange={(e) => handleChangeFile(e, `file${obj.ni_codigo}`)}
                          />

                          <button
                            type="button"
                            onClick={() => (hasFile ? sendFile(obj.ni_codigo, obj.ni_nombre_documento) : null)}
                            className={`btn btn-sm ${hasFile ? 'btn-primary' : 'btn-secondary'}`}
                            disabled={!hasFile}
                          >
                            <i className="ri-upload-2-fill me-2"></i>
                            Subir Archivo
                          </button>

                          <button
                            type="button"
                            onClick={() => (delivered ? handleViewFile(obj.ni_codigo, obj.ni_nombre_documento) : null)}
                            className={`btn btn-sm ${delivered ? 'btn-success' : 'btn-outline-secondary'}`}
                            disabled={!delivered}
                          >
                            <i className={`${delivered ? 'ri-eye-line' : 'ri-eye-off-line'} me-2`}></i>
                            Visualizar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
    </div>
  );
};

// ============================================
// DISEÑO 3: TABLA MODERNA CON ESTADOS
// ============================================
const CardFileDesign3 = ({ codper, codcil_ingreso, documentos, doc_per, listDocs = [], all = false, data, setDatos }) => {
  const [files, setFiles] = useState({});

  const handleChangeFile = (e, name) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      MySwal.fire({
        title: 'Información',
        html: 'Debe seleccionar un archivo tipo PDF',
        icon: 'info',
        confirmButtonText: 'Entendido',
      });
      return;
    }
    setFiles({ ...files, [name]: file });
  };

  const sendFile = async (codigo, namedoc) => {
    const docfiles = new FormData();
    docfiles.append('codigo', codigo);
    docfiles.append('archivo', files[`file${codigo}`]);
    docfiles.append('per_codcil_ingreso', codcil_ingreso);
    docfiles.append('per_codigo', codper);
    docfiles.append('nombre', namedoc);

    try {
      MySwal.fire({
        title: 'Guardando',
        html: '<center>Subiendo archivo...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const result = await portal.postSaveFile(docfiles);
      MySwal.close();

      if (result.succeeded) {
        const docs = [
          ...data.doc_per,
          {
            ni_coddoc: codigo,
            ni_codigo: '0',
            ni_codper: codper,
            ni_estado: 1,
            ni_fecha: getFormattedDate(),
          },
        ];
        setDatos({ ...data, doc_per: docs });
        setFiles({ ...files, [`file${codigo}`]: null });

        await MySwal.fire({
          icon: 'success',
          title: 'Archivo guardado',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
        });
      }
    } catch (er) {
      console.log('Error subir archivo', er);
      MySwal.close();
    }
  };

  const handleViewFile = async (codigo, namedoc) => {
    const docfiles = {
      per_codcil_ingreso: codcil_ingreso,
      per_codigo: codper,
      nombre: namedoc,
    };
    try {
      const data = await portal.getFile(docfiles);
      if (data) window.open(data, '_blank');
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const isDelivered = (codigo) => doc_per.some((ele) => Number(ele.ni_coddoc) === Number(codigo));

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-white border-bottom">
        <h5 className="mb-0 fw-bold">
          <i className="ri-file-list-3-line me-2 text-primary"></i>
          Documentos Requeridos
        </h5>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4">Documento</th>
                <th className="text-center">Estado</th>
                <th className="text-center">Archivo</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {documentos &&
                documentos
                  .filter((one) => one.ni_tipo.trim() !== 'A' && (listDocs.includes(one.ni_codigo) || all))
                  .map((obj, index) => {
                    const delivered = isDelivered(obj.ni_codigo);
                    const hasFile = files[`file${obj.ni_codigo}`];

                    return (
                      <tr key={`documentos${index}`}>
                        <td className="px-4">
                          <div className="d-flex align-items-center">
                            <div className={`rounded-circle p-2 ${delivered ? 'bg-success' : 'bg-danger'} bg-opacity-10 me-3`}>
                              <i className={`ri-file-pdf-line ${delivered ? 'text-success' : 'text-danger'} fs-4`}></i>
                            </div>
                            <div>
                              <h6 className="mb-0 fw-semibold">{obj.ni_nombre}</h6>
                              <small className="text-muted">Formato PDF</small>
                            </div>
                          </div>
                        </td>

                        <td className="text-center">
                          {delivered ? (
                            <span className="badge bg-success-subtle text-success border border-success px-3 py-2">
                              <i className="ri-checkbox-circle-fill me-1"></i>
                              Entregado
                            </span>
                          ) : (
                            <span className="badge bg-danger-subtle text-danger border border-danger px-3 py-2">
                              <i className="ri-close-circle-fill me-1"></i>
                              Pendiente
                            </span>
                          )}
                        </td>

                        <td className="text-center">
                          {hasFile ? (
                            <div className="d-inline-flex align-items-center gap-2 bg-success bg-opacity-10 px-3 py-2 rounded">
                              <i className="ri-file-check-line text-success"></i>
                              <span className="small text-success fw-semibold">{hasFile.name}</span>
                            </div>
                          ) : (
                            <label htmlFor={`fileUpload${obj.ni_codigo}`} className="btn btn-sm btn-outline-primary">
                              <i className="ri-add-circle-line me-1"></i>
                              Seleccionar
                            </label>
                          )}
                          <input
                            type="file"
                            className="d-none"
                            id={`fileUpload${obj.ni_codigo}`}
                            accept=".pdf"
                            onChange={(e) => handleChangeFile(e, `file${obj.ni_codigo}`)}
                          />
                        </td>

                        <td>
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              type="button"
                              onClick={() => (hasFile ? sendFile(obj.ni_codigo, obj.ni_nombre_documento) : null)}
                              className={`btn btn-sm ${hasFile ? 'btn-primary' : 'btn-outline-secondary'}`}
                              disabled={!hasFile}
                              title="Subir archivo"
                            >
                              <i className="ri-upload-2-fill"></i>
                            </button>

                            <button
                              type="button"
                              onClick={() => (delivered ? handleViewFile(obj.ni_codigo, obj.ni_nombre_documento) : null)}
                              className={`btn btn-sm ${delivered ? 'btn-success' : 'btn-outline-secondary'}`}
                              disabled={!delivered}
                              title="Ver archivo"
                            >
                              <i className={delivered ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================
// DISEÑO 4: TIMELINE VERTICAL
// ============================================
const CardFileDesign4 = ({ codper, codcil_ingreso, documentos, doc_per, listDocs = [], all = false, data, setDatos }) => {
  const [files, setFiles] = useState({});

  const handleChangeFile = (e, name) => {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      MySwal.fire({
        title: 'Información',
        html: 'Debe seleccionar un archivo tipo PDF',
        icon: 'info',
        confirmButtonText: 'Entendido',
      });
      return;
    }
    setFiles({ ...files, [name]: file });
  };

  const sendFile = async (codigo, namedoc) => {
    const docfiles = new FormData();
    docfiles.append('codigo', codigo);
    docfiles.append('archivo', files[`file${codigo}`]);
    docfiles.append('per_codcil_ingreso', codcil_ingreso);
    docfiles.append('per_codigo', codper);
    docfiles.append('nombre', namedoc);

    try {
      MySwal.fire({
        title: 'Guardando',
        html: '<center>Subiendo archivo...</center>',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const result = await portal.postSaveFile(docfiles);
      MySwal.close();

      if (result.succeeded) {
        const docs = [
          ...data.doc_per,
          {
            ni_coddoc: codigo,
            ni_codigo: '0',
            ni_codper: codper,
            ni_estado: 1,
            ni_fecha: getFormattedDate(),
          },
        ];
        setDatos({ ...data, doc_per: docs });
        setFiles({ ...files, [`file${codigo}`]: null });

        await MySwal.fire({
          icon: 'success',
          title: 'Archivo guardado',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
        });
      }
    } catch (er) {
      console.log('Error subir archivo', er);
      MySwal.close();
    }
  };

  const handleViewFile = async (codigo, namedoc) => {
    const docfiles = {
      per_codcil_ingreso: codcil_ingreso,
      per_codigo: codper,
      nombre: namedoc,
    };
    try {
      const data = await portal.getFile(docfiles);
      if (data) window.open(data, '_blank');
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const isDelivered = (codigo) => doc_per.some((ele) => Number(ele.ni_coddoc) === Number(codigo));

  return (
    <div className="position-relative">
      {/* Timeline Line */}
      <div className="position-absolute top-0 start-0 ms-4 h-100 border-start border-2 border-primary" style={{ marginLeft: '1.5rem' }}></div>

      {documentos &&
        documentos
          .filter((one) => one.ni_tipo.trim() !== 'A' && (listDocs.includes(one.ni_codigo) || all))
          .map((obj, index) => {
            const delivered = isDelivered(obj.ni_codigo);
            const hasFile = files[`file${obj.ni_codigo}`];

            return (
              <div key={`documentos${index}`} className="position-relative mb-4 ps-5">
                {/* Timeline Icon */}
                <div
                  className={`position-absolute start-0 top-0 rounded-circle ${delivered ? 'bg-success' : 'bg-danger'} text-white d-flex align-items-center justify-content-center`}
                  style={{ width: '3rem', height: '3rem', marginTop: '0.5rem' }}
                >
                  <i className={`${delivered ? 'ri-checkbox-circle-fill' : 'ri-close-circle-fill'} fs-4`}></i>
                </div>

                {/* Content Card */}
                <div className="card shadow-sm border-0 ms-3">
                  <div className="card-body">
                    <div className="row align-items-center g-3">
                      <div className="col-12 col-lg-4">
                        <h6 className="mb-1 fw-bold">{obj.ni_nombre}</h6>
                        <span className={`badge ${delivered ? 'bg-success' : 'bg-danger'} bg-opacity-10 text-${delivered ? 'success' : 'danger'}`}>
                          {delivered ? 'Documento Entregado' : 'Documento Pendiente'}
                        </span>
                      </div>

                      <div className="col-12 col-lg-5">
                        {hasFile ? (
                          <div className="d-flex align-items-center gap-2 p-2 bg-success bg-opacity-10 rounded">
                            <i className="ri-file-pdf-2-fill text-success fs-3"></i>
                            <div className="flex-grow-1">
                              <p className="mb-0 small fw-semibold text-success">{hasFile.name}</p>
                              <small className="text-muted">{(hasFile.size / 1024).toFixed(2)} KB</small>
                            </div>
                          </div>
                        ) : (
                          <div className="d-grid">
                            <label htmlFor={`fileUpload${obj.ni_codigo}`} className="btn btn-outline-primary btn-sm">
                              <i className="ri-attachment-2 me-2"></i>
                              Adjuntar PDF
                            </label>
                            <input
                              type="file"
                              className="d-none"
                              id={`fileUpload${obj.ni_codigo}`}
                              accept=".pdf"
                              onChange={(e) => handleChangeFile(e, `file${obj.ni_codigo}`)}
                            />
                          </div>
                        )}
                      </div>

                      <div className="col-12 col-lg-3">
                        <div className="d-grid gap-2">
                          <button
                            type="button"
                            onClick={() => (hasFile ? sendFile(obj.ni_codigo, obj.ni_nombre_documento) : null)}
                            className={`btn btn-sm ${hasFile ? 'btn-primary' : 'btn-outline-secondary'}`}
                            disabled={!hasFile}
                          >
                            <i className="ri-upload-cloud-line me-1"></i>
                            Subir
                          </button>

                          <button
                            type="button"
                            onClick={() => (delivered ? handleViewFile(obj.ni_codigo, obj.ni_nombre_documento) : null)}
                            className={`btn btn-sm ${delivered ? 'btn-success' : 'btn-outline-secondary'}`}
                            disabled={!delivered}
                          >
                            <i className={`${delivered ? 'ri-eye-line' : 'ri-eye-off-line'} me-1`}></i>
                            Ver
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
    </div>
  );
};

// Función auxiliar
function getFormattedDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const milliseconds = String(now.getMilliseconds()).padStart(3, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
}

// Exportar el diseño que prefieras
export default CardFileDesign1;
export { CardFileDesign1, CardFileDesign2, CardFileDesign3, CardFileDesign4 };
