"use client"
//import { motion, AnimatePresence } from "motion/react"
import { ItemGrupo } from "./ItemGrupo"
import { motion, AnimatePresence } from "motion/react"

export const AcordionMateria = ({
    id,
    materia,
    codmateria,
    data,
    showAcordeon,
    setShowAcordeon,
    seleccionadas,
    handleClick,
    handleChange,
    handleChecked,
    choqueMateria,
    info,
    tercera,
    inscritas
}) => {
    //console.log(info);
    //console.log(inscritas);
    
    
    const toggleHabilitarAcordeon = (choqueMateria, codmateria) => {
        if (choqueMateria.length > 0 || (tercera && info.veces < 2 ) || Number(info.habilitada) === 0 || (tercera && inscritas.some(ele => ele.veces >= 2 && ele.mat_codigo != codmateria))) {
            return !choqueMateria.some(ele => ele.mat_codigo === codmateria);
        } else {
            return false;
        }
        /*if (choqueMateria.length > 0) {
            return !choqueMateria.some(ele => ele.mat_codigo === codmateria);
        } 
        if((tercera && info.veces < 2 )){
            return true;
        }
        return false;*/
    };
    const verificarEstado = (seleccionadas, choqueMateria, id, codmateria,tercera) => {
        //por si la lleva en tercera matricula
        if (tercera && info.veces < 2 || Number(info.habilitada) === 0 || (tercera && inscritas.some(ele => ele.veces >= 2 && ele.mat_codigo != codmateria))){
            return "#929292";//gris
        }
        if (info.mai_estado === 'I' && seleccionadas.includes(id)) {
            return '#008000';//verde
        }
        if (!seleccionadas.includes(id)) {
            return "#FF9900";//azul
        } else {
            if (choqueMateria.length > 0) {
                if (choqueMateria.some(ele => ele.mat_codigo === codmateria)) return "#EA0101";//rojo
            }
            return "#094F8D";//anaranjado
        }
    };
    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id={`head${id}`}>
                <button
                    className="accordion-button fw-semibold text-white"
                    style={{
                        backgroundColor: verificarEstado(seleccionadas, choqueMateria, id, codmateria,tercera),//!seleccionadas.includes(id) ? "#FF9900" : "#094F8D",
                        fontFamily: "Verdana",
                        fontSize: "14px",
                    }}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#collapse${id}`}
                    aria-expanded={showAcordeon === id}
                    aria-controls={`collapse${id}`}
                    onClick={() => setShowAcordeon(showAcordeon === id ? "" : id)}
                    disabled={toggleHabilitarAcordeon(choqueMateria, codmateria, info.veces)}
                >
                    {materia}&nbsp;
                    <span
                        className="badge bg-dark"
                        style={{ fontFamily: "monospace" }}
                    >
                        {`Ciclo ${info.plm_ciclo}`}
                    </span>
                    {
                        info.veces >= 2 &&
                        (
                            <span
                                className="badge bg-danger"
                                style={{ fontFamily: "monospace" }}
                            >
                                {`materia en ${Number(info.veces) + 1}`}
                            </span>
                        )
                    }
                </button>
            </h2>
            <div
                id={`collapse${id}`}
                className={`accordion-collapse collapse ${showAcordeon === id ? "show" : ""}`}
                aria-labelledby={`head${id}`}
                data-bs-parent="#accordionMateria"
            >
                <div className="accordion-body">
                    <motion.div
                        /*initial={{
                            //scale: 0,
                            //height: 0,
                            //opacity:0
                        }}*/
                        initial={false}
                        transition={{
                            type: "spring",
                            //bounce: 0.50,
                            damping: 20,
                            duration: 0.5,
                            stiffness: 100,
                            //mass: 0.5,
                            //visualDuration: 3,
                        }}
                        animate={{ height: showAcordeon === id ? 'auto' : 0 }}
                    >
                        <ul style={{paddingLeft:"0"}}>
                            {//!toggleHabilitarAcordeon(choqueMateria, codmateria, info.veces) && 
                            data.map((obj, index) => (
                                <ItemGrupo
                                    key={`ABC${index}`}
                                    id={`${obj.hor_codigo}`}
                                    padre={`${id}`}
                                    codmateria={codmateria}
                                    grupo={obj.hor_descripcion}
                                    data={obj.datos}
                                    info={obj}
                                    handleClick={handleClick}
                                    handleChange={handleChange}
                                    handleChecked={handleChecked}
                                    inscritas={inscritas}
                                />
                            ))}
                        </ul>
                    </motion.div>

                </div>
            </div>
        </div>
    )
}

