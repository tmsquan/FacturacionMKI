"use client"
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react"

export const ItemGrupo = ({
    id,
    grupo,
    codmateria,
    data,
    padre,
    handleClick,
    handleChange,
    handleChecked,
    info,
    inscritas
}) => {
    //console.log(info);
    //console.log(inscritas);


    const [grupoLleno, setGrupoLleno] = useState(() => info.Conteo >= info.hor_max_alumnos);
    const validarinscrita = () => (info.mai_codhor === info.hor_codigo)?false:true;

    /*useEffect(() => {
        if (Number(info.mai_codhor) === Number(id)) {
            handleClick(codmateria, id, padre);
        }
    }, []);*/


    return (
        <li className="list-group-item acordeonMateria sha-89"
        >
            <div className="row row-cols-1">
                <motion.div
                    className="px-3 pt-3"
                    whileHover={{ scale: 1.05, x: 30 }}
                    whileTap={{ scale: 0.9 }}
                    initial={{
                        scaleY: 0,
                        height: 0,
                        //opacity:0
                    }}
                    transition={{
                        type: "spring",
                        bounce: 0.20,
                        damping: 15,
                        //stiffness: 75
                        //mass: 0.5
                        //visualDuration: 3,
                    }}
                    animate={{
                        //opacity:1,
                        scaleY: 1,
                        height: "auto"
                    }}
                >
                    <div className="form-check form-switch">
                        <input
                            className={`form-check-input ${id}`}
                            name={`${codmateria}`}
                            value={id}
                            type="radio"
                            id={`H${id}`}
                            padre={padre}
                            checked={handleChecked(codmateria, id)}
                            onChange={handleChange}
                            onClick={handleClick}
                            disabled={(grupoLleno && validarinscrita())}
                        />
                        <label className="form-check-label" htmlFor={`H${id}`}>
                            {grupo} &nbsp;
                            {grupoLleno &&
                                (
                                    <span
                                        className="badge bg-danger"
                                        style={{ fontFamily: "monospace" }}
                                    >
                                        {`Grupo lleno`}
                                    </span>
                                )
                            }
                        </label>
                    </div>
                </motion.div>
                <div className="pt-md-0 pt-2">
                    <div className="table-responsive mt-2">
                        <table className="table"
                            style={{
                                backgroundColor: "rgba(0,0,0,0.15)"
                            }}>
                            <thead className="">
                                <tr>
                                    <th>Horarios</th>
                                    <th>Aula</th>
                                    <th>Catedratico</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((obj, index) => (
                                    <tr key={`ABCD${index}`}>
                                        <td>{`${getDiaSemana(obj.dho_dia)} ${obj.man_nomhor}`}</td>
                                        <td>{obj.aul_nombre_corto}</td>
                                        <td>Pendiente...
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </li>
    )
}

function getDiaSemana(numeroDia) {
    const diasDeLaSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
    return diasDeLaSemana[numeroDia - 1]
}

