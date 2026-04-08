import React from 'react'
import { motion } from "motion/react";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

//const MySwal = withReactContent(Swal);

const CardHorario = ({ objeto }) => {
    const color = objeto.color
    return (
        <div className=" mt-3">
            <motion.div
                className='d-flex align-self-stretch h-100'
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
            //onClick={handlerClickInfo}
            >
                <div className="sha-89 rounded-2 w-100"
                    style={{
                        //width:"175px",
                        //height: "225px",
                        color: "white",
                        backgroundColor: `${objeto.color}`
                    }}>
                    <div className="p-3 text-center fw-bold">
                        <span>{objeto.mat_nombre}</span>
                    </div>
                    <div className="py-3 text-center fs-5">No inscrita</div>
                </div>
            </motion.div>
        </div>
    )
}

export default CardHorario;
function getDiaSemana(numeroDia) {
    const diasDeLaSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
    return diasDeLaSemana[numeroDia - 1];
}