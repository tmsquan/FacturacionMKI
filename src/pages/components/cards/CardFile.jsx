import { useState } from 'react'
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { getFileNI } from '../../../helpers/backend_helper.js';

const MySwal = withReactContent(Swal);

const CardFile = ({
    codper,
    codcil_ingreso,
    documentos,
    doc_per,
    listDocs = [],
    all = false,
    data,
    setDatos
}) => {
    const [files, setFiles] = useState({});
    const handlerMessageSubir = () => {
        MySwal.fire({
            title: `Información`,
            html: `Debe de Seleccionar un Archivo Antes de poder realizar esta accion`,
            icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Entendido",
        })
    };
    const handlerMessageVer = () => {
        MySwal.fire({
            title: `Información`,
            html: `Debe de haber entregado un Archivo Antes de poder realizar esta acción`,
            icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Entendido",
        })
    };
    const handleChangeFile = (e, name) => {
        const file = e.target.files[0];

        if (file && file.type !== "application/pdf") {
            MySwal.fire({
                title: `Información`,
                html: `Debe de Seleccionar un Archivo tipo PDF`,
                icon: 'info',
                showConfirmButton: true,
                confirmButtonText: "Entendido",
            })
            return; // No se actualiza el estado si no es PDF
        }

        setFiles({
            ...files,
            [name]: file,
        });
    };
    const handleViewFile = async (codigo, namedoc) => {
        //const docfiles = new FormData();
        //docfiles.append('codigo', codigo);
        //docfiles.append('archivo', files[`file${codigo}`]);
        /*docfiles.append('per_codcil_ingreso', datos.per_codcil_ingreso);
        docfiles.append('per_codigo', datos.per_codigo);
        docfiles.append('nombre', namedoc);*/
        const docfiles = {
            per_codcil_ingreso: codcil_ingreso,
            per_codigo: codper,
            nombre: namedoc
        };
        try {
            const data = await getFileNI(docfiles);
            if (data) {
                window.open(data, "_blank");
            }
        } catch (error) {
            console.error('Error fetching data:', error);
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
            // Mostrar el loading
            MySwal.fire({
                title: "Guardando",
                html: "<center>subiendo archivo...</center>",
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                },
            });
            // Esperar el resultado de la API
            const result = await postSaveFile(docfiles);

            // Cerrar el loading
            MySwal.close();
            // Procesar la respuesta
            if (result.succeeded) {
                const docs = [
                    ...data.doc_per,
                    {
                        ni_coddoc: codigo,
                        ni_codigo: "0",
                        ni_codper: codper,
                        ni_estado: 1,
                        ni_fecha: getFormattedDate()
                    }
                ];
                setDatos({ ...data, doc_per: docs });
                await MySwal.fire({
                    icon: "success",
                    title: "Archivo guardado",
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 1500,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.onmouseenter = Swal.stopTimer;
                        toast.onmouseleave = Swal.resumeTimer;
                    },
                });
            } else {
                // Manejo de error si la API responde con fallo
                MySwal.fire({
                    icon: "error",
                    title: "Error al guardar",
                    text: result.message || "Intente nuevamente",
                    showConfirmButton: true,
                    confirmButtonText: "Entendido"
                });
            }
        } catch (er) {
            console.log('este es el error subir archivo', er);
            MySwal.close();
        }
    };
    return (
        <div className="row">
            {
                documentos &&
                documentos.filter(one => one.ni_tipo.trim() !== 'A' && (listDocs.includes(one.ni_codigo) || all))
                    .map((obj, index) => {
                        return (
                            <div key={`documentos${index}`} className="col-12 col-lg-12 pb-0">
                                <div className="row ">
                                    <div
                                        className="col-12 col-lg-12 mb-0 mb-lg-2 mb-2"
                                    >
                                        <blockquote className={'blockquote custom-blockquote blockquote-primary rounded mb-0 sha-19'}>
                                            <div className="row col-12">
                                                <div className='py-2'>
                                                    {obj.ni_nombre}
                                                    {doc_per.some((ele) => Number(ele.ni_coddoc) === Number(obj.ni_codigo))
                                                        ? <span className='badge-label badge bg-success'>
                                                            <i className='ri-checkbox-circle-line'> </i>
                                                            Entregado
                                                        </span>
                                                        : <span className='badge-label badge bg-danger'>
                                                            <i className='ri-close-circle-line'> </i>
                                                            No Entregado
                                                        </span>
                                                    }
                                                </div>
                                            </div>
                                            <div className="row">
                                                <div className="d-grid d-md-block col-12 col-lg-10 mb-2 mb-lg-0">
                                                    {/* <button className="btn btn-danger btn-sm">Seleccionar</button> */}
                                                    <input
                                                        type="file"
                                                        className="form-control form-control-sm"
                                                        id={`fileUpload${obj.ni_codigo}`}
                                                        accept=".pdf"
                                                        onChange={(e) => handleChangeFile(e, `file${obj.ni_codigo}`)}
                                                    />
                                                </div>
                                                {/* <div className="d-grid d-md-block col-12 col-lg-6 mb-2 mb-lg-0">
                                                            {files[`file${obj.ni_codigo}`] && (
                                                                <>
                                                                    <span className="mx-1">
                                                                        <i class="ri-file-pdf-2-line"> </i>
                                                                        {files[`file${obj.ni_codigo}`].name}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div> */}
                                                <div className="d-grid d-md-flex col-12 col-lg-2 mb-1 mb-lg-0 justify-content-md-evenly">
                                                    {files[`file${obj.ni_codigo}`] ?
                                                        (
                                                            <button
                                                                type='button'
                                                                onClick={() => sendFile(obj.ni_codigo, obj.ni_nombre_documento)}
                                                                className="btn btn-primary btn-sm fw-bold mb-1">
                                                                Subir &nbsp;
                                                                <i class="ri-upload-2-fill"> </i>
                                                            </button>
                                                        ) :
                                                        (
                                                            <button
                                                                type='button'
                                                                className="btn btn-warning btn-sm fw-bold mb-1 mb-1"
                                                                onClick={() => handlerMessageSubir()}
                                                            >
                                                                Subir &nbsp;
                                                                <i class="ri-upload-2-fill"> </i>
                                                            </button>
                                                        )
                                                    }
                                                    {doc_per.some((ele) => Number(ele.ni_coddoc) === Number(obj.ni_codigo))
                                                        ? <button
                                                            type='button'
                                                            onClick={() => handleViewFile(obj.ni_codigo, obj.ni_nombre_documento)}
                                                            className="btn btn-primary btn-sm fw-bold mb-1">
                                                            Ver &nbsp;
                                                            <i className='ri-eye-line'> </i>
                                                        </button>
                                                        : <button
                                                            type='button'
                                                            className="btn btn-warning btn-sm fw-bold mb-1"
                                                            onClick={() => handlerMessageVer()}
                                                        >
                                                            Ver &nbsp;
                                                            <i className='ri-eye-off-line'> </i>
                                                        </button>
                                                    }
                                                </div>
                                            </div>
                                        </blockquote>
                                    </div>
                                </div>
                            </div>
                        )
                    })
            }
        </div>
    )
}

export default CardFile;

function getFormattedDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Mes comienza en 0
    const day = String(now.getDate()).padStart(2, '0');

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const milliseconds = String(now.getMilliseconds()).padStart(3, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
}
