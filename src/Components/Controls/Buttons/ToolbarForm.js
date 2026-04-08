/**
 * @module Toolbar_Forms
 */


import React, { useEffect, useMemo, useState } from "react"
import { Button, ButtonGroup, Col, Row } from "reactstrap"
import { OperacionUsuario } from "../../constants"
import { StatusColString } from "../Badges"

/**
 * ToolbarForm 
 * @param {Object} editOptions -  Evento de Edicion
 * @param {Boolean} editOptions.hidden -  Ocultar {true} /Mostrar {false} Boton => False
 * @param {Boolean} editOptions.disabled -  Inhabilitar {true} /Habilitar {false} Boton => False
 * @param {Event} editOptions.onClick -  Evento acción Click
 * @param {Number} editOptions.position - Posicion de Boton => 1 
 * @param {Boolean} editOptions.isEdit -  Modo de Edición
 * @param {Event} sendOptions -  Evento de Envio
 * @param {Event} printOptions -  Evento de Impresion
 * @param {Event} rejectOptions -  Evento de Rechazo
 * @param {Event} approveOptions -  Evento de Aprobacion
 * @param {Event} cancelOptions -  Evento de Cancelacion/Anulacion
 * @param {Object} statusOptions -  Evento de Edicion
 * @param {Object}  statusOptions.show -  Mostar Indicador de Estado =>  {true}
 * @param {Object}  statusOptions.value - Valor de Estado =>  {E}
 * @param {Object} customButtonsOptions - Componente de Boton Adicionalcon estructura { icon: "",  hidden , disabled,  onClick(), position }  
 * @returns 
 */
export const ToolbarForm =  ({
    returnOptions = {
        hidden : true,
        disabled : false,
        onClick: () => {},
        position : 0,
        isEdit : false
    },
    editOptions = {
        hidden : false,
        disabled : false,
        onClick: () => {},
        position : 1,
        isEdit : false
    },
    sendOptions ={
        hidden : false,
        disabled : false,
        onClick: () => {},
        position : 2
    },
    printOptions ={
        hidden : false,
        disabled : false,
        onClick: () => {},
        position : 3
    },

    rejectOptions = {
        hidden : false,
        label : "Aprobar",
        disabled : false,
        onClick: () => {},
        position : 4
    },

    approveOptions ={
        hidden : false,
        disabled : false,
        onClick: () => {},
        position : 5
    },

    cancelOptions ={
        hidden : false,
        disabled : false,
        onClick: () => {},
        position : 6
    },
    actionType = OperacionUsuario.VER,
    statusOptions =  {
        show  : true,
        value : "E"
    },
    customButtonsOptions = []
}) => {



    const buttonsList = useMemo(()=> {
        const options = [
            returnOptions,
            editOptions,
            sendOptions,
            rejectOptions,
            printOptions,
            approveOptions,
            cancelOptions
        ]


        const defaultButtons = [
            { icon: "bx bx-arrow-back ", class: "btn btn-danger", label :  "Atrás",  hidden : options[0].hidden, disabled : options[0].disabled,  onClick : options[0].onClick, position: options[0].position || 0},
            { icon: "bx bxs-edit-alt", label :  options[1].isEdit ? "Editando... " : "Editar",  hidden : options[1].hidden, disabled : options[1].disabled,  onClick : options[1].onClick, position: options[1].position || 1},
            { icon: "bx bxs-bell-ring text-primary", label :  "Enviar",  hidden : options[2].hidden, disabled : options[2].disabled,  onClick : options[2].onClick, position: options[2].position  || 2},
            { icon: "ri-close-fill text-danger", label :  "Rechazar",  hidden : options[3].hidden, disabled : options[3].disabled,  onClick : options[3].onClick, position: options[3].position  || 3},
            { icon: "ri-printer-line ", label :  "Imprimir", hidden:  options[4].hidden, disabled : options[4].disabled,  onClick : options[4].onClick, position: options[4].position  || 4},
            { icon: "ri-check-line text-success", label : options[5].label || "Aprobar", hidden:  options[5].hidden, disabled : options[5].disabled,  onClick : options[5].onClick, position: options[5].position  || 5},
            { icon: "ri-close-circle-line text-danger", label :  "Anular", hidden:  options[6].hidden, disabled : options[6].disabled,  onClick : options[6].onClick, position: options[6].position  || 6},
            ...(customButtonsOptions || [])
        ]

        const compareByPosition = (a, b) => {
            if (a.position < b.position) {
              return -1;
            }
            if (a.position > b.position) {
              return 1;
            }
            return 0;
          }
          defaultButtons.sort(compareByPosition)
        return defaultButtons.filter(x=>  !x.hidden)
    },[ returnOptions, editOptions, rejectOptions, sendOptions, approveOptions, cancelOptions, printOptions, customButtonsOptions])



    return(<React.Fragment>
        <Row className='px-0 border-top border-top-dashed  border-bottom border-bottom-dashed mb-2'>
            <Col>
                { actionType !== OperacionUsuario.NONE &&
                <div className="hstack gap-sm-1 align-items-start flex-wrap email-topbar-link">
                    <ButtonGroup>
                        {buttonsList.map((_item, index)=> 
                            <Button key={index}
                                className={ "btn-label btn " + (_item.class || "btn-light") }
                                size='sm'
                                disabled={ _item.disabled }
                                onClick={(evt) => _item.onClick(evt)}>
                                <i className={_item.icon + " label-icon align-middle fs-16 me-2"}></i>
                                {_item.label }
                            </Button>
                        )}
                    </ButtonGroup>

                </div>}

            </Col>
            {(statusOptions.show || true) &&
            <Col className='col-auto text-end'>
                <div className='d-flex justify-content-end my-1'>
                    <StatusColString  status={ statusOptions.value }  caption= {""} />
                </div>
            </Col>}
        </Row>

    </React.Fragment>)
}
