import { useRef, useState, useEffect } from 'react'
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import '../../../assets/css/pandadev.css'

const MySwal = withReactContent(Swal);
const DialogProblemas = ({ problemas,mostrar,setMostrar }) => {

    const dialogProm = useRef(null);
    
    const abrirDialogo = () => {
        /*if (dialogProm.current) {
            dialogProm.current.showModal(); // o .show() si no quieres que sea modal
            document.getElementById('titleDialog')?.focus();
        }*/
    };

    const cerrarDialogo = () => {
        /*if (dialogProm.current) {
            dialogProm.current.close();
        }*/
        setMostrar(false);
    };
    const handlerClickinfo = (color, msg) => {

        MySwal.fire({
            title: `Información`,
            html: `Las alertas de color <strong>${color}</strong> te <strong>${msg}</strong>`,
            icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Entendido",
        })
    };

    useEffect(() => {
        //console.log(problemas);
        if (problemas && problemas.length > 0) {
            //abrirDialogo();
            setMostrar(true);
        }
    }, [problemas])

    return (
        <>
            {mostrar && (
                <div
                    ref={dialogProm}
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        background: "rgba(0, 0, 0, 0.5)",
                        zIndex: 9998,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center"
                    }}
                >
                    <div 
                        style={{
                            border: "none",
                            borderRadius: "10px",
                            padding: 0,
                            width: "95%",
                            height: "95%",
                            overflowY:"auto"
                        }}
                    >
                        <div
                        className="sha-89 bg-light"
                            style={{
                                //padding: "20px",
                                //backgroundColor: "white",
                                borderRadius: "5px"
                            }}
                        >
                            <div className="rounded-top p-3 bg-primary">
                                <h2 className='' id='titleDialog'>
                                    <p className='text-justify text-light'>
                                        PandaDev te informa que debes tener en cuenta estos mensajes de alerta para realizar tu proceso de inscripci&oacute;n
                                    </p>
                                </h2>
                            </div>
                            <div className="p-4">
                                <div className="sha-32 p-2 mb-3">
                                    <button className="btn btn-danger btn-sm m-2" onClick={() => handlerClickinfo('Rojo', 'Impediran que puedas inscribir debes acercate a la Universidad para solventar el problema')}>
                                        <i className='ri-information-fill fs-5 align-middle'></i>&nbsp; Que significa
                                    </button>
                                    <button className="btn btn-warning btn-sm" onClick={() => handlerClickinfo('Amarillo', 'Te informan de problemas parciales para realizar tu inscripción')}>
                                        <i className='ri-information-fill fs-5 align-middle'></i>&nbsp; Que significa
                                    </button>
                                </div>
                                <div className="">
                                    {problemas.length > 0 &&
                                        problemas.map((obj, index) => {
                                            return (Number(obj.tipo) === 9)
                                                ? (
                                                    <div key={`problemas${index}`} className="alert alert-warning" role="alert">
                                                        <p className="fw-bold text-uppercase">{obj.problema}</p>
                                                        <p className="text-justify">{obj.descripcion}</p>
                                                    </div>
                                                )
                                                : (
                                                    <div key={`problemas${index}`} className="alert alert-danger" role="alert">
                                                        <p className="fw-bold text-uppercase">{obj.problema}</p>
                                                        <p className="text-justify">{obj.descripcion}</p>
                                                    </div>
                                                )
                                        })
                                    }
                                    <button
                                        onClick={cerrarDialogo}
                                        className='btn btn-danger'
                                    >
                                        Entendido
                                    </button>
                                </div>
                            </div>
                            {/* <button className="boton-cerrar" onClick={cerrarDialogo}>Cerrar</button> */}
                        </div>
                    </div>
                </div>
            )}
        </>

    )
}

export default DialogProblemas