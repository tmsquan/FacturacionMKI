import React, { useState, useEffect } from 'react';
import { 
    Card, 
    CardBody, 
    CardHeader, 
    Row, 
    Col, 
    Button, 
    Alert,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Spinner
} from 'reactstrap';
import { Link } from 'react-router-dom';
import Dropzone from 'react-dropzone';
import { useDispatch, useSelector } from 'react-redux';
import { 
    subirPDF,
    listarArchivosSolicitud, 
    eliminarArchivoSolicitud,
    obtenerPDFArchivo,
    subirImagenSolicitud,
    descargarArchivoPDF
} from '../../slices/archivos/thunk';
import { limpiarMensajes, limpiarVistaPrevia } from '../../slices/archivos/reducer';
import { createSelector } from 'reselect';

const AttachmentsCard = ({ codigoEmpleado, numeroSolicitud, solicitudDetalle }) => {
    const dispatch = useDispatch();
    
    const { 
        archivos: archivosSubidos, 
        loading: isLoadingArchivos, 
        error, 
        successMessage,
        pdfPreview,
        loadingPreview,
        errorPreview
    } = useSelector((state) => state.Archivos);
    
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [modalPreview, setModalPreview] = useState(false);
    const [archivoPreview, setArchivoPreview] = useState(null);

    useEffect(() => {
        if (numeroSolicitud && codigoEmpleado) {
            cargarArchivosExistentes();
        }
    }, [numeroSolicitud, codigoEmpleado]);

    useEffect(() => {
        if (successMessage || error) {
            const timer = setTimeout(() => {
                dispatch(limpiarMensajes());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, error, dispatch]);

    useEffect(() => {
        return () => {
            dispatch(limpiarVistaPrevia());
        };
    }, [dispatch]);

    const cargarArchivosExistentes = async () => {
        try {
            await dispatch(listarArchivosSolicitud(codigoEmpleado, numeroSolicitud));
        } catch (error) {
            console.error('Error al cargar archivos:', error);
        }
    };

    const handleAcceptedFiles = (files) => {
        const newFiles = files.map((file) =>
            Object.assign(file, {
                preview: URL.createObjectURL(file),
                formattedSize: formatBytes(file.size),
            })
        );
        setSelectedFiles([...selectedFiles, ...newFiles]);
    };

    const formatBytes = (bytes, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    const subirArchivosAdjuntos = async (files) => {
        setIsUploading(true);
        
        try {
            for (const file of files) {
                const esImagen = file.type.startsWith('image/');
                
                if (esImagen) {
                    await dispatch(subirImagenSolicitud({
                        archivo: file,
                        codigoEmpleado: codigoEmpleado,
                        numeroSolicitud: numeroSolicitud,
                        solicitudId: solicitudDetalle.rqt_codigo,
                        tipoDocumento: 'IMAGEN'
                    })).unwrap();
                } else {
                    await dispatch(subirPDF({
                        archivo: file,
                        codigoEmpleado: codigoEmpleado,
                        numeroSolicitud: numeroSolicitud,
                        solicitudId: solicitudDetalle.rqt_codigo,
                        tipoDocumento: 'ADJUNTO'
                    })).unwrap();
                }
            }

            setSelectedFiles([]);
            await cargarArchivosExistentes();
            
        } catch (error) {
            console.error('Error al subir archivos:', error);
        } finally {
            setIsUploading(false);
        }
    };

    const verVistaPrevia = async (archivo) => {
        setModalPreview(true);
        setArchivoPreview(archivo);
        
        try {
            await dispatch(obtenerPDFArchivo({
                codigoEmpleado,
                numeroSolicitud,
                numeroAdjunto: archivo.numeroAdjunto
            })).unwrap();
        } catch (error) {
            console.error('Error en vista previa:', error);
        }
    };

    const cerrarModal = () => {
        setModalPreview(false);
        dispatch(limpiarVistaPrevia());
        setArchivoPreview(null);
    };

    const descargarArchivo = async (numeroAdjunto, nombreArchivo) => {
        try {
            await dispatch(descargarArchivoPDF(
                codigoEmpleado,
                numeroSolicitud,
                numeroAdjunto,
                nombreArchivo
            ));
        } catch (error) {
            console.error('Error al descargar:', error);
        }
    };

    const descargarDesdeModal = () => {
        if (archivoPreview) {
            descargarArchivo(archivoPreview.numeroAdjunto, archivoPreview.nombre);
        }
    };

    const eliminarArchivo = async (numeroAdjunto, nombreArchivo) => {
        if (!window.confirm(`¿Está seguro de eliminar ${nombreArchivo}?`)) {
            return;
        }

        try {
            await dispatch(eliminarArchivoSolicitud(
                codigoEmpleado, 
                numeroSolicitud, 
                numeroAdjunto, 
                solicitudDetalle.rqt_codigo
            ));
            await cargarArchivosExistentes();
        } catch (error) {
            console.error('Error al eliminar archivo:', error);
        }
    };

    const removeSelectedFile = (index) => {
        const newFiles = [...selectedFiles];
        newFiles.splice(index, 1);
        setSelectedFiles(newFiles);
    };

    const selectUserData = createSelector(
        (state) => state.Login,
        (login) => ({
            user: login?.user || null,
        })
    );

    const { user } = useSelector(selectUserData);

    // ✅ Función para determinar si el archivo es imagen
    const esImagen = (extension) => {
        const ext = extension?.toLowerCase();
        return ext === '.jpg' || ext === '.jpeg' || ext === '.png';
    };

    return (
        <>
            <Card>
                <CardHeader className="align-items-center d-flex border-bottom-dashed">
                    <h4 className="card-title mb-0 flex-grow-1">Adjuntos</h4>
                    {archivosSubidos.length > 0 && (
                        <span className="badge bg-primary">
                            {archivosSubidos.length} archivo(s)
                        </span>
                    )}
                </CardHeader>

                <CardBody>
                    {successMessage && (
                        <Alert color="success" className="alert-dismissible fade show">
                            <i className="ri-check-line me-2"></i>
                            {successMessage}
                        </Alert>
                    )}
                    
                    {error && (
                        <Alert color="danger" className="alert-dismissible fade show">
                            <i className="ri-error-warning-line me-2"></i>
                            {error}
                        </Alert>
                    )}

                    {archivosSubidos.length > 0 && (
                        <div className="mb-4">
                            <h5 className="fs-15 mb-3">
                                <i className="ri-file-list-3-line me-2"></i>
                                Archivos Subidos
                            </h5>
                            
                            {isLoadingArchivos ? (
                                <div className="text-center py-3">
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Cargando archivos...
                                </div>
                            ) : (
                                <div className="list-group">
                                    {archivosSubidos.map((archivo) => {
                                        const esImagenArchivo = esImagen(archivo.extension);
                                        
                                        return (
                                            <div 
                                                key={archivo.numeroAdjunto} 
                                                className="list-group-item list-group-item-action"
                                            >
                                                <Row className="align-items-center">
                                                    <Col xs="auto">
                                                        <div className="avatar-sm">
                                                            {esImagenArchivo ? (
                                                                <div className="avatar-title bg-soft-success text-success rounded fs-20">
                                                                    <i className="ri-image-line"></i>
                                                                </div>
                                                            ) : (
                                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                                                                    <path fill="coral" d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/>
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </Col>
                                                    <Col>
                                                        <div className="flex-grow-1">
                                                            <h6 className="mb-1">
                                                                {archivo.nombre}
                                                            </h6>
                                                            <p className="text-muted mb-0">
                                                                <small>
                                                                    {archivo.tamañoFormateado} • 
                                                                    Subido: {new Date(archivo.fechaCreacion).toLocaleDateString()}
                                                                </small>
                                                            </p>
                                                        </div>
                                                    </Col>
                                                    <Col xs="auto">
                                                        <div className="hstack gap-2">
                                                            <Button
                                                                color="primary"
                                                                size="sm"
                                                                outline
                                                                onClick={() => verVistaPrevia(archivo)}
                                                                title="Vista previa"
                                                            >
                                                                <i className="ri-eye-line"></i>
                                                            </Button>

                                                            <Button
                                                                color="info"
                                                                size="sm"
                                                                outline
                                                                onClick={() => descargarArchivo(archivo.numeroAdjunto, archivo.nombre)}
                                                                title="Descargar"
                                                            >
                                                                <i className="ri-download-2-line"></i>
                                                            </Button>

                                                            {user.id_usuario === solicitudDetalle.rqt_emp_codigo && (
                                                                <Button
                                                                    color="danger"
                                                                    size="sm"
                                                                    outline
                                                                    onClick={() => eliminarArchivo(archivo.numeroAdjunto, archivo.nombre)}
                                                                    title="Eliminar"
                                                                >
                                                                    <i className="ri-delete-bin-line"></i>
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {user.id_usuario === solicitudDetalle.rqt_emp_codigo && (
                        <div>
                            <hr className="my-4" />

                            <h5 className="fs-15 mb-3">
                                <i className="ri-upload-cloud-line me-2"></i>
                                Subir Nuevos Archivos
                            </h5>
                            
                            <Dropzone
                                onDrop={(acceptedFiles) => {
                                    handleAcceptedFiles(acceptedFiles);
                                }}
                                multiple={true}
                                accept={{
                                    'application/pdf': ['.pdf'],
                                    'image/jpeg': ['.jpg', '.jpeg'],
                                    'image/png': ['.png']
                                }}
                            >
                                {({ getRootProps, getInputProps }) => (
                                    <div className="dropzone dz-clickable">
                                        <div
                                            className="dz-message needsclick"
                                            {...getRootProps()}
                                        >
                                            <input {...getInputProps()} />
                                            <div className="mb-3">
                                                <i className="display-4 text-muted ri-upload-cloud-2-fill" />
                                            </div>
                                            <h4>Drop PDF or Image files here or click to upload.</h4>
                                            <p className="text-muted">Formatos: PDF, JPG, PNG</p>
                                        </div>
                                    </div>
                                )}
                            </Dropzone>

                            {selectedFiles.length > 0 && (
                                <div className="mt-3">
                                    <h6 className="mb-2">Archivos seleccionados para subir:</h6>
                                    <ul className="list-unstyled mb-0">
                                        {selectedFiles.map((f, i) => (
                                            <Card
                                                className="mt-1 mb-0 shadow-none border"
                                                key={i + "-file"}
                                            >
                                                <div className="p-2">
                                                    <Row className="align-items-center">
                                                        <Col className="col-auto">
                                                            <div className="avatar-sm">
                                                                <div className="avatar-title bg-soft-danger text-danger rounded fs-20">
                                                                    <i className="ri-file-pdf-fill"></i>
                                                                </div>
                                                            </div>
                                                        </Col>
                                                        <Col>
                                                            <Link
                                                                to="#"
                                                                className="text-muted font-weight-bold"
                                                            >
                                                                {f.name}
                                                            </Link>
                                                            <p className="mb-0">
                                                                <strong>{f.formattedSize}</strong>
                                                            </p>
                                                        </Col>
                                                        <Col xs="auto">
                                                            <Button
                                                                color="danger"
                                                                size="sm"
                                                                outline
                                                                onClick={() => removeSelectedFile(i)}
                                                            >
                                                                <i className="ri-close-line"></i>
                                                            </Button>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            </Card>
                                        ))}
                                    </ul>
                                    
                                    <Button 
                                        color="primary" 
                                        className="w-100 mt-3"
                                        onClick={() => subirArchivosAdjuntos(selectedFiles)}
                                        disabled={isUploading}
                                    >
                                        {isUploading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Subiendo archivos...
                                            </>
                                        ) : (
                                            <>
                                                <i className="ri-upload-2-fill me-1"></i>
                                                Subir {selectedFiles.length} archivo(s)
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </CardBody>
            </Card>

            {/* MODAL DE VISTA PREVIA - MEJORADO PARA SOPORTAR IMÁGENES */}
            <Modal 
                isOpen={modalPreview} 
                toggle={cerrarModal}
                size="xl"
                className="modal-fullscreen-lg-down"
            >
                <ModalHeader toggle={cerrarModal}>
                    <div className="d-flex align-items-center">
                        {archivoPreview && esImagen(archivoPreview.extension) ? (
                            <i className="ri-image-line me-2 fs-20 text-success"></i>
                        ) : (
                            <i className="ri-file-pdf-line me-2 fs-20 text-danger"></i>
                        )}
                        {archivoPreview?.nombre || 'Vista Previa'}
                    </div>
                </ModalHeader>
                
                <ModalBody style={{ minHeight: '70vh', padding: 0 }}>
                    {loadingPreview ? (
                        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
                            <div className="text-center">
                                <Spinner color="primary" style={{ width: '3rem', height: '3rem' }} />
                                <p className="mt-3 text-muted">Cargando vista previa...</p>
                            </div>
                        </div>
                    ) : errorPreview ? (
                        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
                            <Alert color="danger" className="mb-0">
                                <i className="ri-error-warning-line me-2"></i>
                                {errorPreview}
                            </Alert>
                        </div>
                    ) : pdfPreview?.url ? (
                        archivoPreview && esImagen(archivoPreview.extension) ? (
                            // ✅ MOSTRAR IMAGEN
                            <div className="d-flex justify-content-center align-items-center p-4" style={{ minHeight: '70vh', backgroundColor: '#f8f9fa' }}>
                                <img
                                    src={pdfPreview.url}
                                    alt={archivoPreview.nombre}
                                    style={{
                                        maxWidth: '100%',
                                        maxHeight: '70vh',
                                        objectFit: 'contain',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }}
                                />
                            </div>
                        ) : (
                            // ✅ MOSTRAR PDF
                            <iframe
                                src={pdfPreview.url}
                                style={{
                                    width: '100%',
                                    height: '70vh',
                                    border: 'none'
                                }}
                                title="Vista previa PDF"
                            />
                        )
                    ) : null}
                </ModalBody>
                
                <ModalFooter>
                    <div className="hstack gap-2">
                        <Button 
                            color="info" 
                            onClick={descargarDesdeModal}
                            disabled={!pdfPreview?.url}
                        >
                            <i className="ri-download-2-line me-1"></i>
                            Descargar
                        </Button>
                        <Button color="secondary" onClick={cerrarModal}>
                            <i className="ri-close-line me-1"></i>
                            Cerrar
                        </Button>
                    </div>
                </ModalFooter>
            </Modal>
        </>
    );
};

export default AttachmentsCard;