import React from 'react'
import { motion } from "motion/react";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { div } from 'motion/react-client';

const MySwal = withReactContent(Swal);

const CardPlan = ({ materia }) => {
    const Info = () => {

        const req = JSON.parse(materia.requisito);

        return (
            <>
                <div className="text-start" style={{
                        //paddingLeft:"25px"
                    }}>
                    <div className="row py-2 sha-32">
                        <div className="col-3 fw-semibold">Materia</div>
                        <div className="col-9">{materia.materia}</div>
                    </div>
                    <div className="row py-2 mt-2 sha-32">
                        <div className="col-3 fw-semibold">Ciclo</div>
                        <div className="col-9">{materia.ciclo}</div>
                    </div>
                    <div className="row py-2 mt-2 sha-32">
                        <div className="col-3 fw-semibold">A&ntilde;o</div>
                        <div className="col-9">{materia.anio}</div>
                    </div>
                    <div className="row py-2 mt-2 sha-32">
                        <div className="col-3 fw-semibold">N&uacute;mero</div>
                        <div className="col-9">{materia.plm_num_mat}</div>
                    </div>
                    <div className="row py-2 mt-2 sha-32">
                        <div className="col-3 fw-semibold">UV</div>
                        <div className="col-9">{materia.uv}</div>
                    </div>
                    <div className="row py-2 mt-2 sha-32">
                        <div className="col-3 fw-semibold">Requisito</div>
                        <div className="col-9">
                            {
                                req.datos.length > 0 
                                ?
                                    req.datos.map((obj,i) => {
                                        return (
                                            <ul key={`acb${i}`} className="">
                                                <li className=''>{obj.requisito}</li>
                                            </ul>
                                        )
                                    })
                                : 'No hay prerequisito'
                            }
                        </div>
                    </div>
                </div>
            </>
        );
    }
    const handlerClickInfo = () => {
        MySwal.fire({
            title: `Descripcion de la Materia`,
            html: <Info />,
            //icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Cerrar",
        })
    };
    return (
        <div className=" mt-3">
            <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={handlerClickInfo}
            >
                <div className="sha-89 rounded-2"
                    style={{
                        //width:"175px",
                        height: "125px",
                        color: "white",
                        backgroundColor: `${materia.color}`
                    }}>
                    <div className="p-3 text-center">
                        <span>{materia.materia}</span>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}

export default CardPlan