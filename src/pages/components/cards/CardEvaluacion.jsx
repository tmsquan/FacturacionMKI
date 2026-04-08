import React from 'react'

const CardEvaluacion = ({ evaluaciones,  }) => {
    return (
        <div>
            <div className="p-0 p-md-2">
                <div className="sha-32 p-2 mb-1 ">
                    <label htmlFor="periodo" className="form-label">Periodo</label>
                    <select
                        className="form-select form-select-sm"
                        name="periodo"
                        //value={datos.periodo}
                        //onChange={handleChange}
                    >
                        {periodo && periodo.map((obj, i) => <option key={`periodo${i}`} value={obj.per_codigo}>{obj.per_descripcion}</option>)}
                    </select>
                </div>
            </div>
        </div>
    )
}

export default CardEvaluacion;