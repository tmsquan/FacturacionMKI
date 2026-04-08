import React from "react"
import { Alert } from "reactstrap"

/**
 * Mensaje de datos vacios
 * :: src\Components\Common\TableSearchNoResult.js
 * @param {Array} data Datos de tabla 
 * @returns 
 */
const TableSearchNoResult = ({ 
    data, 
    message = ""
}) => {
    return (
        <React.Fragment>
            {(data && data.length === 0) && <tr>
                <td role="alert" className="text-center fw-bold " colSpan={"100%"}>
                    <Alert color="danger" className="py-1 mb-0" fade ={false}> No se encontraron registros. { message }</Alert>
                </td>
            </tr>}
        </React.Fragment>
    )
}

export default TableSearchNoResult