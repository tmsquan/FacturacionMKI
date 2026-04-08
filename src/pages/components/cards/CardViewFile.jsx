import { useState } from 'react'
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { getFileNI } from '../../../helpers/backend_helper.js';

const MySwal = withReactContent(Swal);

const CardViewFile = ({
    codper,
    codcil_ingreso,
    documentos,
    doc_per,
    listDocs = [],
    all = false,
}) => {
    const handlerMessageVer = () => {
        MySwal.fire({
            title: `Información`,
            html: `Debe de haber entregado un Archivo Antes de poder realizar esta acción`,
            icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Entendido",
        })
    };

    const handleViewFile = async (codigo, namedoc) => {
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
                                            <div className="row">
                                                <div className="d-grid d-md-block col-12 col-lg-10 mb-2 mb-lg-0">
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
                                                <div className="d-grid d-md-flex col-12 col-lg-2 mb-1 mb-lg-0 justify-content-md-evenly">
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

export default CardViewFile;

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